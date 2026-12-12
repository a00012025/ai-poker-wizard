"""Resolve reliable effective stacks and per-decision solver depths."""

from src.gtow.api import nearest_cash_depth, nearest_depth
from src.hands.input import _get_position_order
from src.hands.position_constants import POSITION_ORDER


class EffectiveStackUnknownError(ValueError):
    """Raised when a post-flop hand has no trustworthy solver depth."""


def _preflop_allin_effective_bb(hand: dict, hero_position: str, position_order: list[str]) -> float | None:
    """Infer effective stack from a preflop all-in that reopens action to hero.

    OCR/parser output can preserve the all-in size (e.g. ``AI19.9``) while
    leaving ``effective_bb`` at the hero's full stack.  For the facing-all-in
    decision the solver depth should be the all-in stack, capped by hero's
    stack when available.
    """
    parts = (hand.get("preflop_actions") or "").split("-")
    if not parts or hero_position not in position_order:
        return None
    hero_idx = position_order.index(hero_position)
    if hero_idx >= len(parts) or parts[hero_idx] in ("", "F"):
        return None
    hero_stack = hand.get("hero_starting_stack") or hand.get("effective_bb")
    best: float | None = None
    for code in parts[hero_idx + 1:]:
        if not code.startswith("AI"):
            continue
        raw_size = code[2:]
        try:
            allin_size = float(raw_size) if raw_size else float(hero_stack or 0)
        except (TypeError, ValueError):
            continue
        if allin_size <= 0:
            continue
        eff = min(float(hero_stack), allin_size) if hero_stack else allin_size
        best = eff if best is None else min(best, eff)
    return best


def _postflop_allin_effective_bb(
    hand: dict,
    hero_position: str,
    position_order: list[str] | None = None,
) -> float | None:
    """Infer effective stack from a POST-flop all-in that hero contests.

    The pre-flop cap (:func:`_preflop_allin_effective_bb`) only inspects the
    pre-flop line, so a shove that lands on the flop/turn/river never pulls the
    depth down — the raw ``effective_bb`` (often the ``max_raise * 10`` fallback)
    reaches the solver unchanged.  That solved H3660 at 80bb although hero was
    ~35bb and all-in: in the deep tree the villain's 42.8 flop shove is a normal
    raise, so the solver offered hero a re-jam vs flat-call and the coach read
    hero's forced call as "you should have gone all-in".

    When hero jams, calls a jam, or faces a jam on a street where hero is a live
    participant, the hand's effective depth is bounded by hero's own stack
    (effective ≤ hero_start by definition) and by the shover's *cumulative*
    investment.  Post-flop action sizes are street-local: a 6.4bb river shove
    after investing 2bb pre-flop, 1.3bb on the flop, and 2bb on the turn is an
    11.7bb stack, not a 6.4bb stack (H3828).  Returns that bound, or ``None``
    when no such all-in is present.  Scoped to all-in spots, so non-all-in
    hands are untouched.
    """
    hero_stack = hand.get("hero_starting_stack") or hand.get("effective_bb")
    try:
        hero_stack = float(hero_stack) if hero_stack else None
    except (TypeError, ValueError):
        hero_stack = None
    def _is_aggression(code: str | None) -> bool:
        # A raise/bet "to" amount is a commitment total (a valid stack proxy);
        # a Call's size is only the amount called on that street, so it must NOT
        # bound the effective stack (H3660: hero's 20.9 flop call-for-less is not
        # a 20.9bb stack).
        if not code:
            return False
        c = code.upper()
        return c[0] in ("R", "B") or c.startswith("AI") or c.startswith("ALL")

    positions = position_order
    if positions is None:
        players = int(hand.get("players_at_table") or hand.get("num_players") or 0)
        positions = _get_position_order(players) if players else POSITION_ORDER

    # Replay pre-flop commitments by actor so a later street-local shove can be
    # converted back to the shover's starting-stack investment.
    committed: dict[str, float] = {p: 0.0 for p in positions}
    if len(positions) >= 2:
        committed[positions[-2]] = 0.5
        committed[positions[-1]] = 1.0
    tokens = [t for t in (hand.get("preflop_actions") or "").split("-") if t]
    if tokens:
        from src.gtow.action_resolver import _replay_preflop_actors
        actors = _replay_preflop_actors(tokens, positions)
        current_bet = 1.0
        for actor, code in zip(actors, tokens):
            if code == "C":
                committed[actor] = current_bet
                continue
            raw_size = None
            if code.startswith("AI"):
                raw_size = code[2:]
            elif code.startswith(("R", "B")):
                raw_size = code[1:]
            if raw_size is None:
                continue
            try:
                size = float(raw_size) if raw_size else float(
                    hand.get("effective_bb") or hero_stack or 0)
            except (TypeError, ValueError):
                continue
            if size > 0:
                committed[actor] = size
                current_bet = max(current_bet, size)

    best: float | None = None
    for st in hand.get("streets") or []:
        actions = st.get("actions") or []
        street_investments: dict[str, float] = {}
        for a in actions:
            try:
                size = float(a.get("size")) if a.get("size") is not None else None
            except (TypeError, ValueError):
                size = None
            if size and size > 0:
                pos = a.get("position")
                if pos:
                    street_investments[pos] = max(street_investments.get(pos, 0.0), size)

        # A shove only bounds hero's effective stack on a street hero actually
        # contests — an all-in between others that hero folded to does not.
        hero_contests = any(a.get("position") == hero_position for a in actions)
        allin_aggressions = [
            (idx, a)
            for idx, a in enumerate(actions)
            if a.get("allin") and _is_aggression(a.get("action"))
        ]
        if hero_contests and allin_aggressions:
            # Hero's own stack and each all-in aggressor's total contribution
            # independently upper-bound the effective stack.
            candidates = [hero_stack] if hero_stack else []
            for _, a in allin_aggressions:
                pos = a.get("position")
                size = street_investments.get(pos, 0.0)
                if size > 0:
                    candidates.append(committed.get(pos, 0.0) + size)

            # A call for less than a flagged all-in wager is itself terminal:
            # the caller has put in every chip they can, even when OCR kept the
            # action as a plain Call and lost the separate All-In badge.  Its
            # cumulative contribution can therefore be the tighter effective
            # bound.  H3838: hero jams 53.2, BB calls all-in for 52.1 after
            # investing 16.5 earlier, so BB's 68.6bb — not hero's 69.7bb — is
            # the binding stack.  Equal-size calls only bind when explicitly
            # tagged all-in; a covering caller may have chips behind.
            for aggression_idx, aggression in allin_aggressions:
                try:
                    wager = float(aggression.get("size"))
                except (TypeError, ValueError):
                    continue
                if wager <= 0:
                    continue
                for caller in actions[aggression_idx + 1:]:
                    code = str(caller.get("action") or "").upper()
                    if not (code == "C" or code.startswith("CALL")):
                        continue
                    try:
                        call_size = float(caller.get("size"))
                    except (TypeError, ValueError):
                        continue
                    if call_size <= 0:
                        continue
                    if not caller.get("allin") and call_size >= wager - 0.05:
                        continue
                    pos = caller.get("position")
                    if not pos:
                        continue
                    # Calls are incremental amounts.  They equal the caller's
                    # whole street contribution only when that player had not
                    # already put chips in earlier on the street.  H3660's hero
                    # bet 7.9 then called 20.9 more; treating 20.9 as the whole
                    # flop investment fabricated a 21.4bb stack.  H3838's BB
                    # only checked before calling, so 52.1 is complete.
                    prior_sized = False
                    for prev in actions[:aggression_idx]:
                        if prev.get("position") != pos:
                            continue
                        try:
                            prior_sized = float(prev.get("size") or 0) > 0
                        except (TypeError, ValueError):
                            prior_sized = False
                        if prior_sized:
                            break
                    if not prior_sized:
                        candidates.append(committed.get(pos, 0.0) + call_size)
            candidates = [v for v in candidates if v and v > 0]
            if candidates:
                eff = min(candidates)
                best = eff if best is None else min(best, eff)

        for pos, size in street_investments.items():
            committed[pos] = committed.get(pos, 0.0) + size
    return round(best, 1) if best is not None else None


def _resolve_missing_effective_bb(hand: dict) -> float:
    """Resolve a missing effective stack without inventing a post-flop tree.

    A terminal contested all-in is action-complete enough to reconstruct a
    trustworthy stack from cumulative commitments.  Post-flop hands with no
    independent starting-stack evidence then fail closed: the historical
    ``largest preflop raise * 10`` heuristic has no relationship to the actual
    stack and confidently queried the wrong tree for H3838.

    A hand carrying ``hero_starting_stack`` retains the legacy approximation
    as a last compatibility path.  Some shallow real lines are intentionally
    represented in a deeper GTOW tree (H3427); removing that approximation is
    a separate solver-modeling change, not part of this OCR abstain fix.
    """
    existing = hand.get("effective_bb")
    try:
        if existing is not None and float(existing) > 0:
            return float(existing)
    except (TypeError, ValueError):
        pass

    recovered = _postflop_allin_effective_bb(
        hand,
        hand.get("hero_position", ""),
    )
    if recovered is not None:
        hand["effective_bb_source"] = "terminal_allin_recovery"
        return recovered

    hero_start = hand.get("hero_starting_stack")
    try:
        hero_start = float(hero_start) if hero_start is not None else None
    except (TypeError, ValueError):
        hero_start = None
    if hand.get("streets") and not hero_start:
        raise EffectiveStackUnknownError(
            "post-flop effective stack is missing and cannot be reconstructed "
            "from a contested terminal all-in"
        )

    parts = (hand.get("preflop_actions") or "").split("-")
    max_raise = 0.0
    for part in parts:
        if not part.startswith(("R", "AI")):
            continue
        try:
            max_raise = max(max_raise, float(part.lstrip("RAI")))
        except ValueError:
            continue
    hand["effective_bb_source"] = (
        "postflop_preflop_raise_fallback"
        if hand.get("streets") else "preflop_raise_fallback"
    )
    return max(max_raise * 10, 20) if max_raise > 0 else 20


def _build_hero_spot_depths(hand: dict, *, is_icm: bool, is_cash: bool,
                            num_players: int | None = None) -> dict | None:
    """D1 per-hero-decision-node solver depths (chip-EV only).

    Maps a parsed ``hand`` to ``node_depth.resolve_preflop_nodes`` and returns
    ::

        {"nodes": [<entry>, ...],          # every hero preflop decision node
         "open":   <entry>,                # first open node (if any)
         "facing": <entry>}                # first facing node (if any)

    where each ``<entry>`` is ``{"node", "depth", "bucket", "eff", "caveat"}``
    and ``depth`` is the API depth string (``"30.125"`` for MTT, the cash depth
    for cash).  Returns ``None`` when the resolver opts out — ICM hands, an
    unknown hero seat, or hero never voluntarily acts (D1c).
    """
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

    def _depth_str(eff: float, bucket: int) -> str:
        if is_cash:
            return f"{nearest_cash_depth(eff):.3f}"
        return f"{int(nearest_depth(eff) - 0.125)}.125"

    out: dict = {"nodes": []}
    for nd in nodes:
        entry = {
            "node": nd["node"],
            "depth": _depth_str(nd["eff"], nd["depth_bucket"]),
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
