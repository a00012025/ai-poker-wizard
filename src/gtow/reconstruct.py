"""Rebuild physical seating, stacks and actions from archived Analyzer details."""
import gzip
import json
from pathlib import Path
from collections import defaultdict
from typing import Any

from src.hands.position_constants import POSITION_ORDERS

STREETS = ("preflop", "flop", "turn", "river")
STREET_FROM_GTOW = {
    "PREFLOP": "preflop", "FLOP": "flop", "TURN": "turn", "RIVER": "river",
}


def _real_action_code(action: dict) -> str:
    """Action code suitable for gtow_action_resolver's parsed-hand input.

    Analyze represents all-ins as ``RAI``.  The resolver needs the real numeric
    target so it can map that shove onto the destination tree's all-in code.
    """
    code = action.get("code") or ""
    if code == "RAI":
        size = action.get("betsize")
        if size in (None, ""):
            raise ValueError("Analyze all-in action has no betsize")
        return f"R{float(size):g}"
    return code


def parsed_hand_from_analyze(detail: dict, hero_pos: str,
                              preflop_depth_bb: float, gametype: str) -> dict:
    """Reconstruct the parsed-hand shape from Analyze's real action stream."""
    gps = ((detail.get("game_analysis") or {}).get("game_points")) or []
    by_street: dict[str, list[dict]] = {s: [] for s in STREETS}
    for gp in gps:
        real_game = gp.get("real_game") or {}
        st = STREET_FROM_GTOW.get(
            ((real_game.get("current_street") or {}).get("type")) or "")
        action = gp.get("real_game_action") or {}
        if not st or not action.get("position") or not action.get("code"):
            continue
        code = _real_action_code(action)
        by_street[st].append({
            "position": action["position"], "action": code,
            "size": float(action.get("betsize") or 0.0),
        })

    preflop = "-".join(a["action"] for a in by_street["preflop"])
    if not preflop:
        raise ValueError("Analyze detail has no real preflop action stream")

    boards = detail.get("boards") or []
    board = boards[0] if boards else ""
    streets: list[dict] = []
    if by_street["flop"] or len(board) >= 6:
        streets.append({"board": board[:6], "actions": by_street["flop"]})
    if by_street["turn"] or len(board) >= 8:
        streets.append({"card": board[6:8], "actions": by_street["turn"]})
    if by_street["river"] or len(board) >= 10:
        streets.append({"card": board[8:10], "actions": by_street["river"]})

    return {
        "gametype": gametype or "MTTGeneral",
        "effective_bb": float(preflop_depth_bb),
        "hero_position": hero_pos,
        "players_at_table": int(detail.get("players_dealt") or 8),
        "preflop_actions": preflop,
        "streets": streets,
    }


def load_archived_detail(raw_path: str | None) -> dict | None:
    """Read Analyzer JSON from an absolute or repository-relative archive."""
    from src.ledger import archive

    if not raw_path:
        return None
    if archive.cloud():
        return archive.read_detail(raw_path)
    path = Path(__file__).resolve().parents[2] / raw_path
    opener = gzip.open if path.suffix == ".gz" else open
    try:
        with opener(path, "rb") as stream:
            return json.load(stream)
    except FileNotFoundError:
        return None


def _float(value: Any) -> float | None:
    try:
        return float(value) if value is not None else None
    except (TypeError, ValueError):
        return None


def reconstruct_analyze_hand(hand_row: dict, detail: dict, *, keep_preflop=False) -> dict:
    """Rebuild the exact parsed-hand shape from GTOW's real action stream."""
    hero_pos = hand_row.get("position") or hand_row.get("player_position") or ""
    depth = hand_row.get("preflop_depth_bb", hand_row.get("preflop_game_depth", 0))
    gametype = "MTTGeneral"
    gps = ((detail.get("game_analysis") or {}).get("game_points")) or []
    for gp in gps:
        if gp.get("gametype"):
            gametype = gp["gametype"]
            break
    hand = parsed_hand_from_analyze(detail, hero_pos, float(depth or 0), gametype)
    players = int(
        hand_row.get("total_players")
        or detail.get("players_dealt")
        or hand.get("players_at_table")
        or 8
    )
    hand.update({
        "hand_id": hand_row.get("gtow_hand_id") or hand_row.get("hand_id"),
        "hero_hand": hand_row.get("hero_hand") or "",
        "num_players": players,
        "players_at_table": players,
        "game_format": "cash" if str(detail.get("format", "")).lower() == "cash" else "mtt",
    })
    # The Analyze list row commonly stores hero's physical stack, whereas each
    # graded game-point records the solver avatar depth actually used for the
    # decision. Feed analyze_hand the latter; keep the row value as audit
    # metadata rather than manufacturing downstream sizing/depth mismatches.
    for gp in gps:
        action = gp.get("real_game_action") or {}
        gp_depth = _float(gp.get("depth"))
        available = (gp.get("analysis_solved") or {}).get("available_actions") or []
        if (action.get("position") == hero_pos and gp_depth is not None
                and any(a.get("selected") for a in available)):
            hand["ledger_preflop_depth_bb"] = float(depth or 0)
            if hand["game_format"] == "mtt" and abs((gp_depth % 1) - 0.125) < 1e-6:
                hand["effective_bb"] = gp_depth - 0.125
            else:
                hand["effective_bb"] = gp_depth
            break
    _restore_analyze_allins(hand, detail)
    _truncate_after_hero_fold(hand, detail, hero_pos, keep_preflop)
    _attach_real_stacks_and_effective(hand, detail, hero_pos, players)
    return hand


def _restore_analyze_allins(hand: dict, detail: dict) -> None:
    """Translate GTOW ``RAI`` into analyze_hand's explicit ``AI`` contract.

    ``parsed_hand_from_analyze`` intentionally turns RAI into a numeric raise
    for the deep-link resolver. The analysis engine needs the opposite: an AI
    token/flag so effective-stack and terminal-action logic can recognize it.
    """
    gps = ((detail.get("game_analysis") or {}).get("game_points")) or []
    by_street: dict[str, list[dict]] = defaultdict(list)
    for gp in gps:
        rg = gp.get("real_game") or {}
        street = STREET_FROM_GTOW.get(
            str((rg.get("current_street") or {}).get("type", "")).upper())
        action = gp.get("real_game_action") or {}
        if street and action.get("code"):
            by_street[street].append(action)

    preflop = [p for p in str(hand.get("preflop_actions") or "").split("-") if p]
    for i, action in enumerate(by_street["preflop"]):
        if i < len(preflop) and action.get("code") == "RAI":
            preflop[i] = f"AI{float(action.get('betsize') or 0):g}"
    hand["preflop_actions"] = "-".join(preflop)

    for street_name, street in zip(("flop", "turn", "river"), hand.get("streets") or []):
        real_actions = by_street[street_name]
        for i, action in enumerate(street.get("actions") or []):
            if i < len(real_actions) and real_actions[i].get("code") == "RAI":
                action["action"] = "AI"
                action["allin"] = True
                action["size"] = float(real_actions[i].get("betsize") or action.get("size") or 0)


def starting_stacks(real_game: dict) -> dict[str, float]:
    """Physical bb before blinds and antes, keyed by Analyzer seat."""
    return {
        p["position"]: float(p["stack"])
        for p in real_game.get("players") or []
        if p.get("position") and _float(p.get("stack")) is not None
    }


def _attach_real_stacks_and_effective(hand: dict, detail: dict,
                                      hero_pos: str, players_at_table: int) -> None:
    """Rebuild HH-parser-equivalent effective depth from GTOW real seats.

    ``ledger_hands.preflop_depth_bb`` is commonly hero's depth, not the stack
    that bound the played spot.  GTOW detail retains every physical starting
    stack, so postflop hands use the shortest player who actually reached the
    flop; preflop-only folds use players still live when hero acted.
    """
    gps = ((detail.get("game_analysis") or {}).get("game_points")) or []
    first_real_game = next(
        ((gp.get("real_game") or {}) for gp in gps
         if (gp.get("real_game") or {}).get("players")),
        {},
    )
    stacks = starting_stacks(first_real_game)
    hero_stack = stacks.get(hero_pos)
    if not hero_stack:
        return
    pot_before = _float(first_real_game.get("pot"))
    posted = sum(
        float(p.get("chips_on_table") or 0)
        for p in first_real_game.get("players") or []
    )
    if pot_before is not None and players_at_table > 0:
        ante = (pot_before - posted) / players_at_table
        if 0 <= ante <= 0.5:
            hand["ante_per_player"] = round(ante, 6)
    order = POSITION_ORDERS.get(players_at_table)
    # Analyzer can retain the 8-max labels after removing UTG (eef0b07b).
    # Match folds and effective stacks in physical seats, but put every
    # parsed action and Hero in the same order used by the 7-max solver.
    if players_at_table == 7 and set(stacks) == set(POSITION_ORDERS[8][1:]):
        order = POSITION_ORDERS[8][1:]
        if hero_pos == "UTG+1":
            hand["hero_position"] = "UTG"
        for street in hand.get("streets") or []:
            for action in street.get("actions") or []:
                if action["position"] == "UTG+1":
                    action["position"] = "UTG"
    if order and all(pos in stacks for pos in order):
        hand["player_stacks"] = [stacks[pos] for pos in order]
    hand["hero_starting_stack"] = hero_stack

    folded: set[str] = set()
    live_at_hero: set[str] | None = None
    hero_folded_preflop = False
    for gp in gps:
        rg = gp.get("real_game") or {}
        street = STREET_FROM_GTOW.get(
            str((rg.get("current_street") or {}).get("type", "")).upper())
        action = gp.get("real_game_action") or {}
        pos, code = action.get("position"), action.get("code")
        if street != "preflop":
            break
        if pos == hero_pos and live_at_hero is None:
            live_at_hero = set(stacks) - folded - {hero_pos}
        if code == "F" and pos:
            folded.add(pos)
            if pos == hero_pos:
                hero_folded_preflop = True

    opponents = (
        (live_at_hero or (set(stacks) - folded - {hero_pos}))
        if hero_folded_preflop
        else (set(stacks) - folded - {hero_pos})
    )
    opponent_stacks = [stacks[p] for p in opponents if stacks.get(p, 0) > 0]
    # Exact HU has one unambiguous binding opponent. In multiway/all-in side-pot
    # hands the shortest stack is often NOT the decision being graded (e.g. a
    # 9bb caller plus a 50bb shover); retain hero depth and let analyze_hand's
    # per-node resolver select the relevant cover/jam depth.
    # This also covers a preflop all-in runout whose detail has no postflop
    # action game-points: final folds can still leave one exact opponent.
    if not hero_folded_preflop and len(opponent_stacks) == 1:
        hand["effective_bb"] = min(hero_stack, min(opponent_stacks))


def _truncate_after_hero_fold(hand: dict, detail: dict, hero_pos: str, keep_preflop: bool) -> None:
    """Stop replay once hero folds; later table action is not hero analysis input."""
    gps = ((detail.get("game_analysis") or {}).get("game_points")) or []
    fold_street = None
    preflop_before_fold: list[str] = []
    for gp in gps:
        real_game = gp.get("real_game") or {}
        street = STREET_FROM_GTOW.get(
            str((real_game.get("current_street") or {}).get("type", "")).upper())
        action = gp.get("real_game_action") or {}
        if street == "preflop" and action.get("code"):
            code = action["code"]
            if code == "RAI":
                code = f"AI{float(action.get('betsize') or 0):g}"
            preflop_before_fold.append(code)
        if action.get("position") == hero_pos and action.get("code") == "F":
            fold_street = street
            break
    if fold_street is None:
        return
    if fold_street == "preflop":
        if not keep_preflop:
            hand["preflop_actions"] = "-".join(preflop_before_fold)
        hand["streets"] = []
        return
    fold_idx = STREETS.index(fold_street) - 1
    streets = list(hand.get("streets") or [])
    if fold_idx >= len(streets):
        return
    actions = streets[fold_idx].get("actions") or []
    for i, action in enumerate(actions):
        if action.get("position") == hero_pos and action.get("action") == "F":
            streets[fold_idx] = {**streets[fold_idx], "actions": actions[:i + 1]}
            break
    hand["streets"] = streets[:fold_idx + 1]
