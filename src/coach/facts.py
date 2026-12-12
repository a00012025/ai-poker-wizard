"""Build solver fact cards for the chat planner and verify claims against them."""
from __future__ import annotations

import re
import logging
import urllib.parse as _urlparse
from dataclasses import dataclass, field, replace

from src.solver import gto_formatter as gf
from src.hands.card_display import cards_to_emoji
from src.coach.claims import (
    CLASS_PATTERN, COMBO_PATTERN, Verdict as Verdict,
    canonical_forms as canonical_forms, extract_combo_tokens, hero_hand as _hero_hand,
    initial_verdict_facts as initial_verdict_facts, verify_claims as verify_claims,
)
from src.coach.ranges import as_float, pct, players as _players
from src.coach.evidence import normalize_emoji_cards
from src.gtow.api import (
    find_closest_action_by_pot_fraction,
    get_next_actions,
    get_spot_solution,
)

logger = logging.getLogger(__name__)


@dataclass
class Ctx:
    question: str
    hand_context: dict
    decision_index: int | None = None


@dataclass
class Facts:
    title: str
    lines: list[str] = field(default_factory=list)
    chart: tuple[dict, str] | None = None
    node_street: str | None = None
    note: str | None = None

    def render(self) -> str:
        head = self.title
        body = "\n".join(self.lines)
        tail = f"\n⚠ {self.note}" if self.note else ""
        return f"{head}\n{body}{tail}"


def _attach_chart(facts: "Facts", sol: dict | None, position: str | None) -> None:
    # Non-actors have no per-action frequencies and would get a blank grid.
    if sol is not None and position and position == _acting_position(sol):
        facts.chart = (sol, position)


def _pct(x) -> int:
    return pct(as_float(x))


def _acting_position(sol: dict) -> str | None:
    return (sol.get("game") or {}).get("active_position")


def _category_action_table(sol: dict, pos: str, *, show_actions: bool = True) -> list[tuple[str, float, dict]]:
    """Acting player's hand categories with per-action freq splits, by frequency."""
    pi = _players(sol).get(pos) or {}
    rows = []
    for hc in pi.get("hand_categories") or []:
        freq = hc.get("total_frequency") or 0.0
        if freq <= 0.005:
            continue
        actions = {k: v for k, v in (hc.get("actions_total_frequencies") or {}).items()
                   if v and v > 0.005}
        if show_actions and not actions:
            continue
        rows.append((hc["name"], freq, actions))
    rows.sort(key=lambda r: -r[1])
    return rows[:5]


def _category_examples(sol: dict, position: str) -> dict[str, list[tuple[str, dict]]]:
    """Group each class by dominant combo mass and show the top two per category."""
    hcr = sol.get("hand_categories_range") or []
    if len(hcr) != len(gf._COMBO_INDEX):
        return {}
    pi = _players(sol).get(position) or {}
    idx_to_name = {hc["index"]: hc["name"]
                   for hc in (pi.get("hand_categories") or []) if "index" in hc}
    rng = pi.get("range") or []
    counters = pi.get("simple_hand_counters") or {}
    groups = {}
    for name, indices in gf._CLASS_INDICES.items():
        hand = counters.get(name) or {}
        weight = hand.get("total_frequency") or 0.0
        if weight <= 0.01:
            continue
        counts: dict[int, float] = {}
        for i in indices:
            if i < len(rng) and rng[i] and rng[i] > 0:
                counts[hcr[i]] = counts.get(hcr[i], 0.0) + rng[i]
        if counts:
            best = max(counts, key=counts.get)
            category = idx_to_name.get(best, str(best))
            groups.setdefault(category, []).append((name, weight, hand))
    result = {}
    for category, hands in groups.items():
        hands.sort(key=lambda item: -item[1])
        result[category] = [
            (name, {code: freq for code, freq in (hand.get("actions_total_frequencies") or {}).items()
                    if freq and freq > 0.01})
            for name, _, hand in hands[:2]
        ]
    return result


def _hero_combo_facts(sol: dict, hero_pos: str, hero_hand: str) -> dict | None:
    """Hero combo's eq / percentile / per-action freq at this node.

    Sets ``low_weight`` when the combo has ~0 weight in this node's range: that
    means the hero reached this node via a line the solver almost never takes
    with this hand, so the per-combo equity/percentile are degenerate sentinels
    (eq=0, percentile=-1) and must NOT be reported as the hand's real strength.
    """
    pi = _players(sol).get(hero_pos)
    if not pi:
        return None
    exact_requested = bool(COMBO_PATTERN.fullmatch(hero_hand or ""))
    idx = gf.combo_index_for_hand(hero_hand) if hero_hand else None
    cls = gf.normalize_hand_name(hero_hand) if hero_hand else None
    out: dict = {"class": cls}
    if idx is not None:
        rng = pi.get("range") or []
        out["weight"] = rng[idx] if idx < len(rng) else None
        for k_src, k_dst in (("hand_eqs", "eq"),
                             ("eq_percentile", "percentile")):
            arr = pi.get(k_src) or []
            if idx < len(arr):
                out[k_dst] = arr[idx]
        exact_actions = {}
        for action_solution in sol.get("action_solutions") or []:
            strategy = action_solution.get("strategy") or []
            if idx >= len(strategy):
                continue
            frequency = as_float(strategy[idx])
            if frequency > 0.01:
                code = (action_solution.get("action") or {}).get("code")
                if code:
                    exact_actions[code] = frequency
        if exact_actions:
            out["actions"] = exact_actions
    # Degenerate when the combo is essentially not in range here.
    w = out.get("weight")
    pctile = out.get("percentile")
    out["low_weight"] = (
        (w is not None and w < 0.005)
        or (pctile is not None and pctile < 0)
    )
    if pctile is not None and pctile < 0:
        out["percentile"] = None  # drop the -1 sentinel
    shc = (pi.get("simple_hand_counters") or {}).get(cls or "")
    if shc:
        # A class average can disagree with an exact suit, even at zero reach.
        if not exact_requested and not out.get("actions"):
            out["actions"] = {
                k: v for k, v in (shc.get("actions_total_frequencies") or {}).items()
                if v and v > 0.01
            }
        if out.get("eq") is None:
            out["eq"] = shc.get("hand_eq")
    out["facing_bet"] = any(
        (row.get("action") or {}).get("code") == "F"
        for row in (sol.get("action_solutions") or [])
    )
    return out


def _hero_eq_vs_range(sol: dict, hero_pos: str, hero_hand: str) -> tuple[int, int] | None:
    """(equity%, percentile%) for hero's combo vs the opponent range at this node.

    Returns None when the combo barely reaches this node (off-strategy line):
    the solver's per-combo equity is a degenerate sentinel there, so callers
    degrade gracefully rather than claim a misleading '0% / no chance'.
    """
    f = _hero_combo_facts(sol, hero_pos, hero_hand)
    if not f or f.get("eq") is None or f.get("low_weight"):
        return None
    return _pct(f["eq"]), _pct(f.get("percentile") or 0.0)


def _street_from_question(q: str) -> str | None:
    ql = (q or "").lower()
    if any(w in ql for w in ("river", "河牌", "河")):
        return "river"
    if any(w in ql for w in ("turn", "轉牌", "转牌", "轉")):
        return "turn"
    if any(w in ql for w in ("flop", "翻牌", "翻")):
        return "flop"
    return None


def _hero_spot_and_sol(ctx: Ctx, street: str | None, prefer: str = "last"):
    """Pick (hero_spot, solution) for the requested street.

    When no street is named, ``prefer`` decides the default postflop spot:
    'first' (the flop c-bet decision — right for "why does this hand bet")
    or 'last' (the most recent street — right for "how strong am I now").
    """
    hc = ctx.hand_context
    spots = hc.get("hero_spots") or []
    sols = hc.get("solutions") or []
    pairs = [(sp, s) for sp, s in zip(spots, sols) if s]
    if not pairs:
        return None, None
    if street:
        street_pairs = [(sp, s) for sp, s in pairs if sp.get("street") == street]
        if street_pairs:
            if ctx.decision_index:
                selected = max(1, int(ctx.decision_index)) - 1
                if selected < len(street_pairs):
                    return street_pairs[selected]
                return None, None
            question = (ctx.question or "").lower()
            wanted = []
            if any(token in question for token in ("all-in", "all in", "全下", "推進")):
                wanted.append("RAI")
            if any(token in question for token in ("fold", "棄牌", "弃牌")):
                wanted.append("F")
            if any(token in question for token in ("call", "跟注")):
                wanted.append("C")
            for action in wanted:
                matching = [
                    pair for pair in street_pairs
                    if str(pair[0].get("taken_code") or "").upper() == action
                ]
                if matching:
                    return matching[-1]
            return street_pairs[0] if prefer == "first" else street_pairs[-1]
    post = [(sp, s) for sp, s in pairs if sp.get("street") in ("flop", "turn", "river")]
    if post and prefer == "first":
        return post[0]
    return (post[-1] if post else pairs[-1])


# ── category display (Chinese) ──
_CAT_ZH = {
    "no_made_hand": "無對子", "king_high": "K高", "ace_high": "A高", "low_pair": "小對",
    "third_pair": "第三對", "second_pair": "中對", "top_pair": "頂對", "over_pair": "超對",
    "two_pair": "兩對", "set": "三條", "trips": "三條", "straight": "順子", "flush": "同花",
    "full_house": "葫蘆", "quads": "四條", "straight_flush": "同花順",
}


def _category_lines(sol: dict, position: str, *, show_actions=True, facing_bet=False) -> list[str]:
    rows = _category_action_table(sol, position, show_actions=show_actions)
    if not rows:
        return []
    examples = _category_examples(sol, position)
    lines = []
    for name, freq, actions in rows:
        line = f"  {_CAT_ZH.get(name, name)} 佔 {_pct(freq)}%"
        if show_actions:
            line += f" — {_fmt_actions(actions, facing_bet=facing_bet)}"
        reps = examples.get(name)
        if reps and facing_bet:
            line += "   例：" + "，".join(
                f"{hand}({_fmt_actions(mix, facing_bet=True)})" for hand, mix in reps
            )
        elif reps:
            line += "   例：" + "、".join(hand for hand, _ in reps)
        lines.append(line)
    return lines


def _fmt_actions(actions: dict, *, facing_bet: bool = False,
                 open_limp: bool = False) -> str:
    parts = []
    for code, fr in sorted(actions.items(), key=lambda kv: -kv[1]):
        if code == "X":
            label = "過牌"
        elif code == "C":
            label = "Limp" if open_limp else "跟注"
        elif code == "F":
            label = "棄牌"
        elif code == "RAI":
            label = "全下"
        else:
            label = f"加注至{code[1:]}" if facing_bet else f"下注{code[1:]}"
        parts.append(f"{label} {_pct(fr)}%")
    return " | ".join(parts)


def _named_hands_from_question(ctx: Ctx, limit: int = 3) -> list[str]:
    """Specific hands named in the question, in order of appearance.

    e.g. '為什麼 A3 高頻 check, Q9 高頻 bet' -> ['A3', 'Q9'].
    """
    q = ctx.question or ""
    ql = q.lower()
    toks = extract_combo_tokens(q)
    return sorted(toks, key=lambda t: (ql.find(t.lower()) + 1) or 10**9)[:limit]


def _resolve_class_in_range(sol: dict, actor: str, token: str):
    """Resolve a question token to a hand the acting player actually holds.

    Tries the token as-is, then (for a bare two-rank class) suited & offsuit,
    picking the variant with the most in-range presence. Returns (name, hf) or
    (None, None) so we never fabricate a hand that isn't in the range.
    """
    pi = _players(sol).get(actor) or {}
    shc = pi.get("simple_hand_counters") or {}
    cands = [token]
    clm = CLASS_PATTERN.fullmatch(token or "")
    if clm and clm.group(1).upper() != clm.group(2).upper() and not clm.group(3):
        base = clm.group(1).upper() + clm.group(2).upper()
        cands += [base + "s", base + "o"]
    best = None
    for c in cands:
        hf = _hero_combo_facts(sol, actor, c)
        if hf and (hf.get("eq") is not None or hf.get("actions")):
            hand_class = hf.get("class") or c
            name = c if COMBO_PATTERN.fullmatch(c or "") else hand_class
            f = (shc.get(hand_class, {}) or {}).get("total_frequency", 0.0) or 0.0
            if best is None or f > best[2]:
                best = (name, hf, f)
    return (best[0], best[1]) if best else (None, None)


def _why_hand_lines(name: str, hf: dict, facts: Facts, *,
                    show_equity: bool = True, open_limp: bool = False) -> None:
    if COMBO_PATTERN.fullmatch(name or ""):
        display_name = cards_to_emoji(name)
        if hf.get("class"):
            display_name += f"（{hf['class']}）"
    else:
        display_name = name
    head = f"  {display_name}："
    actions = hf.get("actions")
    if actions:
        mix = _fmt_actions(actions, facing_bet=hf["facing_bet"], open_limp=open_limp)
        if not show_equity:
            facts.lines.append(head + "solver 動作：" + mix)
            return
    if show_equity and hf.get("eq") is not None and not hf.get("low_weight"):
        head += f"equity {_pct(hf['eq'])}%"
        if hf.get("percentile") is not None:
            head += f"、percentile {_pct(hf['percentile'])}%"
    elif hf.get("low_weight"):
        head += "在 GTO 中此線極少出現（頻率近 0），數據參考性低"
        facts.note = "你的實際打法偏離 solver 建議，此節點數據僅供參考"
    facts.lines.append(head)
    if actions:
        facts.lines.append(f"      solver 動作：{mix}")


def _append_decision_evidence(facts: Facts, hand_context: dict,
                              spot: dict | None, sol: dict | None) -> None:
    """Attach the shared causal card after the exact node has been resolved."""
    if not spot or not sol:
        return
    try:
        from src.coach.decisions import build_decision_evidence, render_decision_evidence

        decision = build_decision_evidence(hand_context, spot, sol)
        facts.lines.extend(render_decision_evidence(decision))
    except Exception as exc:
        logger.debug("coach_facts: causal decision evidence unavailable: %s", exc)


# ── P0 fetchers ─────────────────────────────────────────────────────────────
def fetch_why_action(ctx: Ctx) -> Facts | None:
    # "why does this hand bet" is almost always the flop c-bet decision when no
    # street is named; prefer the first postflop spot over the river runout.
    spot, sol = _hero_spot_and_sol(
        ctx, _street_from_question(ctx.question), prefer="first")
    if not sol:
        return None
    hero = ctx.hand_context.get("hero_position")
    hero_hand = _hero_hand(ctx.hand_context)
    actor = _acting_position(sol)
    board = (sol.get("game") or {}).get("board") or ""
    street = (spot or {}).get("street") or ""
    preflop_tokens = [
        token for token in str(((spot or {}).get("params") or {}).get("preflop_actions") or "").split("-")
        if token
    ]
    open_limp = street == "preflop" and not any(
        token.startswith(("R", "AI")) for token in preflop_tokens
    )
    # The question may name one or more specific hands (e.g. "為什麼 A3 check 但
    # Q9 bet"); answer about each, read from the acting player's range. Falls
    # back to hero's own hand when none are named / resolvable.
    named = _named_hands_from_question(ctx)
    resolved = {}
    for tok in named:
        name, hf = _resolve_class_in_range(sol, actor, tok)
        if name:
            resolved.setdefault(name, hf)
    if not resolved and hero_hand:
        name, hf = _resolve_class_in_range(sol, actor, hero_hand)
        if name:
            resolved[name] = hf
    if not resolved:
        return None
    node_label = "Preflop" if street == "preflop" else board
    facts = Facts(title=f"{actor} 在 {node_label} 的 solver 決策數據：")
    for name, hf in resolved.items():
        _why_hand_lines(
            name, hf, facts,
            show_equity=street != "preflop",
            open_limp=open_limp,
        )
    resolved_actions = {name: hf.get("actions") or {} for name, hf in resolved.items()}
    if (
        open_limp
        and resolved_actions.get("AA", {}).get("C", 0) >= 0.99
        and resolved_actions.get("KK", {}).get("C", 0) > 0
        and resolved_actions.get("KK", {}).get("RAI", 0) > 0
    ):
        facts.lines.append(
            "教練解讀（由策略結構支持，不是 solver 明列的唯一因果）："
            "AA 不需要靠 fold equity 保護牌力，solver 把它留在 Limp 以保護 limp range；"
            "KK 同樣保留 Limp，但後續仍可能被高牌 A 改善，所以同時分配直接全下。"
        )
    # This causal card is for Hero's exact combo only, not arbitrary named
    # members in questions such as "why does A3 bet but Q9 check?".
    if not named and actor == hero:
        _append_decision_evidence(facts, ctx.hand_context, spot, sol)
    _attach_chart(facts, sol, actor)
    if spot and actor == hero:
        facts.node_street = spot.get("street")
    return facts


def fetch_hand_strength(ctx: Ctx) -> Facts | None:
    spot, sol = _hero_spot_and_sol(ctx, _street_from_question(ctx.question))
    if not sol:
        return None
    hero = ctx.hand_context.get("hero_position")
    hero_hand = _hero_hand(ctx.hand_context)
    board = (sol.get("game") or {}).get("board") or ""
    eqp = _hero_eq_vs_range(sol, hero, hero_hand)
    if not eqp:
        return None
    eq, pct = eqp
    pi = _players(sol).get(hero) or {}
    bucket_name = None
    ebr = pi.get("equity_buckets_range") or []
    idx = gf.combo_index_for_hand(hero_hand) if hero_hand else None
    if idx is not None and idx < len(ebr):
        bidx = ebr[idx]
        for eb in pi.get("equity_buckets") or []:
            if eb.get("index") == bidx:
                bucket_name = eb.get("name")
                break
    line = f"  對上對手範圍 equity {eq}%、強度 percentile {pct}%"
    if bucket_name:
        line += f"、區間「{bucket_name}」"
    facts = Facts(title=f"{hero} {hero_hand} 在 {board} 的牌力：",
                  lines=[line])
    if spot:
        facts.node_street = spot.get("street")
    return facts


# Chinese/word pot-fraction phrases → pot ratio, for hypothetical hero bets.
_POT_FRACTION_PHRASES: list[tuple[tuple[str, ...], float]] = [
    (("四分之一", "1/4", "quarter"), 0.25),
    (("三分之一", "1/3", "third"), 1 / 3),
    (("半池", "半個底池", "半个底池", "一半底池", "half pot", "half-pot", "1/2"), 0.5),
    (("三分之二", "2/3"), 2 / 3),
    (("四分之三", "3/4"), 0.75),
    (("超池", "overbet", "over-bet", "過池", "过池"), 1.25),
    (("滿池", "满池", "整池", "一個底池", "一个底池", "pot size", "pot-size", "全池"), 1.0),
]


def _hero_bet_pot_ratio_from_question(q: str) -> float | None:
    """Pot ratio of the hero bet the question posits ('半池' → 0.5, '75%' → .75).

    Returns None when the question names no size, so the caller can decline to
    invent a hypothetical bet rather than guess one.
    """
    if not q:
        return None
    m = _RE_POT_RATIO.search(q)
    if m:
        return int(m.group(1)) / 100.0
    ql = q.lower()
    for phrases, ratio in _POT_FRACTION_PHRASES:
        if any(p in ql for p in phrases):
            return ratio
    return None


def _nearest_size(sol: dict, target: float, tolerance: float, *, raises_only: bool) -> dict | None:
    """Keep the first solver branch on ties. Only raises can lead to a response node."""
    best = None
    best_gap = float("inf")
    for row in sol.get("action_solutions") or []:
        action = row.get("action") or {}
        if raises_only and not (action.get("code") or "").startswith("R"):
            continue
        ratio = as_float(action.get("betsize_by_pot"), None)
        if ratio is not None and abs(ratio - target) < best_gap:
            best_gap = abs(ratio - target)
            best = row
    return best if best_gap <= tolerance else None


def _resolve_villain_response_node(ctx: Ctx) -> dict | None:
    """Node where villain faces hero's bet (villain is the actor).

    Handles two cases:
      * hero actually bet the street  → replay hero's real bet code.
      * hero checked but the question asks about the villain's response to a
        HYPOTHETICAL hero bet ('面對我的半池下注他會怎麼跟') → synthesise hero's
        bet at the size named in the question, snapped to a real sizing node.
    """
    spot, sol = _hero_spot_and_sol(ctx, _street_from_question(ctx.question))
    if not spot or not sol:
        return None
    skey = _STREET_ACTION_KEY.get(spot["street"])
    if not skey:
        return None

    taken = spot.get("taken_code") or ""
    if taken.startswith("R"):
        hero_bet_code = taken
    else:
        # Hero didn't bet this street; only build a hypothetical node if the
        # question actually names a size — otherwise decline (don't guess).
        ratio = _hero_bet_pot_ratio_from_question(ctx.question)
        if ratio is None:
            return None
        bet = _nearest_size(sol, ratio, 0.15, raises_only=True)
        if not bet:
            return None
        hero_bet_code = bet["action"]["code"]

    p = dict(spot["params"])
    p[skey] = (p.get(skey, "") + "-" + hero_bet_code).lstrip("-")
    try:
        return get_spot_solution(**p)
    except Exception as e:
        logger.warning(f"coach_facts: villain response fetch failed: {e}")
        return None


def _hero_spot_facing_villain_aggression(ctx: Ctx, street: str | None):
    """Select the Hero node immediately after a villain bet/raise/all-in.

    ``villain_range`` means the opponent's *action-conditioned* aggressive
    range. A planner-supplied decision_index is advisory and must never move
    this intent to Hero's earlier check/bet node on the same street.
    """
    hero = ctx.hand_context.get("hero_position")
    pairs = [
        (spot, sol)
        for spot, sol in zip(
            ctx.hand_context.get("hero_spots") or [],
            ctx.hand_context.get("solutions") or [],
        )
        if sol and (not street or spot.get("street") == street)
    ]
    candidates = []
    wants_allin = any(
        token in (ctx.question or "").lower()
        for token in ("all-in", "all in", "全下", "推進")
    )
    for spot, sol in pairs:
        before = spot.get("street_actions_before_hero") or []
        if not before:
            continue
        last = before[-1] or {}
        action = str(last.get("action") or "").upper()
        actor = str(last.get("position") or "").upper()
        aggressive = action.startswith(("R", "B", "AI", "ALLIN"))
        if not aggressive or (hero and actor == str(hero).upper()):
            continue
        is_allin = bool(last.get("allin")) or action.startswith(("AI", "ALLIN"))
        candidates.append((spot, sol, is_allin))
    if wants_allin:
        allin_candidates = [pair for pair in candidates if pair[2]]
        if allin_candidates:
            spot, sol, _ = allin_candidates[-1]
            return spot, sol
    if candidates:
        spot, sol, _ = candidates[-1]
        return spot, sol
    return None, None


def villain_aggression_semantics(spot: dict) -> dict | None:
    """Deterministic actor/kind/size for the last aggression before Hero."""
    before = spot.get("street_actions_before_hero") or []
    if not before:
        return None
    last = before[-1] or {}
    action = str(last.get("action") or "").upper()
    if not action.startswith(("R", "B", "AI", "ALLIN")):
        return None
    prior_aggression = any(
        str((row or {}).get("action") or "").upper().startswith(
            ("R", "B", "AI", "ALLIN")
        )
        for row in before[:-1]
    )
    is_allin = bool(last.get("allin")) or action.startswith(("AI", "ALLIN"))
    size = last.get("size")
    if size is None and not is_allin:
        match = re.search(r"(\d+(?:\.\d+)?)", action)
        size = match.group(1) if match else None
    if size is not None:
        try:
            size = f"{float(size):g}"
        except (TypeError, ValueError):
            size = str(size)
    return {
        "actor": str(last.get("position") or "").upper(),
        "kind": "raise" if prior_aggression else "bet",
        "allin": is_allin,
        "size": size,
    }


def villain_aggression_marker(spot: dict, hero: str = "") -> str | None:
    """Machine-readable marker shared by current-hand context and audits."""
    semantics = villain_aggression_semantics(spot)
    if not semantics or (hero and semantics["actor"] == str(hero).upper()):
        return None
    if semantics["allin"]:
        return f"{semantics['kind']}_allin"
    if semantics["size"] is None:
        return semantics["kind"]
    return f"{semantics['kind']}_to_{semantics['size']}bb"


def _villain_aggression_label(spot: dict, question: str = "") -> str | None:
    """Human label for the last villain aggression before Hero acts."""
    semantics = villain_aggression_semantics(spot)
    if not semantics:
        return None
    verb = "加注" if semantics["kind"] == "raise" else "下注"
    if semantics["allin"]:
        return f"{verb} all-in"
    solver_size = semantics["size"]
    if solver_size is None:
        return verb
    question_verb = r"(?:加注|raise)" if semantics["kind"] == "raise" else r"(?:下注|bet)"
    question_match = re.search(
        question_verb + r"[^\d。；\n]{0,16}(\d+(?:\.\d+)?)\s*(?:bb)?",
        question or "",
        re.I,
    )
    if question_match:
        described_size = question_match.group(1)
        try:
            differs = abs(float(described_size) - float(solver_size)) > 0.05
        except (TypeError, ValueError):
            differs = described_size != str(solver_size)
        if differs:
            return (
                f"{verb}至實戰 {described_size}bb"
                f"（solver 近似節點 {solver_size}bb）"
            )
    return f"{verb}至 {solver_size}bb"


def _fetch_fold_equity_from(vsol: dict, hand_context: dict) -> Facts | None:
    if not vsol:
        return None
    board = (vsol.get("game") or {}).get("board") or ""
    villain = _acting_position(vsol)
    hero = hand_context.get("hero_position")
    hero_hand = _hero_hand(hand_context)
    lines = _category_lines(vsol, villain, facing_bet=True)
    if not lines:
        return None
    facts = Facts(title=f"對手 {villain} 面對你的下注（{board}）的反應：", lines=lines)
    eqp = _hero_eq_vs_range(vsol, hero, hero_hand)
    if eqp:
        facts.lines.append(f"  你的 {hero_hand} 對上對手續打範圍 equity {eqp[0]}%")
    _attach_chart(facts, vsol, villain)
    return facts


def _fetch_villain_range_from(hsol: dict, hand_context: dict,
                              action_label: str | None = None) -> Facts | None:
    """Villain bet-range composition at the node where hero faces villain's bet."""
    if not hsol:
        return None
    hero = hand_context.get("hero_position")
    hero_hand = _hero_hand(hand_context)
    board = (hsol.get("game") or {}).get("board") or ""
    acting = _acting_position(hsol)
    players = _players(hsol)
    villain = next((p for p in players if p != acting and p != hero), None)
    villain = villain or next((p for p in players if p != hero), None)
    if not villain:
        return None
    lines = _category_lines(hsol, villain, show_actions=False)
    if not lines:
        return None
    facts = Facts(
        title=(
            f"對手 {villain} 在 {board} 採取"
            f"{action_label or '剛才的下注／加注動作'}後，"
            "Hero 面對該動作時的 action-conditioned range 組成："
        ),
    )
    facts.lines.append(
        "  節點語義：這已是按對手剛才的下注／加注 action 過濾後的 range，"
        "不是 action 前的整體 range"
    )
    facts.lines.extend(lines)
    eqp = _hero_eq_vs_range(hsol, hero, hero_hand)
    if eqp:
        facts.lines.append(
            f"  你的 {hero_hand} 對上此範圍 equity {eqp[0]}%、percentile {eqp[1]}%")
    _attach_chart(facts, hsol, villain)
    return facts


def fetch_fold_equity(ctx: Ctx) -> Facts | None:
    return _fetch_fold_equity_from(_resolve_villain_response_node(ctx), ctx.hand_context)


def fetch_villain_range(ctx: Ctx) -> Facts | None:
    spot, sol = _hero_spot_facing_villain_aggression(
        ctx, _street_from_question(ctx.question),
    )
    if not spot or not sol:
        return None
    return _fetch_villain_range_from(
        sol, ctx.hand_context,
        action_label=_villain_aggression_label(spot, ctx.question),
    )


# ── P1 fetchers ─────────────────────────────────────────────────────────────
def _fetch_sizing_from(hsol: dict, hand_context: dict) -> Facts | None:
    if not hsol:
        return None
    board = (hsol.get("game") or {}).get("board") or ""
    actor = _acting_position(hsol)
    hero_hand = _hero_hand(hand_context)
    rows = []
    for asol in hsol.get("action_solutions") or []:
        act = asol["action"]
        code = act["code"]
        if code in ("X", "C", "F"):
            continue
        fr = asol.get("total_frequency") or 0.0
        if fr > 0.005:
            rows.append((code, act.get("betsize_by_pot"), fr))
    if not rows:
        return None
    facts = Facts(title=f"{actor} 在 {board} 的下注尺寸選擇：")
    for code, bypot, fr in rows:
        sz = f"{_pct(bypot)}% 底池" if bypot else f"{code[1:]}bb"
        facts.lines.append(f"  {sz}：頻率 {_pct(fr)}%")
    if hero_hand and actor:
        exact = _hero_combo_facts(hsol, actor, hero_hand)
        if exact and exact.get("actions"):
            facts.lines.append(
                f"  {hero_hand} 的 exact-combo 分配："
                f"{_fmt_actions(exact['actions'], facing_bet=exact.get('facing_bet', False))}"
            )
    _attach_chart(facts, hsol, actor)
    return facts


def fetch_sizing(ctx: Ctx) -> Facts | None:
    spot, sol = _hero_spot_and_sol(ctx, _street_from_question(ctx.question))
    facts = _fetch_sizing_from(sol, ctx.hand_context)
    if facts:
        _append_decision_evidence(facts, ctx.hand_context, spot, sol)
    if facts and spot:
        facts.node_street = spot.get("street")
    return facts


def fetch_range_shift(ctx: Ctx) -> Facts | None:
    """Compare hero equity/percentile across the two most recent postflop streets."""
    hc = ctx.hand_context
    pairs = [(sp, s) for sp, s in zip(hc.get("hero_spots") or [], hc.get("solutions") or [])
             if s and sp.get("street") in ("flop", "turn", "river")]
    if len(pairs) < 2:
        return None
    hero = hc.get("hero_position")
    hero_hand = _hero_hand(hc)
    (sp0, s0), (sp1, s1) = pairs[-2], pairs[-1]
    e0 = _hero_eq_vs_range(s0, hero, hero_hand)
    e1 = _hero_eq_vs_range(s1, hero, hero_hand)
    if not e0 or not e1:
        return None
    b0 = (s0.get("game") or {}).get("board") or ""
    b1 = (s1.get("game") or {}).get("board") or ""
    facts = Facts(title=f"{hero} {hero_hand} 牌力變化：",
                  lines=[f"  {sp0['street']} ({b0})：equity {e0[0]}%、percentile {e0[1]}%",
                         f"  {sp1['street']} ({b1})：equity {e1[0]}%、percentile {e1[1]}%",
                         f"  變化：equity {e1[0] - e0[0]:+d}pp"])
    facts.node_street = sp1.get("street")
    return facts


_RE_POT_RATIO = re.compile(r"(\d{1,3})\s*%")


def _fetch_hypothetical_size_from(hsol: dict, target_pot_ratio: float) -> Facts | None:
    if not hsol:
        return None
    board = (hsol.get("game") or {}).get("board") or ""
    asol = _nearest_size(hsol, target_pot_ratio, 0.25, raises_only=False)
    if not asol:
        return Facts(title=f"假設下注尺寸（{board}）：",
                     lines=["  此尺寸不在 solver 樹中，無法提供可靠數據。"],
                     note="off-tree 尺寸，已避免臆測")
    code = asol["action"]["code"]
    fr = asol.get("total_frequency") or 0.0
    bp = as_float(asol["action"].get("betsize_by_pot"), None)
    f = Facts(title=f"最接近 {_pct(target_pot_ratio)}% 底池的 solver 尺寸（{board}）：",
              lines=[f"  {code}（約 {_pct(bp)}% 底池）：整體頻率 {_pct(fr)}%"])
    _attach_chart(f, hsol, _acting_position(hsol))
    return f


_STREET_PREDECESSOR = {"turn": "flop", "river": "turn"}
_STREET_ACTION_KEY = {
    "flop": "flop_actions", "turn": "turn_actions", "river": "river_actions",
}


def _future_card_from_question(question: str, excluded_cards: str) -> str | None:
    """Return the one exact runout card named by a hypothetical question."""
    normalized = normalize_emoji_cards(question or "")
    blocked = {
        excluded_cards[i:i + 2].lower()
        for i in range(0, len(excluded_cards or ""), 2)
    }
    cards = re.findall(r"(?<![A-Za-z0-9])([2-9TJQKA][cdhs])(?![A-Za-z0-9])",
                       normalized, re.I)
    for card in reversed(cards):
        card = card[0].upper() + card[1].lower()
        if card.lower() not in blocked:
            return card
    return None


def _hypothetical_previous_hero_action(question: str, previous_sol: dict) -> str | None:
    """Resolve only an explicitly stated Hero continuation; never invent one."""
    q = (question or "").lower()
    requested = None
    if re.search(r"(?:我|hero|i\b)[^，,。；;]{0,18}(?:跟注|call)", q, re.I):
        requested = "C"
    elif re.search(r"(?:我|hero|i\b)[^，,。；;]{0,18}(?:過牌|过牌|check)", q, re.I):
        requested = "X"
    if not requested:
        return None
    available = {
        str((row.get("action") or {}).get("code") or "").upper()
        for row in (previous_sol.get("action_solutions") or [])
    }
    return requested if requested in available else None


def _fetch_future_street_facing_bet(ctx: Ctx) -> Facts | None:
    """Resolve a one-street hypothetical through discovery into strategy.

    Example: Hero folded flop in the played hand, then asks "if I called and
    turn were 8h, BB bet half pot, what should 7d7c do?".  The cached flop Hero
    node is extended with the explicit call, the runout is appended, GTOW's
    available turn sizes are discovered, and the closest real branch is then
    queried for Hero's exact-combo strategy.
    """
    target_street = _street_from_question(ctx.question)
    previous_street = _STREET_PREDECESSOR.get(target_street or "")
    if not previous_street:
        return None
    previous_spot, previous_sol = _hero_spot_and_sol(ctx, previous_street)
    if not previous_spot or not previous_sol:
        return None

    previous_key = _STREET_ACTION_KEY[previous_street]
    target_key = _STREET_ACTION_KEY[target_street]
    previous_action = _hypothetical_previous_hero_action(ctx.question, previous_sol)
    target_ratio = _hero_bet_pot_ratio_from_question(ctx.question)
    current_board = str((previous_spot.get("params") or {}).get("board") or
                        (previous_sol.get("game") or {}).get("board") or "")
    hero_hand = _hero_hand(ctx.hand_context) or ""
    exact_hero = hero_hand if COMBO_PATTERN.fullmatch(hero_hand) else ""
    future_card = _future_card_from_question(
        ctx.question, current_board + exact_hero)
    if not previous_action or target_ratio is None or not future_card:
        return None

    accepted = {
        "gametype", "depth", "stacks", "preflop_actions", "board",
        "flop_actions", "turn_actions", "river_actions",
    }
    params = {
        key: value for key, value in (previous_spot.get("params") or {}).items()
        if key in accepted
    }
    params["board"] = current_board + future_card
    prior = str(params.get(previous_key) or "")
    params[previous_key] = f"{prior}-{previous_action}".lstrip("-")
    params[target_key] = ""
    if target_street == "turn":
        params["river_actions"] = ""

    try:
        next_response = get_next_actions(**params)
    except Exception as exc:
        logger.warning("coach_facts: hypothetical next-actions failed: %s", exc)
        return None
    available = ((next_response or {}).get("next_actions") or {}).get(
        "available_actions", [])
    aggressive = [
        row for row in available
        if str((row.get("action") or {}).get("code") or "").startswith("R")
        and (row.get("action") or {}).get("betsize_by_pot") not in (None, "")
    ]
    if not aggressive:
        return None
    chosen_code = find_closest_action_by_pot_fraction(aggressive, target_ratio)
    chosen = next(
        (row.get("action") or {} for row in aggressive
         if (row.get("action") or {}).get("code") == chosen_code),
        None,
    )
    chosen_ratio = as_float((chosen or {}).get("betsize_by_pot"), None)
    if chosen_ratio is None or abs(chosen_ratio - target_ratio) > 0.25:
        return None

    solution_params = dict(params)
    solution_params[target_key] = chosen_code
    try:
        solution = get_spot_solution(**solution_params)
    except Exception as exc:
        logger.warning("coach_facts: hypothetical strategy fetch failed: %s", exc)
        return None
    hero = ctx.hand_context.get("hero_position")
    if not solution or _acting_position(solution) != hero or not hero_hand:
        return None
    hand_facts = _hero_combo_facts(solution, hero, hero_hand)
    if not hand_facts or not hand_facts.get("actions"):
        return None

    requested_pct, chosen_pct = _pct(target_ratio), _pct(chosen_ratio)
    allin = bool((chosen or {}).get("allin")) or chosen_code == "RAI"
    chosen_label = f"{chosen_pct}% pot" + (" all-in" if allin else "")
    facts = Facts(
        title=f"假設線：{target_street} {cards_to_emoji(params['board'])}",
        lines=[
            f"  Hero 在 {previous_street} 明確改為"
            f"{'跟注' if previous_action == 'C' else '過牌'}後，對手要求的 "
            f"{requested_pct}% pot 不在 solver 樹中；最接近分支是 "
            f"{chosen_label}（{chosen_code}）。",
            "  以下 exact-combo 策略只代表這個最接近的 solver 分支，"
            "不是精確的樹外尺寸。",
        ],
        node_street=target_street,
        note=f"樹外 {requested_pct}% pot 已映射到 {chosen_label}",
    )
    _why_hand_lines(hero_hand, hand_facts, facts)
    _attach_chart(facts, solution, hero)
    return facts


def fetch_hypothetical(ctx: Ctx) -> Facts | None:
    future = _fetch_future_street_facing_bet(ctx)
    if future:
        return future
    spot, sol = _hero_spot_and_sol(ctx, _street_from_question(ctx.question))
    if not sol:
        return None
    m = _RE_POT_RATIO.search(ctx.question or "")
    if m:
        f = _fetch_hypothetical_size_from(sol, int(m.group(1)) / 100.0)
        if f and spot:
            f.node_street = spot.get("street")
        return f
    rs = fetch_range_shift(ctx)
    if rs:
        return rs
    f = Facts(title="假設情境：",
              lines=["  此假設情境超出目前 solver 樹涵蓋範圍，無法提供可靠數據。"],
              note="超出 solver 樹")
    return f


def _parse_gtow_url(url: str) -> dict:
    try:
        q = _urlparse.urlparse(url).query
        params = {k: v[0] for k, v in _urlparse.parse_qs(q).items()}
    except Exception:
        return {}
    keep = ("gametype", "depth", "stacks", "board", "preflop_actions",
            "flop_actions", "turn_actions", "river_actions")
    return {k: params[k] for k in keep if k in params}


def fetch_node_url(ctx: Ctx) -> Facts | None:
    m = re.search(r"https?://\S*gtowizard\.com\S*", ctx.question or "")
    if not m:
        return None
    params = _parse_gtow_url(m.group(0))
    if not params.get("board"):
        return None
    try:
        sol = get_spot_solution(
            gametype=params.get("gametype", "MTTGeneral"),
            depth=float(params.get("depth", 30.125)),
            stacks=params.get("stacks", ""),
            preflop_actions=params.get("preflop_actions", ""),
            board=params.get("board", ""),
            flop_actions=params.get("flop_actions", ""),
            turn_actions=params.get("turn_actions", ""),
            river_actions=params.get("river_actions", ""))
    except Exception as e:
        logger.warning(f"coach_facts: node_url fetch failed: {e}")
        return None
    if not sol:
        return None
    actor = _acting_position(sol)
    board = (sol.get("game") or {}).get("board") or params["board"]
    facts = Facts(title=f"連結節點 {actor} 在 {board} 的策略：", lines=_category_lines(sol, actor))
    _attach_chart(facts, sol, actor)
    return facts


# ── registry ─────────────────────────────────────────────────────────────
_BY_INTENT = {
    "why_action": fetch_why_action,
    "fold_equity": fetch_fold_equity,
    "villain_range": fetch_villain_range,
    "hand_strength": fetch_hand_strength,
    "range_shift": fetch_range_shift,
    "sizing": fetch_sizing,
    "hypothetical": fetch_hypothetical,
    "node_url": fetch_node_url,
}


def fetch_followup_facts(ctx: Ctx, intent: str, *, street: str | None = None) -> Facts | None:
    """Resolve the planner's intent against the requested street without a model call."""
    fetch = _BY_INTENT.get(intent)
    if fetch is None:
        return None
    question = ctx.question or ""
    if street and street.lower() not in question.lower():
        question = f"{question}（指定 {street}）"
    try:
        facts = fetch(replace(ctx, question=question))
    except Exception as exc:
        logger.warning("coach_facts: deterministic fetch(%s) failed: %s", intent, exc)
        return None
    return facts if facts and facts.lines else None
