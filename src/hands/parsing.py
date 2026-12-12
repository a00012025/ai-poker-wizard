"""Hand reconstruction from explicit user text and model-produced tokens."""

import re
from src.hands.position_constants import POSITION_ORDERS


def requested_solution_size(text: str) -> str | None:
    """Read an explicit sizing choice without mistaking single-raised pots for one."""
    modes = set()
    for mode, zh in (("single", "單一?尺寸"), ("multi", "多尺寸")):
        if re.search(
            rf"(?<![a-z]){mode}[\s-]*size(?![a-z])|{zh}"
            rf"|(?:用|切換?到?|換成|改回|改成)\s*{mode}(?![a-z])(?=\s*(?:分析|解|$))",
            text, re.I,
        ):
            modes.add(mode)
    return modes.pop() if len(modes) == 1 else None


def new_review_hand(hand: dict, text: str, *, auto: bool = False) -> dict:
    """Only the user's explicit choice may override the automatic tree for a new hand."""
    from src.solver.tree_policy import select_hand_size

    review = dict(hand)
    review.pop("solution_size", None)
    if mode := requested_solution_size(text):
        review["solution_size"] = mode
    elif auto and select_hand_size(review) == "single":
        review["solution_size"] = "single"
    return review


def restore_text_stacks(hand: dict, text: str) -> None:
    """Prefer the named stacks and tournament stage over a guessed ICM flag."""
    from src.live.shorthand import _extract_live_icm_metadata, extract_chip_ev_stacks

    literal = dict(hand, tournament_type=None)
    stacks = extract_chip_ev_stacks(text, literal)
    if (stacks and hand.get("tournament_type") == "icm"
            and not hand.get("phase") and hand.get("players_remaining_percent") is None
            and not _extract_live_icm_metadata(text, literal)):
        hand.pop("tournament_type")
    hand.update(_extract_live_icm_metadata(text, hand) or stacks)


def parse_structured_icm_range_query(user_text: str) -> dict | None:
    """Build ICM requests without letting the language model reorder stacks."""
    text = user_text.strip()
    low = text.lower()

    # A played, preflop-only live decision with an explicit hero hand is
    # richer than the older range-query shortcut below: it may contain
    # multiple raises, calls, and a later hero response.  Reuse the live
    # deterministic action parser so those continuations are preserved
    # instead of silently reducing the hand to one open plus one shove.
    # Range-only requests (no hero hand) still use the legacy builder.
    try:
        from src.live.shorthand import parse_simple_preflop_block

        played_hand = parse_simple_preflop_block(text)
    except (ImportError, ValueError):
        played_hand = None
    if played_hand and played_hand.get("tournament_type") == "icm":
        played_hand["no_hero_hand"] = False
        return played_hand

    has_icm = (
        "icm" in low
        or "決賽桌" in text
        or "final table" in low
        or re.search(r"\b(?:ft[23]?|t[23])\b", low)
    )
    position_token = r"(?:utg\+?1|utg\+?2|utg|lj|hj|co|btn|sb|bb)"
    named_stack_patterns = (
        rf"\b({position_token})\b\s*(?:has|有|籌碼(?:量)?(?:是|為)?)?\s*(\d+(?:\.\d+)?)\s*bb\b",
        rf"\b(\d+(?:\.\d+)?)\s*bb\b\s*({position_token})\b",
    )
    has_named_stacks = any(re.search(p, low, re.I) for p in named_stack_patterns)
    has_stack = "stack" in low or "籌碼" in text or has_named_stacks
    asks_range = (
        "range" in low
        or "範圍" in text
        or "open" in low
        or "raise" in low
        or "all in" in low
        or "all-in" in low
        or "全下" in text
    )
    if not (has_icm and has_stack and asks_range):
        return None

    # Prefer the stack list immediately after "stack size"/"籌碼".
    stack_match = re.search(
        r"(?:stack(?:\s*size)?|籌碼(?:量|分佈|分布)?)[^\d]{0,20}"
        r"(\d+(?:\.\d+)?(?:\s*[/,，、]\s*\d+(?:\.\d+)?){1,8})",
        text,
        re.I,
    )
    full_stacks = (
        [float(x) for x in re.findall(r"\d+(?:\.\d+)?", stack_match.group(1))]
        if stack_match
        else None
    )
    if full_stacks is not None and not (2 <= len(full_stacks) <= 9):
        return None

    # "剩餘 7 人" means 7 players are seated only when the user says FT.
    # A phrase like "ICM 30%" is tournament phase, not table size; default
    # ordinary tournament decisions to the project's 8-max tree.
    n_match = re.search(
        r"(?:剩(?:餘|下)?|剩餘|剩下)?\s*(\d)\s*(?:人|players?)", text, re.I
    )
    players_at_table = (
        int(n_match.group(1))
        if n_match
        else (len(full_stacks) if full_stacks else 8)
    )
    if full_stacks is not None and players_at_table != len(full_stacks):
        players_at_table = len(full_stacks)

    position_order = {
        9: ["UTG", "UTG+1", "UTG+2", "LJ", "HJ", "CO", "BTN", "SB", "BB"],
        8: ["UTG", "UTG+1", "LJ", "HJ", "CO", "BTN", "SB", "BB"],
        7: ["UTG", "LJ", "HJ", "CO", "BTN", "SB", "BB"],
        6: ["LJ", "HJ", "CO", "BTN", "SB", "BB"],
        5: ["HJ", "CO", "BTN", "SB", "BB"],
        4: ["CO", "BTN", "SB", "BB"],
        3: ["BTN", "SB", "BB"],
        2: ["SB", "BB"],
    }.get(players_at_table)
    if not position_order:
        return None

    pos_pattern = r"\b(utg\+?1|utg\+?2|utg|lj|hj|co|btn|sb|bb)\b"
    hero_match = re.search(r"hero\s*" + pos_pattern, low, re.I)
    if not hero_match:
        # Fall back to "HJ open range" without the word hero.
        hero_match = re.search(
            pos_pattern + r"\s*(?:open|raise|range|範圍)", low, re.I
        )
    if not hero_match:
        return None

    raw_pos = (
        (hero_match.group(1) or hero_match.group(0))
        .upper()
        .replace("UTG1", "UTG+1")
        .replace("UTG2", "UTG+2")
    )
    raw_pos = raw_pos.split()[0]
    if raw_pos not in position_order:
        return None

    hero_idx = position_order.index(raw_pos)

    if full_stacks is not None:
        stacks: list[float | None] = full_stacks
    else:
        stacks = [None] * players_at_table
        # Position-first form: "BTN has 14bb" / "HJ 28bb".
        for match in re.finditer(named_stack_patterns[0], low, re.I):
            pos = (
                match.group(1)
                .upper()
                .replace("UTG1", "UTG+1")
                .replace("UTG2", "UTG+2")
            )
            if pos in position_order:
                stacks[position_order.index(pos)] = float(match.group(2))
        # Stack-first form: "28bb HJ".  This also captures
        # "hero has 28bb HJ", which is common shorthand.
        for match in re.finditer(named_stack_patterns[1], low, re.I):
            pos = (
                match.group(2)
                .upper()
                .replace("UTG1", "UTG+1")
                .replace("UTG2", "UTG+2")
            )
            if pos in position_order:
                stacks[position_order.index(pos)] = float(match.group(1))
        if sum(s is not None for s in stacks) < 2:
            return None

    hero_stack = stacks[hero_idx]
    if hero_stack is None:
        return None
    effective_bb = hero_stack

    # Build the decision point.  For "HJ open range", everyone before HJ
    # folded and HJ raises in the complete hand line; analyze_hand.py will
    # query the node before HJ acts.
    actions = ["F"] * players_at_table
    action_after_pos = low[hero_match.end() : hero_match.end() + 40]
    is_open_query = "open" in action_after_pos or "open" in low
    if is_open_query:
        actions[hero_idx] = "R2"
    else:
        raiser_match = re.search(pos_pattern + r"\s*(?:open|raise|加注)", low, re.I)
        if raiser_match:
            raiser_pos = (
                raiser_match.group(1)
                .upper()
                .replace("UTG1", "UTG+1")
                .replace("UTG2", "UTG+2")
            )
            if (
                raiser_pos in position_order
                and position_order.index(raiser_pos) < hero_idx
            ):
                actions[position_order.index(raiser_pos)] = "R2"

    # Preserve a named shove and the hero's response as a continuation
    # decision.  This is the exact gap that previously reduced partial
    # distributions to a symmetric-stack ICM query.
    shover_idx = None
    mentioned_positions = list(re.finditer(pos_pattern, low, re.I))
    for mention_i, pos_match in enumerate(mentioned_positions):
        segment_end = (
            mentioned_positions[mention_i + 1].start()
            if mention_i + 1 < len(mentioned_positions)
            else min(len(low), pos_match.start() + 80)
        )
        segment = low[pos_match.start() : segment_end]
        if not re.search(r"(?:all[ -]?in|shove|jam|全下)", segment):
            continue
        if "/" in segment or "range" in segment or "範圍" in segment:
            continue  # requested options, not a played shove
        pos = (
            pos_match.group(1)
            .upper()
            .replace("UTG1", "UTG+1")
            .replace("UTG2", "UTG+2")
        )
        shover_idx = position_order.index(pos)
        shove_stack = stacks[shover_idx]
        actions[shover_idx] = (
            f"AI{shove_stack:g}" if shove_stack is not None else "AI"
        )
        if shove_stack is not None:
            effective_bb = min(float(hero_stack), float(shove_stack))
        break
    action_line = "-".join(actions)
    if shover_idx is not None and re.search(
        r"hero\s*(?:call|跟注)|(?:call|跟注)\s*hero", low
    ):
        action_line += "-C"

    # A stack of 22 in a tournament distribution is not pocket deuces.
    card_text = text
    if stack_match:
        card_text = text[:stack_match.start(1)] + " " + text[stack_match.end(1):]
    hand_match = re.search(
        r"\b(aa|kk|qq|jj|tt|99|88|77|66|55|44|33|22|"
        r"[akqjt2-9][akqjt2-9][so])\b",
        card_text,
        re.I,
    )
    hero_hand = hand_match.group(1) if hand_match else ""
    if len(hero_hand) == 3:
        hero_hand = hero_hand[:2].upper() + hero_hand[2].lower()
    else:
        hero_hand = hero_hand.upper()

    phase = ""

    average_match = re.search(
        r"\b(?:avg|average)\s*(?:stack)?\s*(\d+(?:\.\d+)?)\s*bb\b"
        r"|均碼\s*(\d+(?:\.\d+)?)\s*bb",
        low,
        re.I,
    )
    average_stack_bb = None
    if average_match:
        average_stack_bb = float(average_match.group(1) or average_match.group(2))

    hand = {
        "gametype": "MTTGeneral",
        "tournament_type": "icm",
        "phase": phase,
        "players_at_table": players_at_table,
        "player_stacks": stacks,
        "effective_bb": effective_bb,
        "hero_position": raw_pos,
        "hero_hand": hero_hand,
        "no_hero_hand": hand_match is None,
        "preflop_actions": action_line,
    }
    try:
        from src.live.shorthand import _extract_live_icm_metadata

        live_meta = _extract_live_icm_metadata(text, hand)
    except (ImportError, ValueError):
        live_meta = {}
    for key in (
        "phase",
        "players_remaining_percent",
        "average_stack_bb",
        "players_remaining",
        "players_at_table",
        "player_stacks",
    ):
        if key in live_meta:
            hand[key] = live_meta[key]
    if not hand.get("phase"):
        hand["phase"] = "BUBBLE"
    if average_stack_bb is not None:
        hand["average_stack_bb"] = average_stack_bb
    normalize_text_action_tokens(hand, text)
    return hand


def fix_folded_players_guarded(hand: dict, chat_id: int, logger):
    """``fix_folded_players`` with a rules before/after double-check (§4a).

    If our own post-processing turns a rules-valid parse into an invalid one
    — exactly the H3517 failure mode where a real villain action was stripped
    onto a folded seat — log loudly and keep the pre-processing version.
    """
    try:
        from src.hands.validator import validate_hand
        import copy

        before_ok = validate_hand(hand).ok
        snapshot = copy.deepcopy(hand) if before_ok else None
    except Exception:
        fix_folded_players(hand)
        return
    fix_folded_players(hand)
    try:
        if before_ok and snapshot is not None and not validate_hand(hand).ok:
            logger.error(
                f"[chat={chat_id}] fix_folded_players corrupted a valid parse "
                f"(rules now broken) — reverting to the pre-processing version"
            )
            hand.clear()
            hand.update(snapshot)
    except Exception:
        pass


def fix_folded_players(hand: dict):
    """Remove actions from players who folded in earlier streets."""
    n = hand.get("players_at_table", 8)
    pos_order = POSITION_ORDERS.get(n, POSITION_ORDERS[8])

    # Track who folded preflop
    folded = set()
    preflop_parts = hand.get("preflop_actions", "").split("-")
    for i, act in enumerate(preflop_parts[: len(pos_order)]):
        if act.upper() == "F":
            folded.add(pos_order[i])

    # Walk through streets, removing folded players and tracking new folds
    for street in hand.get("streets", []):
        actions = street.get("actions", [])
        if not isinstance(actions, list):
            continue
        cleaned = []
        for idx, a in enumerate(actions):
            pos = a.get("position", "")
            if pos in folded:
                # A "folded" player with an aggressive postflop action that a
                # later same-street Call/Raise depends on is a position
                # MISLABEL, not a ghost action — dropping it orphans the call
                # (Call with nothing to call) and kills the solver node
                # (H3517: a BB 3-bettor's bet tagged LJ, then stripped here).
                # Keep it; the label is the bug, the action is real.
                code = (a.get("action", "") or "").upper()
                is_aggressive = (
                    a.get("allin")
                    or code.startswith("R")
                    or code in ("B", "AI", "ALLIN")
                )
                later_depends = any(
                    (b.get("action", "") or "").upper().startswith(("C", "R"))
                    or (b.get("action", "") or "").upper() in ("AI", "ALLIN")
                    for b in actions[idx + 1 :]
                    if b.get("position", "") not in folded
                )
                if not (is_aggressive and later_depends):
                    continue  # genuine folded-player ghost action — skip
            cleaned.append(a)
            if a.get("action", "").upper() == "F":
                folded.add(pos)
        street["actions"] = cleaned


def normalize_cards(hand: dict):
    """Fix common OpenAI vision mistakes in card notation (e.g. '10' → 'T')
    and convert string actions to structured format."""
    hand["hero_hand"] = re.sub(r"10", "T", hand["hero_hand"])
    for street in hand.get("streets", []):
        if "board" in street:
            street["board"] = re.sub(r"10", "T", street["board"])
        if "card" in street:
            street["card"] = re.sub(r"10", "T", street["card"])
        # Fix: vision model sometimes returns actions as a flat string
        # e.g. "X-X-R1.52-C" instead of [{position, action}, ...]
        acts = street.get("actions")
        if isinstance(acts, str):
            street["actions"] = _parse_street_actions_string(
                acts, hand
            )
        # …or as a list of bare action strings, e.g.
        # ["X", "R1.4", "R5.2", "F"]. Reuse the same positional
        # assignment by joining on "-" so fix_folded_players (which
        # calls a.get("position")) doesn't choke on the raw strings.
        # Regression: 8h5h BB screenshot — un-normalized list raised
        # 'str' object has no attribute 'get' → bogus "無法辨識" reply.
        elif (
            isinstance(acts, list)
            and acts
            and all(isinstance(a, str) for a in acts)
        ):
            street["actions"] = _parse_street_actions_string(
                "-".join(acts), hand
            )


def _parse_street_actions_string(
    actions_str: str, hand: dict, active_positions: list[str] | None = None
) -> list[dict]:
    """Convert flat action string (e.g. 'X-X-R1.52-C') to structured actions.

    Uses postflop position order: SB first, then BB, then positions in order, BTN last.
    Only assigns positions to players still in the hand (didn't fold preflop).
    """

    n = hand.get("players_at_table", 8)
    pos_order = POSITION_ORDERS.get(n, POSITION_ORDERS[8])

    # Find who's still in the hand after preflop
    preflop = hand.get("preflop_actions", "")
    preflop_parts = preflop.split("-")
    if active_positions is None:
        active_positions = []
        for i, act in enumerate(preflop_parts[: len(pos_order)]):
            if act.upper() != "F":
                active_positions.append(pos_order[i])

    # Postflop order: SB first, BB next, then others in order, BTN last
    postflop_order = []
    betting_order = (
        ["BB", "SB"]
        if n == 2
        else ["SB", "BB"] + [p for p in pos_order if p not in ("SB", "BB")]
    )
    for pos in betting_order:
        if pos in active_positions:
            postflop_order.append(pos)
    table_clock = list(postflop_order)

    parts = actions_str.split("-")
    result = []
    next_pos = postflop_order[0] if postflop_order else "?"
    for part in parts:
        part = part.strip()
        if not part:
            continue
        pos = next_pos
        action_entry = {"position": pos}

        if part.upper() == "X":
            action_entry["action"] = "X"
        elif part.upper() == "C":
            action_entry["action"] = "C"
        elif part.upper() == "F":
            action_entry["action"] = "F"
        elif part.upper().startswith("R"):
            try:
                size = float(part[1:])
                action_entry["action"] = part
                action_entry["size"] = size
            except ValueError:
                action_entry["action"] = part
        elif part.upper().startswith("AI"):
            action_entry["action"] = part
        else:
            action_entry["action"] = part

        result.append(action_entry)
        # Folded/all-in seats cannot act again. Removing them here makes
        # the token clock deterministic within a multiway street too.
        code = str(action_entry.get("action") or "").upper()
        if postflop_order and (code == "F" or code.startswith("AI")):
            postflop_order.remove(pos)
        if postflop_order:
            actor_index = table_clock.index(pos)
            next_pos = next(
                table_clock[(actor_index + offset) % len(table_clock)]
                for offset in range(1, len(table_clock) + 1)
                if table_clock[(actor_index + offset) % len(table_clock)]
                in postflop_order
            )
        else:
            next_pos = "?"

    return result


def _text_street_action_tokens(user_text: str, card_text: str) -> str | None:
    """Read ordered shorthand actions from the source line for one street."""
    if not user_text or not card_text:
        return None
    card_compact = re.sub(r"\s+", "", card_text)
    card_parts = [
        re.escape(card_compact[i : i + 2]) for i in range(0, len(card_compact), 2)
    ]
    card_pattern = r"\s*".join(card_parts)
    line_re = re.compile(
        rf"^\s*(?:(?:flop|turn|river)\s*[:：]?\s*)?"
        rf"{card_pattern}(?=\s|$)(.*)$",
        re.I,
    )
    suffix = None
    for raw_line in user_text.splitlines():
        match = line_re.match(raw_line)
        if match:
            suffix = match.group(1)
            break
    if suffix is None:
        return None

    token_re = re.compile(
        r"(?P<allin>\ball\s*-?\s*in\b|\ballin\b|\bshove\b|\bjam\b|全下)"
        r"(?:\s*(?P<allin_size>\d+(?:\.\d+)?)\s*bb?)?"
        r"|(?P<raise>\b(?:bet|raise(?:\s+to)?|[br])\s*"
        r"(?P<raise_size>\d+(?:\.\d+)?))"
        r"|(?P<check>\b[xk]\b|\bcheck\b|過牌)"
        r"|(?P<call>\bc\b|\bcall\b|跟注)"
        r"|(?P<fold>\bf\b|\bfold\b|棄牌)",
        re.I,
    )
    tokens: list[str] = []
    for match in token_re.finditer(suffix):
        if match.group("allin"):
            size = match.group("allin_size")
            tokens.append(f"AI{float(size):g}" if size else "AI")
        elif match.group("raise"):
            tokens.append(f"R{float(match.group('raise_size')):g}")
        elif match.group("check"):
            tokens.append("X")
        elif match.group("call"):
            tokens.append("C")
        elif match.group("fold"):
            tokens.append("F")
    return "-".join(tokens) if tokens else None


def normalize_text_action_tokens(hand: dict, user_text: str = ""):
    """Replay extracted actions in poker order, ignoring model-assigned seats."""
    hand["hero_hand"] = "" if hand.get("no_hero_hand") else re.sub(r"10", "T", hand["hero_hand"])

    n = hand.get("players_at_table", 8)
    # A list of named seats is not evidence of a short-handed MTT table.
    # The project default is eight seats unless the source says otherwise.
    explicit_table_size = bool(re.search(
        r"\b[2-9]\s*(?:-?\s*max|handed|players?)\b|[2-9]\s*人(?:桌)?",
        user_text, re.I,
    ))
    if (
        n == 6 and hand.get("gametype") == "MTTGeneral"
        and hand.get("tournament_type") != "icm"
        and not explicit_table_size
    ):
        n = hand["players_at_table"] = 8
    pos_order = POSITION_ORDERS.get(n, POSITION_ORDERS[8])
    events = hand.get("preflop_events")
    hero_position = str(hand.get("hero_position") or "")
    if isinstance(events, list) and any(
            isinstance(event, dict)
            and str(event.get("actor") or "").upper()
            in {"HERO", hero_position.upper()}
            for event in events):
        from src.live.shorthand import preflop_events_to_actions

        rebuilt = preflop_events_to_actions(events, hero_position, n)
        if rebuilt:
            hand["preflop_actions"] = rebuilt
    # For unopened questions the model may omit every seat, or only seats
    # yet to act. The solver takes its node from the prefix before Hero.
    first_round = str(hand.get("preflop_actions") or "").split("-")
    if (
        not events and not hand.get("streets") and hero_position in pos_order
        and all(token in {"", "F"} for token in first_round)
        and not re.search(r"還是|或者|加注|跟注|面對|\b(?:or|open|raise|limp|call|r\d+|vs)\b", user_text, re.I)
    ):
        shove = re.search(r"(?:要|該|應該|should|do i)\s*(?:all[ -]?in|jam|shove)", user_text, re.I)
        if shove or hand.get("no_hero_hand"):
            root_actions = ["F"] * n
            if shove:
                root_actions[pos_order.index(hero_position)] = "AI"
            hand["preflop_actions"] = "-".join(root_actions)
    # A terse source line can name both actors more reliably than the model's
    # preflop_actions or events (H4048: "Co r2 hero btn all in AQo").
    # Recover only lines containing an explicit villain and Hero action;
    # stack headers such as "Co has 24bb hero btn has 17bb" yield no line.
    if user_text:
        from src.live.shorthand import preflop_actions_for_pot_from_raw

        for source_line in user_text.splitlines():
            if not re.search(r"\bhero\b", source_line, re.I):
                continue
            recovered = preflop_actions_for_pot_from_raw(source_line, hand)
            if not recovered:
                continue
            recovered = re.sub(r"AI(\d+)\.0+(?=-|$)", r"AI\1", recovered)
            first_actions = recovered.split("-")[:n]
            if (hero_position in pos_order
                    and first_actions[pos_order.index(hero_position)] != "F"
                    and any(action != "F" for pos, action in zip(pos_order, first_actions)
                            if pos != hero_position)):
                hand["preflop_actions"] = recovered
                break
    first_round = str(hand.get("preflop_actions") or "").split("-")
    can_act = [
        position
        for position, action in zip(pos_order, first_round)
        if action.upper() != "F"
    ]

    for street in hand.get("streets", []):
        if "board" in street:
            street["board"] = re.sub(r"10", "T", street["board"])
        if "card" in street:
            street["card"] = re.sub(r"10", "T", street["card"])

        actions = street.get("actions")
        if isinstance(actions, str):
            model_token_string = actions
        elif isinstance(actions, list):
            tokens = []
            for action in actions:
                if isinstance(action, str):
                    tokens.append(action)
                    continue
                if not isinstance(action, dict):
                    continue
                code = str(action.get("action") or "").upper()
                if code in {"B", "BET", "R", "RAISE"}:
                    size = action.get("size")
                    code = f"R{float(size):g}" if size is not None else "R"
                elif code.startswith("B"):
                    code = "R" + code[1:]
                elif code in {"ALLIN", "ALL-IN", "SHOVE", "JAM"}:
                    size = action.get("size")
                    code = f"AI{float(size):g}" if size is not None else "AI"
                tokens.append(code)
            model_token_string = "-".join(tokens)
        else:
            continue
        source_tokens = _text_street_action_tokens(
            user_text,
            street.get("board") or street.get("card") or "",
        )
        # Raw shorthand can restore tokens the model omitted (H3870), but a
        # partial regex read must never truncate a fuller model extraction.
        source_count = len(source_tokens.split("-")) if source_tokens else 0
        model_count = len([t for t in model_token_string.split("-") if t])
        token_string = (
            source_tokens
            if source_tokens and source_count >= model_count
            else model_token_string
        )
        street["actions"] = _parse_street_actions_string(
            token_string, hand, active_positions=can_act
        )
        for action in street["actions"]:
            code = str(action.get("action") or "").upper()
            if code == "F" or code.startswith("AI"):
                position = action.get("position")
                can_act = [p for p in can_act if p != position]


def restore_text_hand(hand: dict | None, user_text: str, chat_id: int, logger) -> dict | None:
    """Combine explicit source details with model tokens before validation."""
    if not hand or not hand.get("hero_position") or not (hand.get("hero_hand") or hand.get("no_hero_hand")):
        return None
    if repaired := repair_text_hero_hand_literal(hand, user_text):
        logger.warning("[chat=%s] Restored explicit Hero hand from source text: %s", chat_id, repaired)
    normalize_text_action_tokens(hand, user_text)
    if not hand.get("preflop_actions"):
        return None

    # H3882. The c in "c bet strategy" is not a call at an unopened street.
    streets = hand.get("streets") or []
    actions = (streets[-1].get("actions") or []) if streets else []
    if (len(actions) == 1 and actions[0].get("action") == "C"
            and actions[0].get("position") == hand["hero_position"]
            and re.search(r"\bc[\s-]?bet\s+(?:strategy|range)\b", user_text, re.I)):
        streets[-1]["actions"] = []
        logger.info("[chat=%s] Interpreted c-bet strategy as a street-root range query", chat_id)
    restore_text_stacks(hand, user_text)
    fix_folded_players_guarded(hand, chat_id, logger)
    return hand


def text_looks_like_hand(user_text: str) -> bool:
    """Keep hand IDs and bare ICM stacks on the follow-up route."""
    t = user_text.lower()
    # Effective BB mentioned (e.g., "30bb", "有效 50bb", "effective 40")
    # Require word boundary + 1-3 digits so "H2672 BB" (hand id ref) doesn't
    # match as "2672 bb".
    has_bb = (
        bool(re.search(r"\b\d{1,3}\s*bb\b", t, re.I))
        or "有效" in t
        or "effective" in t
    )
    if has_bb:
        return True
    # Board cards (3+ cards with suits, e.g., "Js6h5s", "J♠6♥5♠")
    has_board = bool(
        re.search(
            r"[akqjt2-9][cdhs♠♥♦♣][akqjt2-9][cdhs♠♥♦♣][akqjt2-9][cdhs♠♥♦♣]", t
        )
    )
    if has_board:
        return True
    # Specific hand + action (e.g., "TT raise", "AKs open", "66 call").
    # Bare digit pairs without an s/o suffix are only valid as same-rank
    # pairs (22-99); otherwise tournament stack lists like "37,15,42"
    # get mistaken for hands.
    has_hand = bool(
        re.search(
            r"\b(?:"
            r"[akqjt][akqjt2-9][so]?"  # at least one face rank
            r"|22|33|44|55|66|77|88|99"  # numeric pair
            r"|[2-9][2-9][so]"  # numeric non-pair requires s/o
            r")\b",
            t,
        )
    )
    has_action = bool(
        re.search(
            r"\b(raise|call|fold|open|3bet|4bet|limp|all.?in|shove|jam)\b", t, re.I
        )
    ) or bool(re.search(r"(加注|跟注|棄牌|全下)", t))
    return has_hand and has_action


def repair_text_hero_hand_literal(hand: dict, user_text: str) -> str | None:
    """Restore explicit Hero cards or a class suffix lost by the parser.

    A standalone token such as ``kts`` is stronger evidence than the model's
    derived ``KTo``.  Keep the repair deliberately narrow: exactly one
    explicit suited/offsuit class must be present, and the model must agree
    on both ranks.  Multi-hand discussion and rank disagreements stay with
    the parser instead of being guessed here.
    Exact cards are read only from the opening line, before any board;
    opponent labels and multiple candidates prevent an automatic repair.
    """
    if hand.get("no_hero_hand"):
        return None
    parsed = str(hand.get("hero_hand") or "").strip()
    parsed_match = re.fullmatch(
        r"([2-9TJQKA])([2-9TJQKA])([so])?", parsed, re.I,
    )
    parsed_exact = re.fullmatch(
        r"([2-9TJQKA])[cdhs]([2-9TJQKA])[cdhs]", parsed, re.I,
    )
    rank_match = parsed_match or parsed_exact
    if not rank_match:
        return None
    parsed_ranks = rank_match.group(1).upper() + rank_match.group(2).upper()
    opening = (user_text or "").strip().split("\n", 1)[0]
    opening = re.split(
        r"\b(?:flop|turn|river|board)\b|翻牌|轉牌|河牌",
        opening, maxsplit=1, flags=re.I,
    )[0]
    exact_candidates = []
    for match in re.finditer(
        r"(?<![A-Za-z0-9])(?:[2-9TJQKA][cdhs]\s*){2,}(?![A-Za-z0-9])",
        opening, re.I,
    ):
        cards = re.findall(r"([2-9TJQKA])([cdhs])", match.group(), re.I)
        if len(cards) != 2:
            # Three or more consecutive cards mark the start of the board.
            break
        actors = re.findall(
            r"\b(hero|villain|opponent|UTG(?:\+[12])?|LJ|HJ|CO|BTN|SB|BB)\b|對手",
            opening[:match.start()], re.I,
        )
        actor = actors[-1].upper() if actors else None
        if actor is not None and actor not in {
            "HERO", str(hand.get("hero_position") or "").upper(),
        }:
            continue
        literal = "".join(rank.upper() + suit.lower() for rank, suit in cards)
        if literal[:2] == literal[2:]:
            continue
        exact_candidates.append(literal)
    if len(exact_candidates) == 1:
        literal = exact_candidates[0]
        if sorted(parsed_ranks) != sorted((literal[0], literal[2])):
            return None
        if parsed != literal:
            hand["hero_hand"] = literal
            return literal
        return None
    if exact_candidates:
        return None
    candidates = {
        match.group(1).upper() + match.group(2).upper() + match.group(3).lower()
        for match in re.finditer(
            r"(?<![A-Za-z0-9])([2-9TJQKA])([2-9TJQKA])([so])" r"(?![A-Za-z0-9])",
            user_text or "",
            re.I,
        )
    }
    if len(candidates) != 1:
        return None
    literal = next(iter(candidates))
    parsed_match = re.fullmatch(
        r"([2-9TJQKA])([2-9TJQKA])([so])",
        parsed,
        re.I,
    )
    if not parsed_match:
        return None
    parsed_ranks = parsed_match.group(1).upper() + parsed_match.group(2).upper()
    if parsed_ranks != literal[:2] or parsed == literal:
        return None
    hand["hero_hand"] = literal
    return literal
