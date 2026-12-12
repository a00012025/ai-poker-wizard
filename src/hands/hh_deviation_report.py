"""Analyze hand history deviations and format reports.

Reusable module for both CLI and Telegram bot.
"""

from collections import Counter
import re
import time
from typing import Callable

from src.hands.hh_deviation_check import check_hand
from src.hands.card_display import cards_to_emoji
from src.solver.gto_formatter import normalize_hand_name


_PHASE_LABELS = {
    "START": "100%",
    "PCT75": "75%",
    "PCT50": "50%",
    "PCT37": "37%",
    "PCT25": "25%",
    "PCT10": "10%",
    "PCT5": "5%",
    "FT": "決賽桌",
    "T2": "兩桌",
    "T3": "三桌",
}


def _extract_icm_phase_label(gametype: str) -> str:
    """Extract human-readable ICM phase from gametype like 'MTTGeneral_ICM8m1000PTPCT25'."""
    bubble = re.search(r"m(\d+)PTBUBBLE(\d+)PT$", gametype)
    if bubble:
        return f"{int(bubble.group(2)) / int(bubble.group(1)) * 100:g}%"
    m = re.search(r"PT(.+)$", gametype)
    if not m:
        return "ICM"
    raw = m.group(1)
    return _PHASE_LABELS.get(raw, raw)


def starting_stacks(hands: list[dict]) -> dict[str, int]:
    """GG lists newest first. Use the oldest observed stack per tournament."""
    stacks = {}
    for hand in reversed(hands):
        tid = hand.get("tournament_id")
        if tid and "hero_chips" in hand:
            stacks.setdefault(tid, hand["hero_chips"])
    return stacks


def _icm_params(hand, starting_stack, tournament_size, max_ratios):
    if starting_stack <= 0 or "avg_stack_chips" not in hand or "stacks_bb" not in hand:
        return None
    from src.solver.icm_modes import find_icm_params

    ratio = hand["avg_stack_chips"] / starting_stack
    tid = hand.get("tournament_id")
    if tid:
        # Prior estimates constrain only hands from the same tournament.
        ratio = max_ratios[tid] = max(ratio, max_ratios.get(tid, 0))
    seats = hand.get("table_size", 8)
    remaining = min(tournament_size, max(seats, tournament_size / ratio))
    stacks = list(hand["stacks_bb"])
    if len(stacks) < seats:
        average = sum(stacks) / len(stacks) if stacks else 20
        stacks.extend([average] * (seats - len(stacks)))
    params = find_icm_params(player_stacks=stacks, tournament_size=tournament_size,
                             players_remaining=round(remaining))
    return params if params["gametype"] != "MTTGeneral" else None


def iter_hand_results(hands, *, delay, stacks: int | dict[str, int], tournament_size,
                      on_progress=None, on_check=None, on_error=None):
    """Grade each hand once. A failed hand must not suppress later decisions."""
    max_ratios = {}
    for i, hand in enumerate(hands, 1):
        if on_progress:
            cards = cards_to_emoji(hand["hero_hand"])
            on_progress(i, len(hands), f"{hand['hero_position']} {cards} ({hand['effective_bb']:.0f}bb)")
        tid = hand.get("tournament_id", "")
        stack = stacks.get(tid, 0) if isinstance(stacks, dict) else stacks
        params = _icm_params(hand, stack, tournament_size, max_ratios)
        if on_check:
            on_check(i, hand, params)
        result = {
            "hand_id": hand.get("hand_id", "?"),
            "tournament_id": tid,
            "file": hand.get("file", ""),
            "hero_position": hand["hero_position"],
            "hero_hand": hand["hero_hand"],
            "hero_hand_normalized": normalize_hand_name(hand["hero_hand"]),
            "effective_bb": hand["effective_bb"],
            "num_players": hand.get("num_players", 8),
            "preflop_actions": hand["preflop_actions"],
        }
        start = time.monotonic()
        try:
            deviations = check_hand(hand, icm_params=params)
        except Exception as exc:
            deviations = []
            result["error"] = str(exc)
            if on_error:
                on_error(exc)
        else:
            result["icm_phase"] = _extract_icm_phase_label(params["gametype"]) if params else ""
        yield {**result, "spots_checked": len(deviations), "deviations": deviations,
               "elapsed_s": round(time.monotonic() - start, 1)}
        if i < len(hands) and delay > 0:
            time.sleep(delay)


def analyze_hands(
    hands: list[dict],
    delay: float = 0.3,
    on_progress: Callable[[int, int, str], None] | None = None,
    starting_stack: int = 0,
    tournament_size: int = 1000,
) -> list[dict]:
    """Grade a Telegram upload, inferring each starting stack unless supplied."""
    return list(iter_hand_results(
        hands, delay=delay, stacks=starting_stack or starting_stacks(hands),
        tournament_size=tournament_size, on_progress=on_progress,
    ))


def significant_deviations(result, threshold_pct):
    cutoff = (100 - threshold_pct) / 100
    return [d for d in result.get("deviations", [])
            if d["hero_action"] != d["gto_action"] and d["hero_freq"] < cutoff]


def deviation_order(pair):
    """Prioritize EV loss, using frequency to break ties."""
    _, decision = pair
    return -(decision.get("ev_loss") or 0), decision["hero_freq"]


def _format_entry(hand, decision, labels):
    preflop = decision["street"] == "preflop"
    cards = hand["hero_hand_normalized"] if preflop else hand["hero_hand"]
    label = labels.get(hand.get("tournament_id"))
    prefix = f"[{label}] " if label and len(labels) > 1 else ""
    phase = f" [{hand['icm_phase']}]" if preflop and hand.get("icm_phase") else ""
    loss = decision.get("ev_loss") or 0
    loss_tag = f" [-{loss:.2f}bb]" if loss > .005 else ""
    depth = f"{hand['effective_bb']:.3f}".rstrip("0").rstrip(".")
    spot = "" if preflop else f"{decision['spot']} | "
    return (
        f"• {prefix}`{hand['hand_id']}` {hand['hero_position']} {cards_to_emoji(cards)} {depth}bb"
        f" — {decision['street'].capitalize()}{phase} {decision['hero_action_label']}"
        f" ({decision['hero_freq']:.0%}){loss_tag}\n"
        f"    建議：應 {decision['gto_action_label']} ({decision['gto_freq']:.0%})\n"
        f"    {spot}preflop: {hand['preflop_actions']}"
    )


def format_deviation_report(results: list[dict], threshold_pct: float = 10) -> str:
    """Telegram reports omit moderate deviations and group the rest by severity."""
    tournaments = {}
    severe, major = [], []
    for hand in results:
        tid = hand.get("tournament_id")
        if tid and tid not in tournaments:
            filename = hand.get("file", "")
            match = re.search(r" - (.+?)\.txt$", filename)
            tournaments[tid] = match.group(1) if match else filename
        for decision in significant_deviations(hand, threshold_pct):
            if decision["hero_freq"] < .005:
                severe.append((hand, decision))
            elif decision["hero_freq"] < .25:
                major.append((hand, decision))

    labels = {tid: f"T{i}" for i, tid in enumerate(tournaments, 1)}
    severe.sort(key=deviation_order)
    major.sort(key=deviation_order)
    count = len(severe) + len(major)
    loss = sum(d.get("ev_loss") or 0 for _, d in severe + major)
    loss_text = f"，累計 EV 損失 {loss:.1f}bb" if loss > .005 else ""
    active = sum(r["spots_checked"] > 0 for r in results)
    errors = sum("error" in r for r in results)
    lines = [
        "*GTO 偏差分析報告*",
        f"解析 {len(results)} 手，{active} 手有行動，{count} 處偏差{loss_text}",
    ]
    phases = Counter(r["icm_phase"] for r in results if r.get("icm_phase"))
    if phases:
        summary = "、".join(f"{p}({c}手)" for p, c in phases.most_common(3))
        lines.append(f"\n📊 ICM 模式：{summary}")
    if errors:
        lines.append(f"({errors} 手分析失敗)")
    if len(tournaments) > 1:
        lines.append("")
        lines.extend(f"{labels[tid]}: {name}" for tid, name in tournaments.items())
    elif tournaments:
        lines.append(f"錦標賽：{next(iter(tournaments.values()))}")

    lines.append("")
    if not count:
        lines.append("沒有發現顯著偏差，打得不錯！")
    for title, group in (("嚴重偏差（GTO 0%）", severe), ("較大偏差（GTO < 25%）", major)):
        if group:
            lines.append(f"*{title}— {len(group)} 處*")
            lines.extend(_format_entry(hand, d, labels) for hand, d in group)
            lines.append("")
    return "\n".join(lines)
