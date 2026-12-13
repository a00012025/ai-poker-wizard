"""Build Study links for archived Analyze decisions, validating replayed lines."""
import logging

from src.gtow.reconstruct import STREET_FROM_GTOW, STREETS, parsed_hand_from_analyze
from src.gtow.solution_url import _canonical_board_str, _root_solution_url, build_solution_url

_log = logging.getLogger(__name__)
RARE_LINE_FREQUENCY = 0.05


def _solution_api_params(resolved: dict, board: str) -> dict:
    """The subset of a resolved line accepted by ``get_spot_solution``."""
    return {
        "gametype": resolved.get("gametype") or "MTTGeneral",
        "depth": resolved["depth"], "stacks": resolved.get("stacks") or "",
        "preflop_actions": resolved.get("preflop_actions") or "",
        "board": board,
        "flop_actions": resolved.get("flop_actions") or "",
        "turn_actions": resolved.get("turn_actions") or "",
        "river_actions": resolved.get("river_actions") or "",
    }


def _terminal_action(resolved: dict) -> tuple[str, str] | None:
    """Return (street, final action code) immediately before the target node."""
    for street in reversed(STREETS):
        key = f"{street}_actions"
        tokens = [t for t in str(resolved.get(key) or "").split("-") if t]
        if tokens:
            return street, tokens[-1]
    return None


def _without_terminal_action(resolved: dict, street: str) -> dict:
    parent = dict(resolved)
    key = f"{street}_actions"
    tokens = [t for t in str(parent.get(key) or "").split("-") if t]
    parent[key] = "-".join(tokens[:-1])
    parent["history_spot"] = max(0, int(parent.get("history_spot") or 0) - 1)
    return parent


def _board_through_action_street(board: str, street: str) -> str:
    if street == "preflop":
        return ""
    return board[:{"flop": 6, "turn": 8, "river": 10}[street]]


def _raise_size(action: dict) -> float | None:
    raw = (action.get("action") or {}).get("betsize")
    try:
        return float(raw)
    except (TypeError, ValueError):
        code = str((action.get("action") or {}).get("code") or "")
        try:
            return float(code[1:]) if code.startswith("R") and code != "RAI" else None
        except ValueError:
            return None


def _ordered_parent_actions(action_solutions: list[dict], requested_code: str) -> list[dict]:
    """Closest authoritative spot-solution action codes for one replay token.

    ``next-actions`` occasionally rounds a code (R18.5 -> R19) that the
    ``spot-solution`` endpoint does not accept.  Prefer the parent solution's
    exact action code, preserving action family and never converting an
    ordinary bet into an all-in merely because its percentage is nearby.
    """
    exact = [a for a in action_solutions
             if (a.get("action") or {}).get("code") == requested_code]
    if exact:
        return exact
    if not requested_code.startswith("R"):
        return []
    requested_allin = requested_code == "RAI"
    candidates = [
        a for a in action_solutions
        if str((a.get("action") or {}).get("code") or "").startswith("R")
        and bool((a.get("action") or {}).get("allin")) == requested_allin
    ]
    if requested_allin:
        return candidates
    try:
        requested_size = float(requested_code[1:])
    except ValueError:
        return candidates

    def distance(action: dict) -> tuple[float, float]:
        size = _raise_size(action)
        return ((abs(size - requested_size), size) if size is not None
                else (float("inf"), float("inf")))

    return sorted(candidates, key=distance)


def _find_decision_game_point(detail: dict, hero_pos: str, street: str,
                              decision_idx: int) -> dict | None:
    """Locate the game_point for hero's Nth decision on `street`.

    Counts hero decisions per street exactly like ledger_distill.distill_hand
    (a hero decision = a game_point where the actor is hero and some available
    action is `selected`), so (street, decision_idx) match the ledger rows.
    """
    gps = ((detail.get("game_analysis") or {}).get("game_points")) or []
    counts: dict[str, int] = {}
    for gp in gps:
        pos = (gp.get("real_game_action") or {}).get("position", "")
        st = STREET_FROM_GTOW.get(
            ((gp.get("real_game") or {}).get("current_street") or {}).get("type", ""), "")
        avail = (gp.get("analysis_solved") or {}).get("available_actions") or []
        if pos == hero_pos and any(a.get("selected") for a in avail):
            idx = counts.get(st, 0)
            if st == street and idx == decision_idx:
                return gp
            counts[st] = idx + 1
    return None


def _link(url, requested=None, action=None):
    frequency = (action or {}).get("total_frequency")
    if frequency is not None:
        frequency = float(frequency)
    return {
        "url": url, "line_frequency": frequency,
        "rare_line": frequency is not None and frequency <= RARE_LINE_FREQUENCY,
        "requested_action_code": requested,
        "resolved_action_code": ((action or {}).get("action") or {}).get("code", requested),
    }


def _archive_url(gp, board):
    """Only use the archived approximation when replay depth is unavailable."""
    line = gp.get("solved_action_sequence") or {}
    depth = float(gp.get("depth") or 0)
    gametype = gp.get("gametype") or "MTTGeneral"
    stacks = gp.get("stacks") or ""
    if not line.get("preflop_actions"):
        return _root_solution_url(depth, gametype, stacks)
    actions = {f"{street}_actions": line.get(f"{street}_actions") or [] for street in STREETS}
    return build_solution_url({
        **{key: "-".join(tokens) for key, tokens in actions.items()},
        "history_spot": sum(map(len, actions.values())),
        "depth": depth, "gametype": gametype, "stacks": stacks,
    }, board)


def build_hand_solution_link(detail: dict, hero_pos: str, street: str,
                             decision_idx: int, *,
                             preflop_depth_bb: float | None = None,
                             resolver=None, spot_solution_getter=None) -> dict | None:
    """Replay real actions and verify the target using spot-solution.

    next-actions can round a bet differently (R18.5 to R19). Repair dead
    targets with the closest valid parent action and preserve its frequency.
    """
    gp = _find_decision_game_point(detail, hero_pos, street, decision_idx)
    if gp is None or not gp.get("has_solution"):
        return None
    board = _canonical_board_str((gp.get("real_game") or {}).get("board") or "", street)

    try:
        if preflop_depth_bb is None:
            return _link(_archive_url(gp, board))
        if resolver is None:
            from src.gtow.action_resolver import resolve_actions_for_deviation
            resolver = resolve_actions_for_deviation
        if spot_solution_getter is None:
            from src.gtow.api import get_spot_solution
            spot_solution_getter = get_spot_solution
        gametype = gp.get("gametype") or "MTTGeneral"
        hand = parsed_hand_from_analyze(
            detail, hero_pos, float(preflop_depth_bb), gametype)
        resolved = resolver(hand, street, decision_idx)

        # RFI/root has no preceding action. Validate the root itself.
        terminal = _terminal_action(resolved)
        if terminal is None:
            solution = spot_solution_getter(**_solution_api_params(resolved, board))
            if not solution:
                return None
            return _link(_root_solution_url(
                resolved["depth"], resolved.get("gametype") or gametype,
                resolved.get("stacks") or ""))

        action_street, requested_code = terminal
        target_params = _solution_api_params(resolved, board)
        target_solution = spot_solution_getter(**target_params)

        parent = _without_terminal_action(resolved, action_street)
        parent_board = _board_through_action_street(board, action_street)
        parent_solution = spot_solution_getter(
            **_solution_api_params(parent, parent_board))
        parent_actions = ((parent_solution or {}).get("action_solutions") or [])
        candidates = _ordered_parent_actions(parent_actions, requested_code)

        # If next-actions' code already opens, keep it. Parent metadata may use
        # a differently rounded code, in which case frequency remains unknown.
        if target_solution:
            exact = next((a for a in candidates
                          if (a.get("action") or {}).get("code") == requested_code), None)
            return _link(build_solution_url(resolved, board), requested_code, exact)
        # The rounded target is dead. Try authoritative parent action codes in
        # distance order and return only after spot-solution proves the node.
        key = f"{action_street}_actions"
        prefix = [t for t in str(parent.get(key) or "").split("-") if t]
        for candidate in candidates:
            action = candidate.get("action") or {}
            code = action.get("code")
            if not code or code == requested_code:
                continue
            repaired = dict(parent)
            repaired[key] = "-".join([*prefix, code])
            repaired["history_spot"] = int(parent.get("history_spot") or 0) + 1
            if not spot_solution_getter(**_solution_api_params(repaired, board)):
                continue
            return _link(build_solution_url(repaired, board), requested_code, candidate)
        return None
    except Exception as exc:
        _log.warning(
            "review Study link validation failed (%s %s[%s]): %s",
            hero_pos, street, decision_idx, exc,
        )
        return None
