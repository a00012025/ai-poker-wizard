"""Replay ordered betting tokens into attributable preflop and postflop decisions."""

import re

from .shorthand import _assumed_open_flag, _clean_word, _events_to_preflop_actions, _fmt_bb, _norm_pos


class LiveReplayError(ValueError):
    """The lexical stream cannot form one legal, attributable poker hand."""


def _live_actor(actor: str | None, hero_position: str) -> str | None:
    if not actor:
        return None
    if _clean_word(actor) == "hero":
        return hero_position
    return _norm_pos(actor)


def _actor_from_source(source: str | None, hero_position: str) -> str | None:
    """Recover an explicit lexical actor the model forgot to normalize."""
    toks = re.split(r"\s+", source or "")
    if any(_clean_word(tok) == "hero" for tok in toks):
        return hero_position
    for tok in toks:
        pos = _norm_pos(tok)
        if pos:
            return pos
    return None


def _clockwise(order: list[str], actor: str, seats: set[str]) -> list[str]:
    idx = order.index(actor)
    return [p for p in order[idx + 1:] + order[:idx + 1] if p in seats]


def _pot_fraction_from_source(source: str | None) -> float | None:
    """Parse an explicit pot-relative size from an action's copied source.

    The source span is authoritative because structured-output models can put
    ``1/4`` into ``size_bb=0.25`` or ``50%`` into ``pot_fraction=50``.  This
    helper only recognizes explicit fraction/percent syntax; it never infers a
    size from a bare number.
    """
    text = (source or "").lower().replace("％", "%")
    fraction = re.search(r"(?<!\d)(\d+(?:\.\d+)?)\s*/\s*(\d+(?:\.\d+)?)", text)
    if fraction:
        numerator = float(fraction.group(1))
        denominator = float(fraction.group(2))
        if denominator > 0:
            return numerator / denominator
    percent = re.search(r"(?<![\d.])(\d+(?:\.\d+)?)\s*%", text)
    if percent:
        return float(percent.group(1)) / 100.0
    if re.search(r"\b(?:half[\s-]*pot|halfpot)\b", text):
        return 0.5
    if re.search(r"\b(?:quarter[\s-]*pot|quarterpot)\b", text):
        return 0.25
    return None


def _normalize_pot_fraction_token(token: dict) -> None:
    """Canonicalize a lexical token's pot fraction in-place."""
    from_source = _pot_fraction_from_source(token.get("source"))
    if from_source is not None:
        # An explicit raw ``1/4``/``50%`` is pot-relative even if the model
        # copied its numeric value into the absolute-BB field.
        token["pot_fraction"] = from_source
        token["size_bb"] = None
        return
    value = token.get("pot_fraction")
    if value is None:
        return
    value = float(value)
    # Tolerate the common structured-output representation 25/50/75 for a
    # percent while keeping canonical fractions in the 0..1 interval.
    if 1 < value <= 100:
        value /= 100.0
    token["pot_fraction"] = value


def _token_action_code(
        token: dict, effective_bb: float, *, preflop: bool,
        first_aggression: bool, pot: float | None = None) -> tuple[str, float | None]:
    """Return parser action code and the action's target street contribution."""
    action = token.get("action")
    explicit = token.get("size_bb")
    fraction = token.get("pot_fraction")
    size = float(explicit) if explicit is not None else None
    if size is None and fraction is not None and pot is not None and action == "bet":
        size = round(float(pot) * float(fraction), 3)
    if action == "fold":
        return "F", None
    if action in {"call", "limp"}:
        return "C", None
    if action == "check":
        return "X", None
    if action == "all_in":
        size = size if size is not None else effective_bb
        return "AI" + _fmt_bb(size), size
    if action in {"bet", "raise"}:
        # Bare live "open/raise" means the project's standard 2bb open only
        # for the first preflop aggression. Never invent a 3bet/postflop size.
        if size is None and preflop and first_aggression:
            size = 2.0
        return "R" + (_fmt_bb(size) if size is not None else ""), size
    raise LiveReplayError(f"unsupported action token: {action}")


def _replay_preflop(
        tokens: list[dict], hero: str, effective_bb: float,
        order: list[str], reaches_postflop: bool = False,
        note_unstated_folds: bool = False) -> tuple[str, dict]:
    active = set(order)
    involved: set[str] = set()
    all_in: set[str] = set()
    pending = list(order)
    events: list[tuple[str, str]] = []
    flags: list[str] = []
    assumptions: list[str] = []
    trace: list[dict] = []
    contributions = {seat: 0.0 for seat in order}
    contributions["SB"] = 0.5
    contributions["BB"] = 1.0
    current_bet = 1.0
    aggression_count = 0
    pot_known = True

    def implicit_fold(seat: str) -> None:
        events.append((seat, "F"))
        active.discard(seat)
        involved.discard(seat)
        if note_unstated_folds and aggression_count:
            assumptions.append(f"preflop:{seat}:fold_assumed")
        trace.append({"street": "preflop", "actor": seat, "action": "F",
                      "resolution": "implicit_fold"})

    for index, token in enumerate(tokens):
        action = token.get("action")
        if action == "check_around":
            raise LiveReplayError("check_around is not valid preflop")
        explicit = (_live_actor(token.get("actor"), hero)
                    or _actor_from_source(token.get("source"), hero))
        if token.get("actor") and not explicit:
            raise LiveReplayError(
                f"preflop token {index}: unknown actor {token.get('actor')}")
        if explicit:
            if explicit not in pending:
                expected = pending[0] if pending else "none"
                raise LiveReplayError(
                    f"preflop token {index}: {explicit} acted out of turn; "
                    f"expected {expected}")
            while pending and pending[0] != explicit:
                seat = pending[0]
                if seat in involved:
                    raise LiveReplayError(
                        f"preflop token {index}: missing action from {seat} "
                        f"before explicit {explicit}")
                pending.pop(0)
                implicit_fold(seat)
            actor = pending.pop(0)
            resolution = "explicit"
        else:
            # After aggression, unlabeled f/c belongs to the next previously
            # involved responder; untouched seats in between are implicit
            # folds. This prevents the classic continuation-call seat shift.
            while pending and pending[0] not in involved:
                implicit_fold(pending.pop(0))
            if not pending:
                raise LiveReplayError(
                    f"preflop token {index}: no deterministic actor")
            actor = pending.pop(0)
            resolution = "betting_order"

        if actor not in active and action != "fold":
            raise LiveReplayError(
                f"preflop token {index}: {actor} already folded")
        if (action in {"bet", "raise"} and aggression_count == 0
                and token.get("size_bb") is None
                and token.get("pot_fraction") is None):
            assumptions.append(_assumed_open_flag(actor))
        code, target = _token_action_code(
            token, effective_bb, preflop=True,
            first_aggression=aggression_count == 0)
        events.append((actor, code))
        trace.append({
            "street": "preflop", "token_index": index,
            "source": token.get("source"), "actor": actor, "action": code,
            "resolution": resolution,
        })

        if action == "fold":
            active.discard(actor)
            involved.discard(actor)
        elif action == "check":
            if actor != "BB" or current_bet > contributions[actor]:
                raise LiveReplayError(
                    f"preflop token {index}: illegal check by {actor}")
            involved.add(actor)
        elif action in {"call", "limp"}:
            if action == "limp" and current_bet > 1:
                raise LiveReplayError(
                    f"preflop token {index}: limp facing a raise")
            contributions[actor] = current_bet
            involved.add(actor)
        else:
            involved.add(actor)
            if action == "all_in":
                all_in.add(actor)
            aggression_count += 1
            if target is None:
                flags.append(f"preflop:{actor}:size_missing")
                pot_known = False
            else:
                if target <= current_bet and action != "all_in":
                    raise LiveReplayError(
                        f"preflop token {index}: raise size {target:g} "
                        f"is not above {current_bet:g}")
                contributions[actor] = target
                current_bet = max(current_bet, target)
            responders = active - {actor} - all_in
            pending = _clockwise(order, actor, responders)

    # Untouched seats after the last recorded decision are implicit folds.
    for seat in pending:
        if seat not in involved:
            implicit_fold(seat)
    pending = [seat for seat in pending if seat in involved]
    # In a heads-up pot, a recorded flop proves the sole responder to the
    # final raise called. Live shorthand commonly omits this forced action.
    if (reaches_postflop and len(active - all_in) == 2 and len(pending) == 1
            and pending[0] in involved):
        actor = pending.pop(0)
        events.append((actor, "C"))
        contributions[actor] = current_bet
        trace.append({"street": "preflop", "actor": actor, "action": "C",
                      "resolution": "forced_call_to_reach_flop"})
    line = _events_to_preflop_actions(events, players=len(order))
    if not line:
        raise LiveReplayError("could not assemble preflop actions")
    return line, {
        "active": active, "all_in": all_in, "trace": trace, "flags": flags,
        "assumptions": assumptions,
        "pending_actors": pending,
        "pot": sum(contributions.values()) if pot_known else None,
        "invested": contributions,
    }


def _replay_streets(
        streets: list[dict], hero: str, effective_bb: float, order: list[str],
        state: dict) -> tuple[list[dict], list[dict], list[str]]:
    post_order = order[-2:] + order[:-2]
    active = set(state["active"])
    all_in = set(state["all_in"])
    invested = dict(state["invested"])
    pot = state["pot"]
    trace: list[dict] = []
    flags: list[str] = []
    out: list[dict] = []

    for street_index, street in enumerate(streets):
        eligible = active - all_in
        pending = [seat for seat in post_order if seat in eligible]
        street_contrib = {seat: 0.0 for seat in order}
        current_bet = 0.0
        current_bet_unknown = False
        actions: list[dict] = []

        def emit(actor: str, token: dict, token_index: int,
                 resolution: str) -> None:
            nonlocal pending, current_bet, current_bet_unknown, pot
            if not pending or actor != pending[0]:
                expected = pending[0] if pending else "none"
                raise LiveReplayError(
                    f"street {street_index + 1} token {token_index}: "
                    f"{actor} acted out of turn; expected {expected}")
            token = dict(token)
            action = token.get("action")
            if action == "all_in" and token.get("size_bb") is None:
                # Postflop action sizes are street contributions. A sizeless
                # shove is the player's remaining effective stack, not the
                # original full-stack amount.
                token["size_bb"] = max(
                    0.0, effective_bb - invested.get(actor, 0.0))
            code, target = _token_action_code(
                token, effective_bb, preflop=False,
                first_aggression=current_bet == 0, pot=pot)
            if action == "check" and (
                    current_bet_unknown or current_bet > street_contrib[actor]):
                raise LiveReplayError(
                    f"street {street_index + 1}: {actor} checked facing a bet")
            if (action in {"call", "limp"} and not current_bet_unknown
                    and current_bet <= street_contrib[actor]):
                raise LiveReplayError(
                    f"street {street_index + 1}: orphan call by {actor}")
            if action in {"bet", "raise", "all_in"}:
                if target is None:
                    # An explicit pot fraction is complete solver-line sizing
                    # even when an earlier unknown BB amount prevents us from
                    # reconstructing its absolute size.
                    if token.get("pot_fraction") is None:
                        flags.append(
                            f"street{street_index + 1}:{actor}:size_missing")
                    pot = None
                    current_bet_unknown = True
                else:
                    if current_bet and target <= current_bet:
                        raise LiveReplayError(
                            f"street {street_index + 1}: raise size "
                            f"{target:g} is not above {current_bet:g}")
                    delta = max(0.0, target - street_contrib[actor])
                    if pot is not None:
                        pot += delta
                    invested[actor] = invested.get(actor, 0.0) + delta
                    street_contrib[actor] = target
                    current_bet = max(current_bet, target)
                    current_bet_unknown = False
            elif action in {"call", "limp"}:
                if current_bet_unknown:
                    pot = None
                else:
                    delta = max(0.0, current_bet - street_contrib[actor])
                    if pot is not None:
                        pot += delta
                    invested[actor] = invested.get(actor, 0.0) + delta
                    street_contrib[actor] = current_bet

            row = {"position": actor, "action": code}
            if target is not None:
                row["size"] = target
            if token.get("pot_fraction") is not None:
                row["pot_fraction"] = float(token["pot_fraction"])
            actions.append(row)
            pending.pop(0)
            trace.append({
                "street": ("flop", "turn", "river")[street_index],
                "token_index": token_index, "source": token.get("source"),
                "actor": actor, "action": code,
                "pot_fraction": token.get("pot_fraction"),
                "resolution": resolution,
            })
            if action == "fold":
                active.discard(actor)
            elif action == "all_in":
                all_in.add(actor)
            if action in {"bet", "raise", "all_in"}:
                responders = (active - all_in) - {actor}
                pending = _clockwise(post_order, actor, responders)

        for token_index, token in enumerate(street.get("actions") or []):
            if token.get("action") == "check_around":
                if current_bet or current_bet_unknown:
                    raise LiveReplayError(
                        f"street {street_index + 1}: check_around facing a bet")
                for actor in list(pending):
                    emit(actor, {"action": "check",
                                 "source": token.get("source")},
                         token_index, "check_around")
                continue
            explicit = (_live_actor(token.get("actor"), hero)
                        or _actor_from_source(token.get("source"), hero))
            if token.get("actor") and not explicit:
                raise LiveReplayError(
                    f"street {street_index + 1} token {token_index}: "
                    f"unknown actor {token.get('actor')}")
            actor = explicit or (pending[0] if pending else None)
            if actor is None:
                raise LiveReplayError(
                    f"street {street_index + 1} token {token_index}: "
                    "no deterministic actor")
            emit(actor, token, token_index,
                 "explicit" if explicit else "betting_order")

        # A later street proves the current street was complete. Do not invent
        # omitted checks/calls to bridge an incomplete action line.
        if street_index + 1 < len(streets) and pending:
            raise LiveReplayError(
                f"street {street_index + 1} incomplete; waiting for "
                f"{', '.join(pending)}")
        row = {
            "street": ("flop", "turn", "river")[street_index],
            "actions": actions,
        }
        if street_index == 0:
            row["board"] = street.get("board_text") or ""
        else:
            row["card"] = street.get("board_text") or ""
        out.append(row)
    return out, trace, flags
