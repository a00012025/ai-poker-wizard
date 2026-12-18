"""Read batch boundaries, literal cards, seat stacks, and unambiguous preflop shorthand."""

from __future__ import annotations

import re

from src.hands.position_constants import POSITION_ORDERS

from .cards import _canon_hand_token, _hand_lines, _hero_literal, _is_noise

_ALL_IN = {"all", "all-in", "allin", "ai", "jam", "shove"}

_POS_TOKENS = {
    "utg", "utg+1", "utg+2", "utg1", "utg2", "lj", "hj", "co", "btn", "bu",
    "sb", "bb", "mp", "ep", "+1", "+2",
}
_EFF = {"eff", "effective", "有效"}
# A tournament-stage qualifier can be the only preamble before a complete
# preflop note.  Keep this deliberately phrase-based: matching a bare word
# such as "near" would turn ordinary postflop annotations into phantom hands.
_STAGE_HEADER_RE = re.compile(
    r"^\s*(?:"
    r"(?:(?:near(?:\s+the)?|stone|soft)\s+bubble)\b"
    r"|ft[23]?\b|final\s+(?:table\b|[2-9]\b)"
    r"|(?:泡泡時間|正泡|軟泡)(?=\s|[:：,，.;；。!?！？-]|$)"
    r")",
    re.IGNORECASE,
)
_COMPACT_ICM_RE = re.compile(r"^\s*icm\d+(?:\.\d+)?\s*%", re.IGNORECASE)
_PCT_STAGE_RE = re.compile(r"^\s*\d+(?:\.\d+)?\s*%\s+(?:avg|average)\b", re.IGNORECASE)
_FINAL_COUNT_RE = re.compile(
    r"\bfinal\s+([2-9])\b|\b(?:ft|final\s+table)\s+([2-9])\s+"
    r"(?:left|remaining)\b",
    re.IGNORECASE,
)


def _is_narrative_hand(line: str) -> bool:
    """Recognize a one-line prose hand or a range question at one spot."""
    prose = re.sub(r"有效(?:籌碼)?", "", line)
    if not (re.search(r"[\u4e00-\u9fff]", prose)
            or re.search(r"\b(?:I|my|facing|after|then|with)\b", prose, re.I)):
        return False
    if not re.search(r"\b\d+(?:\.\d+)?bb\b", line, re.I):
        return False
    if not re.search(r"\b(?:utg|lj|hj|co|btn|sb|bb)\b", line, re.I):
        return False
    return (any(_canon_hand_token(token) for token in re.split(r"\s+", line))
            or bool(re.search(r"\b(?:range|strategy)\b|範圍|策略|怎麼處理|如何處理",
                              line, re.I)))


def _header_kind(line: str) -> str | None:
    """A new stack/stage always starts a hand. A seat can continue its header."""
    tok = line.split(None, 1)[0].strip(",.;:").lower()
    if tok == "icm" or _COMPACT_ICM_RE.match(line) or _PCT_STAGE_RE.match(line):
        return "icm"
    if _STAGE_HEADER_RE.match(line):
        return "stage"
    if (tok in _EFF or tok.startswith("有效")
            or re.match(r"eff\d|\d+(?:\.\d+)?bb$", tok)):
        return "stack"
    if (tok in _POS_TOKENS or tok == "hero" or re.fullmatch(r"(utg|u)\d+", tok)
            or _is_narrative_hand(line)):
        return "action"
    return None


def _is_bare_stack_header(line: str) -> bool:
    words = line.split()
    first = _clean_word(words[0])
    if len(words) == 1:
        return bool(re.fullmatch(r"(eff|有效)\d+(?:\.\d+)?bb", first))
    return len(words) == 2 and first in _EFF and _bb_number_with_unit(words[1]) is not None


def split_batch(text: str) -> list[str]:
    """Keep street lines with their hand and drop preamble questions and results."""
    blocks: list[list[str]] = []
    previous = None
    for line in text.splitlines():
        if _is_noise(line):
            continue
        kind = _header_kind(line)
        if kind is None:
            if blocks:
                blocks[-1].append(line.rstrip())
            continue
        if blocks and len(blocks[-1]) == 1:
            header = blocks[-1][0]
            if (kind == "action" and previous in {"icm", "stage"}
                    and not any(map(_canon_hand_token, header.split()))):
                # A stand-alone tournament stage joins the preflop line.
                blocks[-1][0] += " " + line.strip()
                continue
            if kind in {"action", "stage"} and _is_bare_stack_header(header):
                blocks[-1].append(line.rstrip())
                continue
        blocks.append([line.rstrip()])
        previous = kind
    return ["\n".join(block) for block in blocks]


_POS_ALIASES = {
    "utg": "UTG", "u": "UTG", "utg1": "UTG+1", "utg+1": "UTG+1",
    "u1": "UTG+1", "u+1": "UTG+1", "+1": "UTG+1",
    "utg2": "UTG+2", "utg+2": "UTG+2", "u2": "UTG+2",
    "u+2": "UTG+2", "+2": "UTG+2",
    "lj": "LJ", "hj": "HJ", "co": "CO", "btn": "BTN", "bu": "BTN",
    "sb": "SB", "bb": "BB",
}


def _clean_word(tok: str) -> str:
    return tok.strip().strip(",.;:()[]{}，。；：、（）【】「」").lower()


def _norm_pos(tok: str) -> str | None:
    t = _clean_word(tok)
    glued = re.match(r"^(?:utg|u)(\d+)$", t)
    if glued:
        # ``u1/u2`` are position aliases; ``u8/u9`` mean UTG at an
        # 8-/9-handed table, not the nonexistent UTG+8/UTG+9 positions.
        n = int(glued.group(1))
        return f"UTG+{n}" if n <= 2 else "UTG"
    return _POS_ALIASES.get(t)


def _bb_number(tok: str) -> str | None:
    match = re.fullmatch(r"(\d+(?:\.\d+)?)(?:bb)?", _clean_word(tok))
    return match[1] if match else None


def _bb_number_with_unit(tok: str) -> str | None:
    t = _clean_word(tok)
    m = re.match(r"^(\d+(?:\.\d+)?)bb$", t)
    return m.group(1) if m else None


def _explicit_effective_bb(toks: list[str], hero_idx: int | None) -> str | None:
    clean = [_clean_word(tok) for tok in toks]
    # Tournament-stage prefixes can precede Eff ("ICM 20% Eff 30bb").
    # Only inspect the header before Hero, so later action text cannot
    # override the explicit effective depth.
    for i in range(hero_idx if hero_idx is not None else len(toks)):
        glued = re.match(r"^(?:eff|effective|有效)(\d+(?:\.\d+)?)bb$", clean[i])
        if glued:
            return glued.group(1)
        if clean[i] in _EFF and i + 1 < len(toks):
            explicit = _bb_number_with_unit(toks[i + 1])
            if explicit is not None:
                return explicit

    return None


def missing_hero_stack(block: str, hand: dict) -> bool:
    """Don't use a named opponent's chips as Hero's opening depth."""
    stacks = hand.get("player_stacks") or []
    order = POSITION_ORDERS.get(len(stacks), [])
    hero = hand.get("hero_position")
    if hero not in order or stacks[order.index(hero)] or not any(stacks):
        return False
    toks = _hand_lines(block)[0].split()
    hero_idx = next((i for i, t in enumerate(toks) if _clean_word(t) == "hero"), None)
    return _explicit_effective_bb(toks, hero_idx) is None


def _effective_bb_from_preflop_tokens(
        toks: list[str], hero_idx: int | None) -> str | None:
    """Prefer explicit Eff, then Hero stack, then the first chip amount."""
    if not toks:
        return None
    clean = [_clean_word(tok) for tok in toks]

    if explicit := _explicit_effective_bb(toks, hero_idx):
        return explicit

    if hero_idx is not None:
        # The standard compact form is ``hero <position> <stack> ...``.
        stack_i = hero_idx + 2
        if stack_i < len(toks) and _norm_pos(toks[hero_idx + 1]):
            scoped = _bb_number_with_unit(toks[stack_i])
            if scoped is not None:
                return scoped

        for i in range(hero_idx + 1, len(toks) - 1):
            if clean[i] in {"has", "stack", "eff", "effective"}:
                scoped = _bb_number_with_unit(toks[i + 1])
                if scoped is not None:
                    return scoped

    return next(filter(None, map(_bb_number, toks)), None)


def _allin_size_from_tokens(toks: list[str], start: int,
                            default_stack: str | None = None) -> str | None:
    """Find an explicit all-in size near ``start`` without confusing hands for chips.

    Live shorthand commonly writes ``all in 55`` to mean "jam pocket fives",
    not "all-in for 55bb".  Treat bare hand literals as cards; only bb-suffixed
    numbers are explicit sizes, otherwise fall back to the effective stack.
    """
    for k in range(start, min(len(toks), start + 5)):
        if _clean_word(toks[k]) == "hero" or _norm_pos(toks[k]):
            break
        if _canon_hand_token(toks[k]):
            continue
        size = _bb_number_with_unit(toks[k])
        if size is not None:
            return size
    return default_stack


def _assumed_open_flag(actor: str) -> str:
    return f"preflop:{actor}:open_size_assumed_2bb"


def _action_code_from_tokens(toks: list[str], start: int, default_stack: str | None = None) -> str | None:
    for k in range(start, min(len(toks), start + 8)):
        # An explicitly named next actor ends this actor's phrase.  Without
        # this boundary, metadata such as ``Hero has 34bb LJ open`` made the
        # scanner incorrectly attach LJ's open to an earlier HERO mention.
        if _clean_word(toks[k]) == "hero" or _norm_pos(toks[k]):
            break
        t = _clean_word(toks[k])
        compact_raise = re.fullmatch(r"r(\d+(?:\.\d+)?)(?:bb)?", t)
        if compact_raise:
            return "R" + compact_raise.group(1)
        if t in {"fold", "f"}:
            return "F"
        if t in {"call", "c"}:
            return "C"
        if t in {"x", "check"}:
            return "X"
        if t in _ALL_IN:
            size_start = k + 2 if t == "all" and k + 1 < len(toks) \
                and _clean_word(toks[k + 1]) == "in" else k + 1
            size = _allin_size_from_tokens(toks, size_start, default_stack)
            return "AI" + (size or "")
        if t in {"raise", "open", "r", "3b", "3bet"}:
            size = None
            for m in range(k + 1, min(len(toks), k + 8)):
                if _clean_word(toks[m]) == "hero" or _norm_pos(toks[m]):
                    break
                if _clean_word(toks[m]) == "to" and m + 1 < len(toks):
                    size = _bb_number(toks[m + 1])
                    break
                # Bare two-digit integers may be pocket pairs (e.g. "raise 99").
                if m == k + 1 and re.fullmatch(r"\d|\d+\.\d+", _clean_word(toks[m])):
                    return "R" + _clean_word(toks[m])
                cand = _bb_number_with_unit(toks[m])
                if cand is not None:
                    size = cand
                    break
            if size:
                return "R" + size
            if t in {"raise", "open", "r"}:
                return "R"  # Replay must distinguish a bare open from an explicit R2.
    return None


def _named_stacks_from_tokens(toks: list[str], hero_pos: str) -> dict[str, str]:
    """Only bind a stack or sized shove to its own seat, never the next actor."""
    stacks: dict[str, str] = {}
    for i, tok in enumerate(toks):
        pos = hero_pos if _clean_word(tok) == "hero" else _norm_pos(tok)
        if not pos or i + 1 >= len(toks):
            continue
        word = _clean_word(toks[i + 1])
        if word in _ALL_IN:
            stack = _allin_size_from_tokens(toks, i + 2)
        elif word in {"has", "stack", "eff", "effective", "有"} and i + 2 < len(toks):
            stack = _bb_number_with_unit(toks[i + 2])
        else:
            stack = _bb_number_with_unit(toks[i + 1])
            if stack is None and i == 1:
                stack = _bb_number_with_unit(toks[0])
        if stack is not None:
            stacks[pos] = stack
    return stacks


def extract_chip_ev_stacks(text: str, hand: dict) -> dict:
    """Preserve sparse physical seat stacks for ChipEV solver selection."""
    lines = _hand_lines(text)
    if not lines or hand.get("tournament_type") == "icm" or hand.get("game_format") == "cash":
        return {}
    known = hand.get("player_stacks") or []
    order = POSITION_ORDERS.get(int(hand.get("players_at_table") or hand.get("num_players") or len(known) or 8))
    if not order:
        return {}
    named = _named_stacks_from_tokens(lines[0].split(), hand.get("hero_position") or "")
    stacks = list(known) if len(known) == len(order) else [None] * len(order)
    for pos, stack in named.items():
        if pos in order:
            stacks[order.index(pos)] = float(stack)
    return {"player_stacks": stacks} if named else {}


def _live_preflop_events(toks: list[str], hero_pos: str,
                         eff: str) -> list[tuple[str, str]]:
    """Extract explicitly mentioned preflop actor events from one live line."""
    # In H5 "hefo" is both a new actor boundary and Hero's continuation shove.
    toks = ["hero" if _clean_word(tok) == "hefo" else tok for tok in toks]
    named_stacks = _named_stacks_from_tokens(toks, hero_pos)
    events = []
    for i, tok in enumerate(toks[:-1]):
        if _clean_word(tok) == "hero":
            if _norm_pos(toks[i + 1]):
                continue  # The following seat owns this action.
            pos = hero_pos
        else:
            pos = _norm_pos(tok)
            # In "Eff 5 bb", bb is a unit. In "LJ raise 2 BB fold" it's an actor.
            if (pos == "BB" and i >= 2 and _clean_word(toks[i - 2]) in _EFF
                    and _bb_number(toks[i - 1]) is not None):
                continue
        if pos:
            code = _action_code_from_tokens(toks, i + 1, named_stacks.get(pos, eff))
            if code:
                events.append((pos, code))
    return events


def _events_to_preflop_actions(events: list[tuple[str, str]], players: int = 8) -> str | None:
    """Fill skipped seats with folds. Revisiting a seat ends the opening round."""
    order = POSITION_ORDERS.get(players)
    if not order:
        return None
    actions = ["F"] * players
    next_seat = 0
    for pos, code in events:
        if code == "R":
            code = "R2"
        if pos not in order:
            return None
        idx = order.index(pos)
        if idx >= next_seat:
            actions[idx] = code
            next_seat = idx + 1
        else:
            next_seat = players
            actions.append(code)
    return "-".join(actions)


def preflop_events_to_actions(
        events: list[dict], hero_position: str, players: int = 8) -> str | None:
    """Build a positional action string from LLM-extracted actor events."""
    pairs: list[tuple[str, str]] = []
    for event in events or []:
        actor = str(event.get("actor") or "")
        position = (hero_position if _clean_word(actor) == "hero"
                    else _norm_pos(actor))
        action = str(event.get("action") or "").upper()
        if not position or not re.fullmatch(
                r"F|C|X|R\d*(?:\.\d+)?|AI\d*(?:\.\d+)?", action):
            return None
        pairs.append((position, action))
    return _events_to_preflop_actions(pairs, players) if pairs else None


def preflop_actions_for_pot_from_raw(raw_text: str, hand: dict) -> str | None:
    """Recover the real preflop contribution line from a live shorthand.

    HU projections remove a third player for the solver, but bet percentages
    must still account for the chips that player contributed.
    """
    lines = _hand_lines(raw_text)
    if not lines:
        return None
    toks = lines[0].split()
    hero_pos = hand.get("hero_position")
    players = int(hand.get("players_at_table") or 8)
    if not hero_pos:
        return None
    hero_idx = next(
        (i for i, tok in enumerate(toks) if _clean_word(tok) == "hero"), None)
    eff = (_effective_bb_from_preflop_tokens(toks, hero_idx)
           or str(hand.get("effective_bb") or ""))
    events = _live_preflop_events(toks, hero_pos, eff)
    return _events_to_preflop_actions(events, players) if events else None


def parse_simple_preflop_block(block: str) -> dict | None:
    """Parse unambiguous single-line preflop notes without calling a model."""
    lines = _hand_lines(block)
    if len(lines) != 1:
        return None
    if _is_narrative_hand(lines[0]):
        # The compact scanner cannot bind prose pronouns or distinguish
        # "facing CO open" from Hero's first action. Use lexical replay.
        return None
    toks = lines[0].split()
    metadata = _extract_live_metadata(block)
    pos = metadata.get("hero_position")
    start = 0
    if not pos:
        first = _clean_word(toks[0])
        if len(toks) > 1 and (first == "hero" or _bb_number(toks[0]) is not None):
            pos, start = _norm_pos(toks[1]), 2
        elif first == "icm":
            pos = next(filter(None, map(_norm_pos, toks[1:])), None)
            start = 1
        else:
            pos, start = _norm_pos(toks[0]), 1
    players = int(metadata.get("players_at_table") or 8)
    order = POSITION_ORDERS.get(players)
    if not pos or not order or pos not in order:
        return None
    eff = metadata.get("effective_bb")
    hero_hand = metadata.get("hero_hand")
    if not eff or not hero_hand:
        return None
    stack = _fmt_bb(eff)
    events = _live_preflop_events(toks, pos, stack)
    if not events:
        code = _action_code_from_tokens(toks, start, default_stack=stack)
        if not code:
            return None
        events = [(pos, code)]
    preflop = _events_to_preflop_actions(events, players)
    if preflop is None:
        return None
    effective_value = float(eff)
    for actor, code in events:
        shove = re.fullmatch(r"AI(\d+(?:\.\d+)?)", code)
        if actor != pos and shove:
            effective_value = min(effective_value, float(shove.group(1)))
    hand = {
        "gametype": "MTTGeneral",
        "players_at_table": players,
        "effective_bb": effective_value,
        "hero_position": pos,
        "hero_hand": hero_hand,
        "preflop_actions": preflop,
    }
    for actor, code in events:
        if code == "R":
            hand["_solver_assumptions"] = [_assumed_open_flag(actor)]
        if code.startswith(("R", "AI")):
            break
    hand.update(_extract_live_icm_metadata(block, hand))
    hand.update(extract_chip_ev_stacks(block, hand))
    return hand


def _extract_live_metadata(block: str) -> dict:
    """Extract metadata literals without requiring a complete action parse."""
    lines = _hand_lines(block)
    if not lines:
        return {}
    toks = lines[0].split()
    hero_idx = next(
        (i for i, tok in enumerate(toks) if _clean_word(tok) == "hero"), None)
    hero_hand = _hero_literal(toks)
    effective = _effective_bb_from_preflop_tokens(toks, hero_idx)
    hero_position = None
    if hero_idx is not None:
        # A later "hero LJ" action is authoritative when the header says
        # "hero has 37bb, SB has 60bb". Never borrow SB from that header.
        for i, tok in enumerate(toks[:-1]):
            if _clean_word(tok) == "hero" and _norm_pos(toks[i + 1]):
                hero_position = _norm_pos(toks[i + 1])
                break
        if hero_position is None:
            # Legacy compact form: "hero has 16bb +1 raise". Only accept
            # the seat when the stack phrase has no comma boundary.
            tail = toks[hero_idx + 1:]
            if len(tail) >= 3 and _clean_word(tail[0]) == "has" \
                    and _bb_number_with_unit(tail[1]) is not None \
                    and not tail[1].rstrip().endswith(','):
                hero_position = _norm_pos(tail[2])
    if hero_position is None and hero_hand:
        hand_idx = next(
            (i for i, tok in enumerate(toks)
             if _canon_hand_token(tok) == hero_hand), None)
        if hand_idx is not None:
            nearby = list(reversed(toks[max(0, hand_idx - 5):hand_idx]))
            nearby += toks[hand_idx + 1:hand_idx + 6]
            hero_position = next(
                (_norm_pos(tok) for tok in nearby if _norm_pos(tok)), None)
    out = {"hero_hand": hero_hand, "hero_position": hero_position}
    if effective is not None:
        out["effective_bb"] = float(effective)
    final_count = _FINAL_COUNT_RE.search(block)
    if final_count:
        out["players_at_table"] = int(
            final_count.group(1) or final_count.group(2))
    return out


def _extract_live_icm_metadata(block: str, hand: dict) -> dict:
    """Extract explicit ICM phase, average, and sparse named seat stacks."""
    low = block.partition("\n")[0].lower()
    final_count = _FINAL_COUNT_RE.search(low)
    ft_match = re.search(r"\bft([23])?\b", low)
    is_ft = bool(final_count or "final table" in low
                 or "決賽桌" in block or ft_match
                 or hand.get("phase") in {"FT", "FT2", "FT3"})
    is_bubble = bool(re.search(r"\bbubble\b|泡沫|正泡|軟泡|泡泡時間", low))
    if ("icm" not in low and not is_bubble and not is_ft
            and not _PCT_STAGE_RE.match(low)
            and hand.get("tournament_type") != "icm"):
        return {}

    remaining = int(final_count.group(1) or final_count.group(2)) \
        if final_count else None
    players = remaining or int(hand.get("players_at_table") or 8)
    order = POSITION_ORDERS.get(players)
    if not order:
        return {}

    out: dict = {"tournament_type": "icm"}
    if is_ft:
        out["phase"] = ("FT" + (ft_match.group(1) or "") if ft_match
                        else hand.get("phase") or "FT")
    else:
        percent = hand.get("players_remaining_percent")
        if is_bubble and percent is None:
            percent = 15.2
        pct_match = re.search(r"(\d+(?:\.\d+)?)\s*%", low)
        if pct_match:
            percent = float(pct_match.group(1))
        if percent is not None:
            out.update(players_remaining_percent=percent, phase=f"{percent:g}%")
    if hand.get("average_stack_bb") is not None:
        out["average_stack_bb"] = hand["average_stack_bb"]
    if remaining:
        out.update(players_remaining=remaining, players_at_table=remaining)
    avg_match = re.search(
        r"\b(?:avg|average)\s*(?:stack)?\s*(\d+(?:\.\d+)?)\s*bb\b"
        r"|均碼\s*(\d+(?:\.\d+)?)\s*bb",
        low,
        re.I,
    )
    if avg_match:
        out["average_stack_bb"] = float(avg_match.group(1) or avg_match.group(2))

    pos_token = r"(?:utg\+?1|utg\+?2|\+1|\+2|utg|lj|hj|co|btn|sb|bb)"
    explicit_stacks: dict[str, float] = {}
    for match in re.finditer(
        rf"(?<!\w)({pos_token})\b\s*(?:has|有|籌碼(?:量)?(?:是|為)?)?\s*"
        r"(\d+(?:\.\d+)?)\s*bb\b",
        low,
        re.I,
    ):
        pos = _norm_pos(match.group(1))
        if pos in order:
            explicit_stacks[pos] = float(match.group(2))
    for match in re.finditer(
        rf"\b(\d+(?:\.\d+)?)\s*bb\b\s*({pos_token})\b",
        low,
        re.I,
    ):
        if avg_match and avg_match.start() <= match.start() < avg_match.end():
            continue
        # "hero has 26bb hj has 37bb" names HJ's own stack after HJ;
        # 26bb belongs to hero, not to the following HJ token.
        if re.search(r"(?:\bhas|有|籌碼(?:量)?(?:是|為)?)\s*$", low[:match.start()]):
            continue
        pos = _norm_pos(match.group(2))
        if pos in order:
            explicit_stacks.setdefault(pos, float(match.group(1)))

    hero_pos = hand.get("hero_position")
    hero_stack = hand.get("effective_bb")
    hero_match = re.search(r"\bhero\s+(?:has|stack)\s+(\d+(?:\.\d+)?)\s*bb\b", low)
    if hero_match and hero_pos in order:
        explicit_stacks[hero_pos] = float(hero_match.group(1))
    # An explicit stack header is the source of truth. Do not retain model
    # guesses for seats absent from that header.
    stacks: list[float | None] = ([None] * players if explicit_stacks
        else list(hand.get("player_stacks") or [None] * players))
    for pos, stack in explicit_stacks.items():
        stacks[order.index(pos)] = stack
    if hero_pos in order and hero_stack and stacks[order.index(hero_pos)] is None:
        stacks[order.index(hero_pos)] = float(hero_stack)
    if any(stack is not None for stack in stacks):
        out["player_stacks"] = stacks
    return out


def _fmt_bb(value: float) -> str:
    return f"{round(float(value), 3):g}"
