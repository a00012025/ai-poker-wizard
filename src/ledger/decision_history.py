"""Render a single archived GTOW decision and its preceding street history."""

from src.hands.card_display import cards_to_emoji
from src.ledger.game_points import STREET_ORDER, _norm_code, best_action, selected_action, street_of

STREET_LABELS = {"preflop": "翻前", "flop": "Flop", "turn": "Turn", "river": "River"}


def _active_positions_at_gp(gp: dict) -> set[str]:
    players = ((gp.get("real_game") or {}).get("players") or [])
    return {str(p.get("position") or "").upper() for p in players
            if not p.get("is_folded") and p.get("position")}


def is_real_hu(gp: dict, street: str) -> bool:
    # User-facing HU means the actual remaining seats are SB and BB.
    # A CO-vs-SB / BTN-vs-BB postflop pot is still a non-HU table spot even
    # when all other players have folded.
    return street != "preflop" and _active_positions_at_gp(gp) == {"SB", "BB"}


_ACTION_ZH = {
    "F": "Fold", "C": "Call", "X": "Check", "RAI": "All-in", "AI": "All-in",
}


def _display_code(code: str | None) -> str:
    return _norm_code(str(code or "").upper())


def _pct(action: dict | None) -> str:
    if not action:
        return ""
    raw = action.get("betsize_by_pot")
    if raw in (None, ""):
        return ""
    try:
        return f" {round(float(raw) * 100):.0f}%"
    except (TypeError, ValueError):
        return ""


def _action_obj_zh(action: dict | None, street: str) -> str:
    if not action:
        return "?"
    code = _display_code(action.get("code"))
    display = (action.get("display_name") or "").upper()
    if code in {"F", "C", "X", "AI"}:
        return action_zh(code)
    if code.startswith("R"):
        # GTOW uses R* codes for both preflop raises and postflop bets/raises.
        # The display_name tells us whether this node is a first bet or a raise.
        verb = "Raise" if street == "preflop" or display == "RAISE" else "Bet"
        return verb + ("" if street == "preflop" else _pct(action))
    return action_zh(code)


def _format_history_action(action: dict, hero_pos: str, street: str) -> str:
    pos = action.get("position") or "?"
    who = pos if street == "preflop" else ("Hero" if pos == hero_pos else pos)
    return f"{who} {_action_obj_zh(action, street)}"


def _format_street_history(street: str, acts: list[dict], hero_pos: str, boards: str,
                           *, show_first_to_act: bool = False) -> str | None:
    if street == "preflop":
        meaningful = [a for a in acts if _display_code(a.get("code")) != "F"]
        body = (", ".join(_format_history_action(a, hero_pos, street) for a in meaningful)
                if meaningful else "Fold to Hero")
        return f"{STREET_LABELS[street]}: {body}"

    if not acts and not show_first_to_act:
        return None
    board = cards_to_emoji(_street_board(boards, street))
    label = STREET_LABELS[street] + (f" {board}" if board else "")
    if not acts:
        return f"{label}: Hero 首動"
    return f"{label}: " + ", ".join(
        _format_history_action(a, hero_pos, street) for a in acts)


def _street_board(boards: str, street: str) -> str:
    if not boards:
        return ""
    if street == "flop":
        return boards[:6] if len(boards) >= 6 else ""
    if street == "turn":
        return boards[6:8] if len(boards) >= 8 else ""
    if street == "river":
        return boards[8:10] if len(boards) >= 10 else ""
    return ""


def decision_action_context(row: dict, detail: dict | None) -> dict:
    """Return human-readable action history + taken/best action for one decision.

    Uses archived GTOW detail when present. Falls back to code-only labels when
    raw detail is unavailable, so rendering never depends on filesystem state.
    """
    if not detail:
        return {}

    target_street = row.get("street") or ""
    target_idx = int(row.get("decision_idx") or 0)
    hero_pos = row.get("hero_pos") or row.get("position") or ""
    boards = row.get("boards") or ""
    gps = ((detail.get("game_analysis") or {}).get("game_points") or [])
    actions: dict[str, list[dict]] = {s: [] for s in STREET_ORDER}
    for gp in gps:
        sga = gp.get("solved_game_action") or gp.get("real_game_action") or {}
        street = street_of(gp)
        selected = selected_action(gp, hero_pos) if street == target_street else None
        if not selected or target_idx:
            if selected:
                target_idx -= 1
            actions[street].append(sga)
            continue

        parts = []
        for prior in STREET_ORDER:
            if prior == "preflop" and street != "preflop":
                continue
            line = _format_street_history(
                prior, actions[prior], hero_pos, boards, show_first_to_act=prior == street)
            if line:
                parts.append(line)
            if prior == street:
                break
        taken = _action_obj_zh(selected.get("action") or sga, street)
        best = _action_obj_zh(best_action(gp).get("action"), street)
        return {
            "street_lines": parts,
            "street_line": " / ".join(parts),
            "action_line": f"{taken}→應{best}",
            "is_real_hu": is_real_hu(gp, street),
        }
    return {}


def action_zh(code: str | None) -> str:
    if not code:
        return "?"
    c = _display_code(code)
    if c.startswith("R"):
        return "Raise"
    return _ACTION_ZH.get(c, str(code))


def action_line(taken: str | None, best: str | None) -> str:
    return f"{action_zh(taken)}→應{action_zh(best)}"
