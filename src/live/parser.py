"""Replay shorthand and provider tokens into a single validated action sequence."""

from __future__ import annotations

import copy
import os
import re
import time
from typing import Literal

from src.live.shorthand import (
    _bb_number,
    _bb_number_with_unit,
    _canon_hand_token,
    _card_specs_from_street_token,
    _clean_word,
    _events_to_preflop_actions,
    _extract_literal_hints,
    _extract_live_icm_metadata,
    _extract_live_metadata,
    _fmt_bb,
    _hand_lines,
    _is_narrative_hand,
    _live_preflop_events,
    _norm_pos,
    _street_literal,
    _street_tokens,
    extract_chip_ev_stacks,
    parse_simple_preflop_block,
    repair_card_literals_from_block,
    split_batch,
)
from openai import OpenAI
from src.hands.position_constants import POSITION_ORDERS
from pydantic import BaseModel, Field, field_validator

from src.provider_errors import LLMAPIUnavailableError, is_llm_api_error

LiveActionKind = Literal[
    "fold", "call", "limp", "check", "bet", "raise", "all_in",
    "check_around",
]


class LiveLexAction(BaseModel):
    """One lexical action copied from the raw note, before actor replay."""

    actor: str | None = None
    action: LiveActionKind
    size_bb: float | None = None
    pot_fraction: float | None = None
    source: str | None = None


class LiveLexStreet(BaseModel):
    board_text: str
    actions: list[LiveLexAction] = Field(default_factory=list)


class LiveSeatStack(BaseModel):
    position: Literal["UTG", "UTG+1", "UTG+2", "LJ", "HJ", "CO", "BTN", "SB", "BB"]
    stack_bb: float = Field(ge=0, allow_inf_nan=False)

    @field_validator("stack_bb")
    @classmethod
    def _require_positive(cls, value):
        if value <= 0:
            raise ValueError("stack_bb must be positive")
        return value


class LiveTokenizedHand(BaseModel):
    """Provider's narrow contract: lexical facts, never a completed hand."""

    effective_bb: float | None = None
    hero_position: str | None = None
    hero_hand: str | None = None
    players_at_table: int | None = Field(default=None, ge=2, le=9)
    tournament_type: Literal["icm"] | None = None
    phase: Literal["FT", "FT2", "FT3"] | None = None
    # Local validators still reject zero after provider schema validation.
    players_remaining_percent: float | None = Field(default=None, ge=0, le=100, allow_inf_nan=False)
    average_stack_bb: float | None = Field(default=None, ge=0, allow_inf_nan=False)
    player_stacks: list[LiveSeatStack] = Field(default_factory=list)
    preflop_actions: list[LiveLexAction] = Field(default_factory=list)
    streets: list[LiveLexStreet] = Field(default_factory=list)

    @field_validator("players_remaining_percent", "average_stack_bb")
    @classmethod
    def _require_positive(cls, value):
        if value is not None and value <= 0:
            raise ValueError("percentage and average stack must be positive")
        return value


LIVE_TOKEN_PROMPT = """You are a lexical tokenizer for live poker shorthand.

Do NOT construct a poker hand and do NOT infer an omitted actor. Copy only
facts explicitly present in the source into the response schema.

Rules:
- actor is HERO or an explicit seat (UTG, UTG+1, UTG+2, LJ, HJ, CO, BTN,
  SB, BB) only when the source attaches that actor to this action.
  Otherwise actor=null. Preserve action order exactly.
- Normalize +1/u1/u+1 to UTG+1, +2/u2/u+2 to UTG+2, and bu to BTN.
- Normalize fold/f, call/c, check/x, bet/b, raise/r/open/3b/3bet,
  all-in/jam/shove. A preflop open-limp or blind completion is action=limp,
  not call.
- "x around" or "check around" is exactly ONE check_around token. A poker
  state machine expands it. A solitary "x" is check, never check_around.
- size_bb is only an explicit absolute BB amount. pot_fraction is only an
  explicit pot fraction such as 1/4, 33%, half-pot. Never invent or convert.
- A stack header ("Eff 30bb", "CO 15.5bb") is metadata, never a raise.
  Bare pair/hand literals such as 33, 55, A8s are cards, never bet sizes.
  A bare number is a size only when attached to b/r/bet/raise/to/all-in.
- source copies the shortest exact source fragment supporting this action.
- board_text copies the leading board/card text on each street line.
- Extract effective stack, hero position and hero hand only when present.
  Leave missing fields null; never assume 100bb or invent cards/suits.
- Extract tournament_type=icm from tournament-stage notes. Copy the EXACT
  players_remaining_percent (remaining players / original entries * 100),
  including decimals. NEVER round it into PCT buckets or bubble early/mid/late.
  All bubble notes, including near/stone/soft bubble, use the owner's
  convention of 15.2%, unless an explicit percentage is given.
  phase is only FT/FT2/FT3 for final one/two/three tables; these take priority
  over percentages. Otherwise leave phase null. Unknown percentage stays null.
- average_stack_bb is the tournament average, NOT hero/effective stack.
  player_stacks contains ONLY explicitly stated seats and their original
  stack_bb (including hero), never fill unknown seats with avg/effective BB.
  Extract players_at_table only when stated; never infer remaining players
  or tournament size from "near bubble".
- Ignore pot annotations, results, and "wins".
- One input contains one hand. Never merge a second hand into the first.
"""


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
    return [
        order[(idx + step) % len(order)]
        for step in range(1, len(order) + 1)
        if order[(idx + step) % len(order)] in seats
    ]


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
            assumptions.append(f"preflop:{actor}:open_size_assumed_2bb")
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
    for seat in list(pending):
        if seat not in involved:
            implicit_fold(seat)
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
        "pending_actors": [seat for seat in pending if seat in involved and seat in active],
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


def _street_specs_match(left: list[tuple[str, str | None]],
                        right: list[tuple[str, str | None]]) -> bool:
    """Whether two raw/tokenized street literals describe the same cards."""
    if len(left) != len(right):
        return False
    return all(
        l_rank == r_rank
        and (l_suit is None or r_suit is None or l_suit == r_suit)
        for (l_rank, l_suit), (r_rank, r_suit) in zip(left, right)
    )


def _drop_uniquely_embedded_street(
        block: str, streets: list[dict]) -> tuple[list[dict], list[str]]:
    """Discard a tokenizer-only street only when raw alignment is unique.

    A missing separator can produce ``... foldJh6h3s ...`` inside one raw
    street line. A model may tokenize the embedded card run as another flop,
    while the deterministic raw literal extractor correctly sees only the
    line-leading board. Select the sole ordered subset that matches every raw
    street literal; ambiguity still refuses rather than guessing.
    """
    _hero_hint, raw_hints = _extract_literal_hints(block)
    if not raw_hints or len(streets) <= len(raw_hints):
        return streets, []

    import itertools

    token_hints = [
        _card_specs_from_street_token(street.get("board_text") or "")
        for street in streets
    ]
    matches: list[tuple[int, ...]] = []
    for indexes in itertools.combinations(range(len(streets)), len(raw_hints)):
        if all(_street_specs_match(token_hints[index], raw_hints[offset])
               for offset, index in enumerate(indexes)):
            matches.append(indexes)
    if len(matches) != 1:
        return streets, []

    keep = set(matches[0])
    dropped = [
        streets[index].get("board_text") or "?"
        for index in range(len(streets)) if index not in keep
    ]
    return (
        [street for index, street in enumerate(streets) if index in keep],
        [f"移除黏入的額外街牌：{', '.join(dropped)}"],
    )


def replay_live_action_tokens(block: str, tokenized: dict, *,
                              allow_missing_hand: bool = False) -> dict:
    """Build a complete hand from lexical tokens using poker rules only."""

    raw_blocks = split_batch(block)
    if len(raw_blocks) != 1:
        raise LiveReplayError(
            f"expected one hand block, found {len(raw_blocks)}")
    data = copy.deepcopy(tokenized)
    fallback = parse_simple_preflop_block(block)
    raw_metadata = _extract_live_metadata(block)
    data.update({k: v for k, v in raw_metadata.items() if v is not None})
    if fallback:
        for key in ("effective_bb", "hero_position", "hero_hand"):
            data[key] = fallback[key]
    if not raw_metadata.get("hero_hand") and allow_missing_hand:
        # A range question has no hero cards. Never let tokenizer output turn
        # it into a single-hand strategy query.
        data["hero_hand"] = None
    for token in data.get("preflop_actions") or []:
        _normalize_pot_fraction_token(token)
    for street in data.get("streets") or []:
        for token in street.get("actions") or []:
            _normalize_pot_fraction_token(token)
    header = raw_blocks[0].splitlines()[0]
    narrative = _is_narrative_hand(header)
    raw_header = header.split()
    raw_events = _live_preflop_events(
        raw_header, _norm_pos(str(data.get("hero_position") or "")) or "",
        str(data.get("effective_bb") or ""))
    raw_index = 0
    for token in data.get("preflop_actions") or []:
        actor = (_live_actor(token.get("actor"), data.get("hero_position"))
                 or _actor_from_source(token.get("source"), data.get("hero_position")))
        if (not actor or raw_index >= len(raw_events)
                or actor != raw_events[raw_index][0]):
            continue
        raw_code = raw_events[raw_index][1]
        if (token.get("action") in {"bet", "raise"}
                and re.fullmatch(r"R\d+(?:\.\d+)?", raw_code)):
            source = token.get("source") or ""
            has_literal_size = bool(re.search(
                r"(?:\br\d+(?:\.\d+)?(?:bb)?\b|\d+(?:\.\d+)?\s*bb\b|"
                r"(?:to|到)\s*\d+(?:\.\d+)?)", source, re.I))
            if raw_code == "R2" and not has_literal_size:
                actor = raw_events[raw_index][0]
                has_literal_size = bool(re.search(
                    rf"\b{re.escape(actor)}\s*(?:open|raise|r)\s*"
                    r"(?:(?:to|到)\s*)?2(?:\.0+)?(?:bb)?\b",
                    header, re.I))
            # The raw shorthand scanner uses R2 as its default for a bare
            # open. Do not turn that fallback into an allegedly explicit size.
            if raw_code != "R2" or has_literal_size:
                token["size_bb"] = float(raw_code[1:])
            elif not any(previous.startswith(("R", "AI"))
                         for _actor, previous in raw_events[:raw_index]):
                token["size_bb"] = None
        elif (token.get("action") == "all_in"
              and re.fullmatch(r"AI\d+(?:\.\d+)?", raw_code)):
            token["size_bb"] = float(raw_code[2:])
        raw_index += 1
    # A model can fill a customary open size even though the note only says
    # "CO open". Keep that size only when the original text itself contains
    # the numeric action, either in the copied source or beside the actor.
    for token in (data.get("preflop_actions") or []
                  if narrative else []):
        if token.get("action") not in {"bet", "raise"}:
            if token.get("action") == "all_in":
                break
            continue
        value = token.get("size_bb")
        if value is not None:
            size = re.escape(_fmt_bb(value)) + r"(?:\.0+)?"
            source = token.get("source") or ""
            source_proves_size = bool(
                source and source in header and re.search(
                    rf"(?:\br\s*{size}\b|{size}\s*bb\b|"
                    rf"(?:to|到)\s*{size}\b)", source, re.I))
            actor = (_live_actor(token.get("actor"), data.get("hero_position"))
                     or _actor_from_source(source, data.get("hero_position")))
            actor_proves_size = bool(actor and re.search(
                rf"\b{re.escape(actor)}\s*(?:open|raise|r)\s*"
                rf"(?:(?:to|到)\s*)?{size}(?:bb)?\b", header, re.I))
            if not source_proves_size and not actor_proves_size:
                token["size_bb"] = None
        break
    data["streets"], token_repairs = _drop_uniquely_embedded_street(
        block, data.get("streets") or [])
    for token in data.get("preflop_actions") or []:
        source_tokens = re.split(r"\s+", token.get("source") or "")
        # Structured-output models occasionally copy a bare pocket pair after
        # "raise" into size_bb. The raw literal gate knows it is hero's hand;
        # only bb-suffixed/to-attached numbers are legal size evidence.
        if (token.get("size_bb") is not None and data.get("hero_hand")
                and any(_canon_hand_token(word) == data["hero_hand"]
                        for word in source_tokens)
                and not any(_bb_number_with_unit(word) is not None
                            for word in source_tokens)
                and not any(re.fullmatch(r"r\d+(?:\.\d+)?(?:bb)?",
                                         _clean_word(word))
                            for word in source_tokens)
                and "to" not in [_clean_word(word) for word in source_tokens]):
            token["size_bb"] = None

    missing = [
        key for key in (("effective_bb", "hero_position") if allow_missing_hand
                    else ("effective_bb", "hero_position", "hero_hand"))
        if data.get(key) in (None, "")
    ]
    if missing:
        raise LiveReplayError("missing required metadata: " + ", ".join(missing))
    hero = _norm_pos(str(data["hero_position"]))
    if not hero:
        raise LiveReplayError(
            f"invalid hero_position: {data.get('hero_position')}")
    effective_bb = float(data["effective_bb"])
    if effective_bb <= 0:
        raise LiveReplayError("effective_bb must be positive")
    players = int(data.get("players_at_table") or 8)
    order = POSITION_ORDERS[players]
    if hero not in order:
        raise LiveReplayError(f"hero_position not valid for {players}-max: {hero}")

    preflop, state = _replay_preflop(
        data.get("preflop_actions") or [], hero, effective_bb, order,
        reaches_postflop=bool(data.get("streets")),
        note_unstated_folds=narrative)
    streets, street_trace, street_flags = _replay_streets(
        data.get("streets") or [], hero, effective_bb, order, state)
    hand = {
        "gametype": "MTTGeneral", "players_at_table": players,
        "effective_bb": effective_bb, "hero_position": hero,
        "hero_hand": data.get("hero_hand"), "preflop_actions": preflop,
        "streets": streets,
        "_parse_trace": state["trace"] + street_trace,
        "_parse_flags": state["flags"] + street_flags,
    }
    if state["assumptions"]:
        hand["_solver_assumptions"] = state["assumptions"]
    if state["pending_actors"]:
        hand["_pending_actors"] = state["pending_actors"]
    if token_repairs:
        hand["_repairs"] = token_repairs
    return hand


def _lex_action(code: str, *, actor: str | None = None,
                postflop_aggression: bool = False) -> dict:
    token = {"actor": actor, "source": actor}
    simple = {"F": "fold", "C": "call", "X": "check", "XA": "check_around"}
    if code in simple:
        return dict(token, action=simple[code])
    if code.startswith("AI"):
        action, size = "all_in", code[2:]
    else:
        action = "raise" if postflop_aggression else "bet"
        size = code[1:]
    return dict(token, action=action, size_bb=float(size) if size else None)


def _lex_standard_street_actions(tokens: list[str]) -> list[dict] | None:
    """Tokenize the canonical x/b/c/f shorthand without an LLM."""
    actions: list[dict] = []
    aggression = False
    i = 0
    while i < len(tokens):
        word = _clean_word(tokens[i])
        if word in {"x", "check"}:
            around = (i + 1 < len(tokens)
                      and _clean_word(tokens[i + 1]) == "around")
            actions.append(_lex_action("XA" if around else "X"))
            i += 2 if around else 1
            continue
        if word in {"c", "call", "f", "fold"}:
            actions.append(_lex_action("C" if word in {"c", "call"} else "F"))
            i += 1
            continue
        if word in {"all", "ai", "jam", "shove"}:
            i += 1
            if word == "all" and i < len(tokens) and _clean_word(tokens[i]) == "in":
                i += 1
            size = _bb_number(tokens[i]) if i < len(tokens) else None
            if size is not None:
                i += 1
            actions.append(_lex_action("AI" + (size or "")))
            aggression = True
            continue
        match = re.fullmatch(r"(?:b|bet|r|raise)(\d+(?:\.\d+)?)(?:bb)?", word)
        if match or word in {"b", "bet", "r", "raise"}:
            size = match.group(1) if match else None
            i += 1
            if size is None and i < len(tokens):
                size = _bb_number(tokens[i])
                if size is not None:
                    i += 1
            actions.append(_lex_action("R" + (size or ""),
                                       postflop_aggression=aggression))
            aggression = True
            continue
        return None
    return actions


def _tokenize_standard_live_block(block: str) -> dict | None:
    """Deterministic fast path for the documented live shorthand format."""
    lines = _hand_lines(block)
    metadata = _extract_live_metadata(block)
    hero = metadata.get("hero_position")
    if not lines or not hero or not metadata.get("hero_hand"):
        return None
    header = re.split(r"\s+", lines[0])
    events = _live_preflop_events(
        header, hero, str(metadata.get("effective_bb") or ""))
    if not events or not any(actor == hero for actor, _code in events):
        return None
    streets = []
    for line in lines[1:]:
        tokens = _street_tokens(line)
        _, literal_count = _street_literal(tokens)
        actions = (_lex_standard_street_actions(tokens[literal_count:])
                   if literal_count else None)
        if actions is None:
            return None
        streets.append({"board_text": " ".join(tokens[:literal_count]),
                        "actions": actions})
    return {
        **metadata,
        "preflop_actions": [
            _lex_action(code, actor=actor, postflop_aggression=True)
            for actor, code in events
        ],
        "streets": streets,
    }


def _replay_and_lock_live_tokens(block: str, tokenized: dict, *,
                                 allow_missing_hand: bool = False) -> dict:

    metadata = LiveTokenizedHand.model_validate(tokenized)
    hand = replay_live_action_tokens(
        block, tokenized, allow_missing_hand=allow_missing_hand)
    for key in ("tournament_type", "phase", "players_remaining_percent", "average_stack_bb"):
        value = getattr(metadata, key)
        if value is not None:
            hand[key] = value
    if metadata.player_stacks:
        order = POSITION_ORDERS[hand["players_at_table"]]
        stacks = [None] * len(order)
        for seat in metadata.player_stacks:
            if seat.position not in order or stacks[order.index(seat.position)] is not None:
                raise LiveReplayError(f"invalid/duplicate stack seat: {seat.position}")
            stacks[order.index(seat.position)] = seat.stack_bb
        hand["player_stacks"] = stacks
    hand.update(_extract_live_icm_metadata(block, hand))
    hand.update(extract_chip_ev_stacks(block, hand))
    gated, notes = repair_card_literals_from_block(block, hand)
    if gated is None:
        return {"_refused": notes or ["牌面字面值衝突"]}
    repairs = list(hand.get("_repairs") or []) + notes
    if repairs:
        gated["_repairs"] = repairs
    return gated


def parse_block(block: str, client=None, model: str | None = None,
                *,
                allow_missing_hand: bool = False) -> dict | None:
    """Tokenize one live hand, deterministically replay it, then lock cards.

    The model is deliberately not allowed to assign omitted actors or construct
    ``preflop_actions``. Structural contradictions return ``_refused`` rather
    than being silently repaired into a different hand.
    """
    raw_blocks = split_batch(block)
    if len(raw_blocks) != 1:
        return {"_refused": [
            f"輸入包含 {len(raw_blocks)} 手，必須先分手再解析"]}
    if len(_hand_lines(block)) == 1:
        from src.hands.parsing import parse_structured_icm_range_query

        hand = parse_structured_icm_range_query(block)
        resolution = "raw_structured_icm"
        if not hand:
            hand = parse_simple_preflop_block(block)
            resolution = "raw_deterministic"
        if hand:
            hand["_parse_trace"] = [{"street": "preflop", "resolution": resolution}]
            hand["_parse_flags"] = []
            return hand

    standard = (None if _is_narrative_hand(block.splitlines()[0])
                else _tokenize_standard_live_block(block))
    def replay_standard():
        if standard:
            try:
                return _replay_and_lock_live_tokens(
                    block, standard, allow_missing_hand=allow_missing_hand)
            except LiveReplayError:
                return None
        return None

    if client is None and (hand := replay_standard()) is not None:
        return hand
    client = client or OpenAI(api_key=os.environ["OPENAI_API_KEY"])
    model = model or os.getenv("OPENAI_LIVE_PARSE_MODEL", "gpt-6-luna")
    reasoning_effort = os.getenv("OPENAI_LIVE_PARSE_REASONING_EFFORT", "high")
    for attempt in range(2):
        try:
            resp = client.responses.parse(
                model=model,
                input=[
                    {"role": "system", "content": LIVE_TOKEN_PROMPT},
                    {"role": "user", "content": block},
                ],
                text_format=LiveTokenizedHand,
                reasoning={"effort": reasoning_effort},
                max_output_tokens=6000,
            )
            if resp.output_parsed is None:
                raise ValueError("OpenAI live tokenizer returned no parsed hand")
            tokenized = resp.output_parsed.model_dump(exclude_none=True)
            return _replay_and_lock_live_tokens(
                block, tokenized, allow_missing_hand=allow_missing_hand)
        except LiveReplayError as exc:
            return {"_refused": [str(exc)]}
        except Exception as exc:
            if attempt == 0:
                time.sleep(1.0)
                continue
            if (hand := replay_standard()) is not None:
                return hand
            if is_llm_api_error(exc):
                raise LLMAPIUnavailableError(str(exc)) from exc
            return None
    return None
