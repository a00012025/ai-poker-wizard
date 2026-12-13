"""Choose solver trees, project multiway hands, and grade decisions."""

import copy
import logging

from src.hands.position_constants import POSITION_ORDERS
from src.hands.preflop import collapse_callers
from src.solver.tree_policy import SINGLE_SIZE_GAMETYPE, match_single_stacks

log = logging.getLogger(__name__)


def find_ghost(hand: dict) -> str | None:
    """A seat the preflop string leaves live who never acts postflop, while the
    pot plays out heads-up — the parse mis-seated someone (e.g. the 3bet
    continuation call put on a cold-caller). Returns the ghost position."""
    from src.ledger.spot_taxonomy import _preflop_seat_tokens
    npl = hand.get("players_at_table") or 8
    order = POSITION_ORDERS.get(npl)
    streets = hand.get("streets") or []
    tokens = [t for t in (hand.get("preflop_actions") or "").split("-") if t]
    if not order or not streets or len(tokens) < npl:
        return None
    actors = {a.get("position") for st in streets for a in (st.get("actions") or [])}
    if len(actors) != 2:
        return None
    last: dict[str, str] = {}
    for p, c in _preflop_seat_tokens(tokens, npl):
        if c:
            last[p] = c
    live_final = {p for p, c in last.items() if c != "F"}
    ghosts = live_final - actors
    return next(iter(sorted(ghosts)), None)


def hero_folded_postflop(hand: dict) -> bool:
    """Whether the recorded hand intentionally ends at Hero's postflop fold.

    Live notes are Hero-decision centric. Once Hero folds, opponents' remaining
    calls/folds are irrelevant to grading and are commonly omitted.
    """
    hero = hand.get("hero_position")
    hero_actions = [
        action.get("action") or ""
        for street in hand.get("streets") or []
        for action in street.get("actions") or []
        if action.get("position") == hero
    ]
    return bool(hero_actions and hero_actions[-1] == "F")


# ── grading (reuse the HH deviation engine; grader=own_pipeline) ─────────────
def _annotate_real_pot_fractions(hand: dict) -> None:
    """Attach real multiway pot fractions before actors are projected away."""
    from src.hands.betting import _compute_preflop_pot

    players = int(hand.get("players_at_table") or 8)
    real_preflop = (
        hand.get("preflop_actions_for_pot")
        or hand.get("preflop_actions")
        or "")
    ante = 0.0 if str(hand.get("gametype") or "").startswith("Cash") else 0.125
    pot = _compute_preflop_pot(
        real_preflop, float(hand.get("effective_bb") or 0),
        num_players=players, ante_per_player=ante)

    for street in hand.get("streets") or []:
        outstanding = 0.0
        invested: dict[str, float] = {}
        for action in street.get("actions") or []:
            code = str(action.get("action") or "")
            pos = action.get("position") or ""
            previous = invested.get(pos, 0.0)
            if code in ("", "X", "F"):
                continue
            if code == "C":
                paid = max(0.0, outstanding - previous)
                pot += paid
                invested[pos] = outstanding
                continue
            try:
                target = float(
                    action.get("size")
                    or (code[2:] if code.startswith("AI") else code[1:]))
            except (TypeError, ValueError):
                continue
            call_needed = max(0.0, outstanding - previous)
            if action.get("pot_fraction") is None:
                if outstanding > 0:
                    raise_increment = max(0.0, target - outstanding)
                    denominator = pot + call_needed
                    if denominator > 0:
                        action["pot_fraction"] = raise_increment / denominator
                elif pot > 0:
                    action["pot_fraction"] = target / pot
            pot += max(0.0, target - previous)
            invested[pos] = target
            outstanding = max(outstanding, target)


def _multiway_hero_fold_aggressor(streets: list[dict], hero: str) -> str | None:
    """A hero fold identifies a villain only after a visible same-street bet."""
    for street in streets:
        aggressor: str | None = None
        for action in street.get("actions") or []:
            position = action.get("position")
            code = action.get("action")
            if code == "AI" or str(code or "").startswith("R"):
                aggressor = position
            if position == hero and code == "F":
                if aggressor and aggressor != hero:
                    return aggressor
                break
    return None


def project_multiway_postflop(
        hand: dict) -> tuple[dict | None, dict | None, str | None]:
    """Select one heads-up tree while retaining the real players' pot contributions."""
    streets = hand.get("streets") or []
    if not streets:
        return None, None, None

    from src.gtow.api import nearest_depth
    from src.hands.multiway import (
        MULTIWAY_REAL_STRUCTURE_MARKER,
        _reaches_flop,
        _simplify_multiway,
    )
    from src.ledger.spot_categorizer import compute_pot_type_from_preflop

    preflop = hand.get("preflop_actions") or ""
    if len(_reaches_flop(preflop)) <= 2:
        return None, None, None
    if hand.get("_single_stack_note"):
        # The multiway projection chooses a new symmetric stack depth.
        return None, None, "multiway_unresolved"
    if compute_pot_type_from_preflop(
            preflop, int(hand.get("players_at_table") or 8)) in ("limp", "iso"):
        return None, None, "multiway_unresolved"

    hero = hand.get("hero_position")
    try:
        simplified, solver_depth, note, active = _simplify_multiway(
            hand, hero, SINGLE_SIZE_GAMETYPE if hand.get("solution_size") == "single"
            else hand.get("gametype") or "MTTGeneral",
            nearest_depth(float(hand.get("effective_bb") or 0)),
        )
    except Exception:
        log.warning("live multiway projection failed", exc_info=True)
        return None, None, "multiway_unresolved"
    structure_preserved = MULTIWAY_REAL_STRUCTURE_MARKER in (note or "")

    if not active or hero not in active or len(active) != 2:
        villain = _multiway_hero_fold_aggressor(streets, hero)
        fallback = (
            collapse_callers(preflop, POSITION_ORDERS[8], hero, villain=villain)
            if villain else None
        )
        if not fallback or _reaches_flop(fallback) != {hero, villain}:
            return None, None, "multiway_unresolved"
        simplified = fallback
        solver_depth = nearest_depth(float(hand.get("effective_bb") or 0))
        active = {hero, villain}
        note = (
            f"⚠ 多人底池：{hero} 面對 {villain} 的下注棄牌，"
            f"以 {villain} vs {hero} HU 節點近似；"
            "其他仍存活玩家只保留已投入籌碼，不視為精確三人解"
        )
        structure_preserved = True

    projected = copy.deepcopy(hand)
    projected["preflop_actions_for_pot"] = (
        hand.get("preflop_actions_for_pot") or preflop)
    projected["preflop_actions"] = simplified
    # MTT depths are encoded as bb + .125. check_hand accepts real bb and
    # applies nearest_depth itself, so decode before handing the projection in.
    projected["effective_bb"] = (
        float(solver_depth) - 0.125
        if abs(float(solver_depth) % 1 - 0.125) < 1e-9
        else float(solver_depth)
    )
    _annotate_real_pot_fractions(projected)
    for street in projected["streets"]:
        street["actions"] = [
            action for action in (street.get("actions") or [])
            if action.get("position") in active
        ]

    order = POSITION_ORDERS.get(
        int(hand.get("players_at_table") or 8), POSITION_ORDERS[8])
    positions = sorted(active, key=lambda pos: order.index(pos))
    meta = {
        "positions": positions,
        "label": " vs ".join(positions),
        "solver_depth_bb": projected["effective_bb"],
        "note": note,
        "fidelity": (
            "structure_preserved" if structure_preserved
            else "structure_recast"),
    }
    return projected, meta, None


def training_hand_for_postflop(hand: dict) -> dict:
    """Use the graded heads-up line for both taxonomy and practice links."""
    projected = hand.get("_multiway_projected_hand")
    if isinstance(projected, dict):
        return projected
    if not hand.get("_multiway_projection"):
        return hand
    projected, _meta, reason = project_multiway_postflop(hand)
    if projected is None:
        raise ValueError(
            f"persisted multiway projection cannot be reconstructed: {reason}"
        )
    return projected


def _resolve_live_icm_params(hand: dict) -> dict | None:
    """Resolve an explicit live ICM header to one built-in preflop config."""
    if hand.get("tournament_type") != "icm":
        return None
    from src.solver.icm_modes import find_icm_params

    players = int(hand.get("players_at_table") or 8)
    stacks = hand.get("player_stacks")
    if not stacks:
        stacks = [float(hand.get("effective_bb") or 20)] * players
    hero_idx = POSITION_ORDERS[players].index(hand["hero_position"])
    return find_icm_params(
        hero_index=hero_idx if hand.get("player_stacks") else None,
        player_stacks=stacks,
        pko=hand.get("pko", False),
        tournament_size=hand.get("tournament_size", 1000),
        players_remaining=hand.get("players_remaining"),
        players_remaining_percent=hand.get("players_remaining_percent"),
        phase=hand.get("phase"),
        players_at_table=players,
        # Match the decision node, not the recorded hero fold/result.
        preflop_actions="-".join(hand.get("preflop_actions", "").split("-")[:hero_idx]),
        average_stack_bb=hand.get("average_stack_bb"),
    )


def grade_hand(hand: dict) -> dict[tuple[str, int], dict]:
    """Run check_hand and index graded nodes by (street, per-street idx)."""
    from src.hands.hh_deviation_check import check_hand
    h = copy.deepcopy(hand)
    h.setdefault("num_players", h.get("players_at_table", 8))
    icm_params = _resolve_live_icm_params(h)
    single_tree = match_single_stacks(h)
    if single_tree:
        hand["_single_stack_note"] = h["_single_stack_note"] = single_tree.note
    if icm_params:
        hand["_icm_params"] = copy.deepcopy(icm_params)
    else:
        hand.pop("_icm_params", None)

    # Ungraded placeholders keep later decision indices aligned with taxonomy.
    def _check(candidate: dict) -> list[dict]:
        if single_tree:
            return check_hand(candidate, single_tree=single_tree, emit_ungraded=True)
        if icm_params:
            return check_hand(
                candidate, icm_params=icm_params, emit_ungraded=True)
        return check_hand(candidate, emit_ungraded=True)

    projected, projection_meta, projection_failure = project_multiway_postflop(h)
    if projected is not None:
        # A heads-up projection changes the actual preflop action line.
        devs = [d for d in _check(dict(h, streets=[])) if d.get("street") == "preflop"]
        devs.extend(d for d in _check(projected) if d.get("street") != "preflop")
        hand["_multiway_projection"] = projection_meta
        hand["_multiway_projected_hand"] = projected
        hand.pop("_multiway_unresolved", None)
    else:
        _annotate_real_pot_fractions(h)
        devs = _check(h)
        if projection_failure:
            hand["_multiway_unresolved"] = True
            hand.pop("_multiway_projection", None)
            devs = [
                d if d.get("street") == "preflop" else
                {"street": d.get("street", "flop"), "ungraded": True,
                 "reason": "multiway_unresolved"}
                for d in devs
            ]
    out: dict[tuple[str, int], dict] = {}
    counters: dict[str, int] = {}
    for d in devs:
        s = d["street"]
        out[(s, counters.get(s, 0))] = d
        counters[s] = counters.get(s, 0) + 1
    return out


def grade_hand_with_escalation(hand: dict) -> tuple[dict, dict]:
    """Retry missing nodes at up to two deeper trees. Keep one history per node."""
    from src.solver.tree_policy import higher_mtt_depths, nearest_mtt_depth

    base = grade_hand(hand)
    retryable = {"offrange", "no_solution"}
    pending = {k for k, d in base.items() if d.get("ungraded") and d.get("reason") in retryable
               and (hand.get("tournament_type") != "icm" or k[0] != "preflop")}
    if not pending or hand.get("_single_stack_note"):
        return base, {}

    history = {}
    depth = nearest_mtt_depth(float(hand.get("effective_bb") or 0))
    for up in higher_mtt_depths(depth)[:2]:
        if not pending:
            break
        try:
            results = grade_hand({**hand, "effective_bb": float(up)})
        except Exception:
            log.warning("live depth escalation failed at %sbb", up, exc_info=True)
            results = None
        for key in pending.copy():
            retry = (results or {}).get(key)
            if retry is not None and not retry.get("ungraded"):
                base[key] = retry
                status = "solved"
            else:
                status = "failed" if results is None else (retry or {}).get("reason", "missing")
            history.setdefault(key, []).append({"depth_bb": float(up), "status": status})
            if status not in retryable:
                pending.remove(key)
    return base, history
