"""GTO Wizard Study links for solved hands and individual decision nodes."""
from __future__ import annotations

import json
import logging
from urllib.parse import quote, urlencode

from src.solver.tree_policy import SINGLE_SIZE_GAMETYPE

_log = logging.getLogger(__name__)

_BASE_URL = "https://app.gtowizard.com/solutions"

# Static UI params, copied verbatim from the verified reference URL. Order
# is preserved for deterministic output (aids testing); the SPA does not
# depend on order.
_STATIC_UI: tuple[tuple[str, str], ...] = (
    ("gmfft_sort_key", "0"),
    ("gmfft_sort_order", "desc"),
    ("solution_type", "gwiz"),
    ("gmfs_solution_tab", "ai_sols"),
    ("soltab", "strategy"),
)

_RANK_ORDER = "23456789TJQKA"
# Secondary key for same-rank flop cards (paired flops). Verified by hand:
# a KhKd5c link (Kh before Kd) opens to the correct GTOW node. Distinct-rank
# flops never hit this path.
_SUIT_ORDER = "shdc"

# streets[] index count to include for a decision on each postflop street.
_STREET_BOARD_DEPTH = {"flop": 1, "turn": 2, "river": 3}
_STREET_ORDER = ("preflop", "flop", "turn", "river")
_STREET_BOARD_CHARS = {"flop": 6, "turn": 8, "river": 10}


def _split_cards(s: str) -> list[str]:
    """'8h7d2h' -> ['8h','7d','2h']. Empty -> []."""
    s = (s or "").strip()
    if not s:
        return []
    if len(s) % 2 != 0:
        raise ValueError(f"card string length must be even, got {s!r}")
    return [s[i:i + 2] for i in range(0, len(s), 2)]


def _canonical_flop(flop: str) -> str:
    """Reorder a 3-card flop to GTOW canonical order: rank-descending.

    '7d8h2h' -> '8h7d2h'. Same-rank cards (paired flop) fall back to a
    fixed suit order so output stays deterministic.
    """
    cards = _split_cards(flop)
    cards.sort(key=lambda c: (-_RANK_ORDER.index(c[0]), _SUIT_ORDER.index(c[1])))
    return "".join(cards)


def canonical_board_through_street(hand_data: dict, street: str) -> str:
    """Board cards dealt through `street`, GTOW-canonical.

    Flop reordered rank-descending; turn/river appended in dealt order.
    Preflop -> "". A turn decision yields flop+turn even if a river card
    was later dealt (hero hadn't seen it at the decision).
    """
    if street == "preflop":
        return ""
    depth = _STREET_BOARD_DEPTH.get(street)
    if depth is None:
        raise ValueError(f"unknown street {street!r}")
    streets = hand_data.get("streets") or []
    if not streets:
        return ""
    parts: list[str] = []
    flop_raw = streets[0].get("board") or ""
    parts.append(_canonical_flop(flop_raw))
    for i in range(1, depth):
        if i < len(streets):
            parts.append((streets[i].get("card") or ""))
    return "".join(parts)


def _canonical_board_str(board_raw: str, street: str) -> str:
    """Canonical board (flop rank-descending) truncated to `street`'s depth."""
    if street == "preflop" or not board_raw:
        return ""
    n = _STREET_BOARD_CHARS.get(street)
    b = board_raw[:n] if n else board_raw
    return _canonical_flop(b[:6]) + b[6:] if len(b) >= 6 else b


def _tree_params(depth, gametype, stacks):
    gametype = gametype or "MTTGeneral"
    if gametype.startswith("MTTGeneral_ICM") and not stacks:
        raise ValueError("ICM solution URL requires the solver stack distribution")
    depth = float(depth)
    depth_str = f"{depth:g}"
    if gametype == "MTTGeneral" and not depth_str.endswith(".125"):
        depth_str = f"{int(depth)}.125"
    params = [("gametype", gametype), ("depth", depth_str)]
    if stacks:
        params.append(("stacks", str(stacks)))
    return [*params, *_STATIC_UI]


def _root_solution_url(depth: float, gametype: str, stacks: str = "") -> str:
    params = _tree_params(depth, gametype, stacks)
    params.append(("history_spot", "0"))
    return f"{_BASE_URL}?{urlencode(params, quote_via=quote)}"


def build_solution_url(resolved: dict, board: str) -> str:
    """Build a non-root Study URL for a resolved line and canonical board."""
    preflop = resolved.get("preflop_actions")
    if not preflop:
        raise ValueError("resolved result has no preflop_actions")
    params = _tree_params(resolved["depth"], resolved.get("gametype"), resolved.get("stacks"))
    params.append(("preflop_actions", preflop))
    params.append(("history_spot", str(resolved.get("history_spot", 0))))
    params.append(("gmff_favorite", "false"))
    if board:
        params.append(("board", board))
    for key in ("flop_actions", "turn_actions", "river_actions"):
        if resolved.get(key):
            params.append((key, resolved[key]))

    return f"{_BASE_URL}?{urlencode(params, quote_via=quote)}"


def _deeplink_hand(context: dict) -> dict:
    """Hand dict prepared for the resolver (un-padded preflop + physical seats).

    analyze_hand_full normalizes the preflop to the 8-max MTT tree in ctx hand
    but leaves players_at_table at the physical count. The resolver pads to the
    tree itself, so hand it the un-padded line + physical table size instead,
    or it pads a SECOND time and misplaces every actor (H3490).
    """
    hand = context.get("hand") or {}
    raw_preflop = context.get("deeplink_raw_preflop")
    if raw_preflop is not None:
        hand = {**hand, "preflop_actions": raw_preflop,
                "players_at_table": context.get("deeplink_raw_players")}
    return hand


def _url_from_spot(hand: dict, street: str, params: dict, *, single: bool) -> str | None:
    """Reuse the exact solver line for Study without re-snapping its actions (H3639)."""
    if single and (params.get("gametype") != SINGLE_SIZE_GAMETYPE or not params.get("stacks")):
        return None
    if params.get("depth") is None:
        return None
    try:
        if street == "preflop" and params.get("preflop_actions") == "":
            return _root_solution_url(params["depth"], params.get("gametype"), params.get("stacks", ""))
        if not params.get("preflop_actions"):
            return None
        history = sum(
            1 for stage in _STREET_ORDER
            for action in (params.get(f"{stage}_actions") or "").split("-") if action
        )
        board = canonical_board_through_street(hand, street)
        return build_solution_url({**params, "history_spot": history}, board)
    except Exception as e:  # noqa: BLE001 — fall back to the resolver path
        _log.debug("spot-params URL build failed at %s: %s", street, e)
        return None


def _solved_decisions(context):
    counts = {}
    spots = context.get("hero_spots") or []
    for spot, solution in zip(spots, context.get("solutions") or []):
        street = spot.get("street", "")
        index = counts.get(street, 0)
        solved = solution and "action_solutions" in solution
        # Preflop uses the solved decision index, later streets the raw action index.
        if solved or street != "preflop":
            counts[street] = index + 1
        if solved:
            yield street, index, spot.get("params") or {}


def _node_url(context, street, resolver):
    hand = _deeplink_hand(context)
    decisions = list(_solved_decisions(context))
    if street is None:
        decisions.reverse()
    else:
        decisions = [d for d in decisions if d[0] == street][:1]
    single = context.get("solution_size") == "single"
    for stage, _, params in decisions:
        url = _url_from_spot(hand, stage, params, single=single)
        if url:
            return url
    if single or not decisions:
        return None  # The fallback would incorrectly replay Single on Multi.
    if resolver is None:
        from src.gtow.action_resolver import resolve_actions_for_deviation as resolver
    for stage, index, _ in decisions:
        try:
            resolved = resolver(hand, stage, index)
            return build_solution_url(resolved, canonical_board_through_street(hand, stage))
        except Exception as exc:
            _log.debug("Study link unavailable at %s[%d]: %s", stage, index, exc)
    return None


def build_last_node_url(context: dict, *, _resolver=None) -> str | None:
    """Prefer exact solver params, then retry the latest buildable node."""
    return _node_url(context, None, _resolver)


def build_node_url_for_street(context: dict, street: str, *, _resolver=None) -> str | None:
    """Link follow-ups to the first decision on the quoted street (H3515)."""
    return _node_url(context, street, _resolver)


def _review_flags(decision: dict) -> list:
    flags = decision.get("approx_flags") or []
    if isinstance(flags, str):
        try:
            flags = json.loads(flags)
        except ValueError:
            return []
    return flags if isinstance(flags, list) else []


def has_assumed_open(decision: dict) -> bool:
    return any(flag.endswith(":open_size_assumed_2bb") for flag in _review_flags(decision))


def is_approximate_review(decision: dict) -> bool:
    return has_assumed_open(decision) or any(
        flag in ("sizing_snap", "depth_escalation_large_gap", "single_stack_approximation")
        for flag in _review_flags(decision))


def review_candidates(hand: dict, decisions: list[dict]) -> list[dict]:
    """Keep solved approximations reviewable independently of EV eligibility."""
    def eligible(d):
        if d.get("street") not in _STREET_ORDER:
            return False
        flags = _review_flags(d)
        if "parse_uncertain" in flags or any(f.startswith("unsolved:") for f in flags):
            return False
        if not d.get("excluded") or "no_ev" in flags:
            return True
        if "single_stack_approximation" in flags and hand.get("solution_size") != "single":
            return False
        return (is_approximate_review(d) and d.get("ev_loss_bb") is not None
                and bool(d.get("solver_params")))

    return sorted((d for d in decisions or [] if eligible(d)),
                  key=lambda d: (_STREET_ORDER.index(d["street"]), int(d.get("decision_idx") or 0)),
                  reverse=True)


def saved_review_url(hand: dict, decision: dict) -> str | None:
    """Reopen a recorded node offline, including when paging archived reports."""
    params = decision.get("solver_params")
    if not hand.get("hero_hand") or not isinstance(params, dict):
        return None
    street = decision["street"]
    single = hand.get("solution_size") == "single"
    if street != "preflop":
        if len(hand.get("streets") or []) < _STREET_BOARD_DEPTH[street]:
            return None
        if (params.get("gametype") or "").startswith("MTTGeneral_ICM"):
            return None
    return _url_from_spot(hand, street, params, single=single)


def build_last_hero_hand_url(hand: dict, decisions: list[dict], *,
                             _resolver=None) -> str | None:
    """Build the latest Study URL among hero-hand-bearing ledger decisions.

    A no-EV action can still have a valid decision node: the solver knows the
    situation but cannot price the action Hero took.  Include that node for
    review while keeping it excluded from EV statistics. A graded Single
    approximation likewise has an exact Study node. Candidates are tried
    latest-first; an off-tree final node falls back to an earlier node.
    """
    if not hand or not hand.get("hero_hand"):
        return None
    resolver = _resolver
    if resolver is None:
        from src.gtow.action_resolver import resolve_actions_for_deviation
        resolver = resolve_actions_for_deviation

    # Postflop nodes of a multiway hand were graded against a heads-up
    # projection (the live grader collapses 3+ ways to one HU tree because
    # GTOW's postflop tree is heads-up). Resolving the button URL from the raw
    # multiway line reaches no solvable node, so the link lands nowhere. Reuse
    # the SAME projection the grader solved for postflop; preflop keeps the
    # exact multiway node (which is graded as-is).
    postflop_hand = hand
    try:
        from src.live.grading import project_multiway_postflop
        projected, _meta, _reason = project_multiway_postflop(hand)
        if projected is not None:
            postflop_hand = projected
    except Exception as exc:  # noqa: BLE001 — fall back to the raw hand
        _log.debug("live review-URL multiway projection failed: %s", exc)

    for decision in review_candidates(hand, decisions):
        street = decision["street"]
        action_index = int(decision.get("decision_idx") or 0)
        node_hand = hand if street == "preflop" else postflop_hand
        url = saved_review_url(node_hand, decision)
        if url:
            return url
        # Re-resolving an excluded approximation can silently change the tree.
        if hand.get("solution_size") == "single" or is_approximate_review(decision):
            continue
        try:
            resolved = resolver(node_hand, street, action_index)
            if not resolved.get("preflop_actions"):
                if street != "preflop":
                    continue
                return _root_solution_url(
                    resolved["depth"], resolved.get("gametype") or "MTTGeneral",
                    resolved.get("stacks") or "")
            board = canonical_board_through_street(node_hand, street)
            return build_solution_url(resolved, board)
        except Exception as exc:  # noqa: BLE001 — convenience link, keep falling back
            _log.debug("live hero-hand URL build failed at %s[%d]: %s",
                       street, action_index, exc)
    return None
