"""Resolve reliable effective stacks and per-decision solver depths."""

from src.gtow.api import nearest_cash_depth, nearest_depth
from src.hands.input import _get_position_order
from src.hands.position_constants import POSITION_ORDER


class EffectiveStackUnknownError(ValueError):
    """Raised when a post-flop hand has no trustworthy solver depth."""


def _positive(value):
    try:
        amount = float(value)
        return amount if amount > 0 else 0.
    except (TypeError, ValueError):
        return 0.


def _preflop_allin_effective_bb(hand: dict, hero_position: str, position_order: list[str]) -> float | None:
    """Cap a reopened preflop decision by the smaller of Hero and the jammer."""
    parts = (hand.get("preflop_actions") or "").split("-")
    if hero_position not in position_order:
        return None
    seat = position_order.index(hero_position)
    if seat >= len(parts) or parts[seat] in ("", "F"):
        return None
    hero = _positive(hand.get("hero_starting_stack") or hand.get("effective_bb"))
    sizes = [_positive(code[2:] or hero) for code in parts[seat + 1:] if code.startswith("AI")]
    jam = min(filter(None, sizes), default=None)
    return min(hero, jam) if hero and jam else jam


def _preflop_commitments(hand, positions, hero_stack):
    from src.gtow.action_resolver import _replay_preflop_actors

    committed = dict.fromkeys(positions, 0.)
    if len(positions) >= 2:
        committed[positions[-2]], committed[positions[-1]] = .5, 1.
    tokens = [t for t in (hand.get("preflop_actions") or "").split("-") if t]
    current_bet = 1.
    for actor, code in zip(_replay_preflop_actors(tokens, positions), tokens):
        if code == "C":
            committed[actor] = current_bet
        elif code.startswith(("AI", "R", "B")):
            raw_size = code[2:] if code.startswith("AI") else code[1:]
            size = _positive(raw_size or hand.get("effective_bb") or hero_stack)
            if size:
                committed[actor] = size
                current_bet = max(current_bet, size)
    return committed


def _postflop_allin_effective_bb(
    hand: dict,
    hero_position: str,
    position_order: list[str] | None = None,
) -> float | None:
    """H3828: a river shove bounds depth by cumulative investment across streets."""
    hero_stack = _positive(hand.get("hero_starting_stack") or hand.get("effective_bb"))
    if position_order is None:
        players = int(hand.get("players_at_table") or hand.get("num_players") or 0)
        position_order = _get_position_order(players) if players else POSITION_ORDER
    committed = _preflop_commitments(hand, position_order, hero_stack)
    bounds = []
    for street in hand.get("streets") or []:
        actions = street.get("actions") or []
        contested = any(a.get("position") == hero_position for a in actions)
        investments = {}
        shoves = []
        for action in actions:
            pos = action.get("position")
            size = _positive(action.get("size"))
            code = str(action.get("action") or "").upper()
            if contested and action.get("allin") and code.startswith(("R", "B", "AI", "ALL")):
                shoves.append((pos, size, set(investments)))
            elif pos and size and (code == "C" or code.startswith("CALL")):
                # H3838: a call for less is terminal even when OCR lost the all-in tag.
                # H3660: calls are incremental, so a prior bet invalidates this proxy.
                for _, wager, prior in shoves:
                    if wager and pos not in prior and (action.get("allin") or size < wager - .05):
                        bounds.append(committed.get(pos, 0.) + size)
                        break
            if pos and size:
                investments[pos] = max(investments.get(pos, 0.), size)

        for pos, size in investments.items():
            committed[pos] = committed.get(pos, 0.) + size
        if shoves:
            if hero_stack:
                bounds.append(hero_stack)
            bounds.extend(committed[pos] for pos, _, _ in shoves if pos in investments)
    return round(min(bounds), 1) if bounds else None


def _resolve_missing_effective_bb(hand: dict) -> float:
    """Require stack evidence on postflop hands before estimating a tree."""
    existing = _positive(hand.get("effective_bb"))
    if existing:
        return existing
    recovered = _postflop_allin_effective_bb(hand, hand.get("hero_position", ""))
    if recovered is not None:
        hand["effective_bb_source"] = "terminal_allin_recovery"
        return recovered
    if hand.get("streets") and not _positive(hand.get("hero_starting_stack")):
        raise EffectiveStackUnknownError(
            "post-flop effective stack is missing and cannot be reconstructed "
            "from a contested terminal all-in"
        )

    # H3427: keep the legacy approximation when only the hero stack is known.
    parts = (hand.get("preflop_actions") or "").split("-")
    raises = [_positive(p.lstrip("RAI")) for p in parts if p.startswith(("R", "AI"))]
    hand["effective_bb_source"] = (
        "postflop_preflop_raise_fallback" if hand.get("streets") else "preflop_raise_fallback"
    )
    return max(max(raises, default=0) * 10, 20)


def _build_hero_spot_depths(hand: dict, *, is_icm: bool, is_cash: bool,
                            num_players: int | None = None) -> dict | None:
    """Return chip-EV depths for each decision and the first open and facing spots."""
    if is_icm:
        return None
    n = num_players or hand.get("players_at_table") or hand.get("num_players")
    if not n:
        return None
    pos_order = _get_position_order(n)
    hero_pos = hand.get("hero_position")
    if hero_pos not in pos_order:
        return None
    hero_start = hand.get("hero_starting_stack") or hand.get("effective_bb")
    stacks = {}
    ps = hand.get("player_stacks")
    if ps and len(ps) == len(pos_order):
        stacks = {pos_order[i]: ps[i]
                  for i in range(len(pos_order)) if ps[i]}
    from src.solver.node_depth import resolve_preflop_nodes
    nodes = resolve_preflop_nodes(
        preflop_actions=hand.get("preflop_actions", ""),
        hero_position=hero_pos, position_order=pos_order,
        hero_start=hero_start, stacks=stacks, is_icm=is_icm,
        default_effective=hand.get("effective_bb"),
    )
    if not nodes:
        return None

    nearest = nearest_cash_depth if is_cash else nearest_depth
    out: dict = {"nodes": []}
    for nd in nodes:
        entry = {
            "node": nd["node"],
            "depth": f"{nearest(nd['eff']):.3f}",
            "bucket": nd["depth_bucket"], "eff": nd["eff"],
            "caveat": nd.get("caveat"),
        }
        out["nodes"].append(entry)
        if nd["node"] == "open" and "open" not in out:
            out["open"] = entry
        elif nd["node"].startswith("facing") and "facing" not in out:
            out["facing"] = entry
    return out


def resolve_icm_stacks(hand, hero_idx, players):
    """Match reported stacks before hero acts, or use a supported symmetric depth."""
    from src.solver.icm_modes import find_gametype, find_icm_params, find_stacks

    stage = dict(
        players_at_table=players, pko=hand.get("pko", False),
        tournament_size=hand.get("tournament_size", 1000),
        players_remaining=hand.get("players_remaining"),
        players_remaining_percent=hand.get("players_remaining_percent"),
        phase=hand.get("phase"),
    )
    line = hand.get("preflop_actions", "")
    if hand.get("player_stacks"):
        return find_icm_params(
            **stage, hero_index=hero_idx, player_stacks=hand["player_stacks"],
            preflop_actions="-".join(line.split("-")[:hero_idx]),
            average_stack_bb=hand.get("average_stack_bb"),
        )

    gametype = find_gametype(**stage)
    eff = hand["effective_bb"]
    notes = [f"ICM 模式: {gametype}"]
    average = None
    if gametype == "MTTGeneral":
        depth = f"{eff + 0.125:.3f}"
        stacks = "-".join([depth] * players)
        notes.append(f"對稱籌碼: {eff:.0f}bb")
    else:
        # A symmetric 17bb stack, for example, may only exist at 20bb.
        depth, stacks, metadata = find_stacks(
            gametype, [float(eff)] * players, preflop_actions=line, return_metadata=True,
        )
        solver_eff = float(stacks.split("-")[0]) - 0.125
        notes.extend([f"用戶籌碼: {eff:.0f}bb (對稱)", f"Solver 籌碼: {solver_eff:.0f}bb (對稱)"])
        average = metadata.get("avg_stack")
        if average is not None:
            notes.append(f"Solver metadata 均碼: {float(average):g}bb")
        if abs(eff - solver_eff) > 1:
            notes.append(f"差異: {abs(eff - solver_eff):.0f}bb")
    return {
        "gametype": gametype, "depth": depth, "stacks": stacks,
        "approximation_note": "\n".join(notes), "solver_average_bb": average,
    }
