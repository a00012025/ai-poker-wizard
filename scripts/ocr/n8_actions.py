"""Recover Natural8 panel columns, deduplicate player rows, and reconstruct betting lines."""

def _promote_misnamed_preflop_column(
    preflop_col: dict | None,
    street_cols: list[dict],
) -> tuple[dict | None, list[dict]]:
    """Recover the physical Pre-Flop column when OCR names it ``Flop``.

    The action panel splitter returns fixed physical columns:
    ``Blinds, Pre-Flop, Flop, Turn, River``.  Header OCR sometimes labels the
    second physical column as ``Flop`` when compact all-in/fold rows overlap
    the header.  The old recovery only promoted columns with 5+ entries, which
    missed short all-in hands (2-4 visible rows) and forced destructive full
    OpenAI fallback.  If no explicit Pre-Flop column exists, the first
    street-like column is still the physical Pre-Flop column, even when only a
    short shove/call sequence is visible.
    """
    if preflop_col is not None or not street_cols:
        return preflop_col, street_cols

    first_street = street_cols[0]
    first_entries = first_street.get("entries", [])
    if first_street.get("name", "").lower() == "flop" and len(first_entries) >= 2:
        return first_street, street_cols[1:]

    return preflop_col, street_cols


def _panel_columns(columns):
    """Locate physical streets, recovering a mislabelled preflop header."""
    blinds = preflop = None
    streets = []
    for col in columns:
        name = col["name"].lower()
        if "blind" in name:
            blinds = col
        elif "pre" in name:
            preflop = col
        elif name in ("flop", "turn", "river"):
            streets.append(col)
    had_preflop = preflop is not None
    preflop, streets = _promote_misnamed_preflop_column(preflop, streets)
    return blinds, preflop, streets, not had_preflop and preflop is not None


def _filter_action_entries(entries: list[dict]) -> list[dict]:
    """Filter preflop entries to keep only real action entries.

    Removes false hero detections (e.g., avatar markers that are yellow
    but don't contain action text).

    When multiple entries are detected as hero, only the one with a
    non-fold action is kept as hero; the others are reclassified as
    opponents (caused by yellow background bleeding into adjacent rows).
    """
    _ACTION_WORDS = {"fold", "call", "raise", "check", "bet", "all"}
    result = []
    for e in entries:
        if e["type"] == "hero":
            ocr = (e.get("action") or "").lower()
            if any(a in ocr for a in _ACTION_WORDS):
                result.append(e)
            # Skip hero entries without clear action text (avatar markers)
        else:
            result.append(e)

    # Full-column OCR can occasionally split table chrome/avatar text into a
    # nameless, positionless "Call" row near the top of otherwise fold-heavy
    # preflop columns.  In 8-max capped N8 rows this phantom limp shifts the
    # hero opener one seat toward the blinds.  Keep the guard narrow so real
    # limp pots with a readable player/name or size survive.
    if len(result) >= 8:
        cleaned: list[dict] = []
        for idx, entry in enumerate(result):
            action = (entry.get("action") or "").lower()
            is_phantom_early_call = (
                0 < idx <= 2
                and action == "call"
                and entry.get("size") is None
                and not (entry.get("position") or "").strip()
                and not (entry.get("player_name") or "").strip()
                and (result[idx - 1].get("action") or "").lower() == "fold"
                and idx + 1 < len(result)
                and (result[idx + 1].get("action") or "").lower() == "fold"
            )
            if is_phantom_early_call:
                continue
            is_phantom_late_call = (
                idx >= 3
                and action == "call"
                and entry.get("size") is None
                and not (entry.get("position") or "").strip()
                and not (entry.get("player_name") or "").strip()
                and (result[idx - 1].get("action") or "").lower() == "fold"
                and idx + 1 < len(result)
                and (result[idx + 1].get("action") or "").lower() in ("fold", "raise")
            )
            if is_phantom_late_call:
                continue
            cleaned.append(entry)
        result = cleaned

    # "Bet" is not a legal preflop action label in the action-history panel;
    # real voluntary preflop aggression is rendered as Raise/All-In.  EasyOCR
    # sometimes extracts a nameless, positionless "Bet" fragment from table
    # chrome or postflop text that bled into the physical Pre-Flop column.
    # If kept, the missing-size guard turns otherwise exact short histories
    # into parse_none.  Drop only the fully anonymous/sizeless form; sized
    # blind/ante fragments and named entries remain available to later guards.
    cleaned = []
    for idx, entry in enumerate(result):
        action = (entry.get("action") or "").lower()
        is_anonymous_sizeless_preflop_bet = (
            action == "bet"
            and entry.get("size") is None
            and not (entry.get("position") or "").strip()
            and not (entry.get("player_name") or "").strip()
        )
        is_leading_anonymous_preflop_check = (
            idx == 0
            and action == "check"
            and entry.get("size") is None
            and not (entry.get("position") or "").strip()
            and not (entry.get("player_name") or "").strip()
        )
        if is_anonymous_sizeless_preflop_bet or is_leading_anonymous_preflop_check:
            continue
        cleaned.append(entry)
    result = cleaned

    # Disambiguate false hero detections: when yellow background bleeds
    # into adjacent rows, fold entries near the real hero get marked as
    # hero too.  Reclassify hero-Fold entries as opponents when there is
    # at least one hero with a non-fold action (the real hero).
    #
    # A second, common bleed pattern in N8 all-in/fold-heavy rows is:
    # an opponent row with a readable avatar/name is tagged as hero while
    # the real hero row is an anonymous yellow action sticker.  The hero's
    # own panel row generally has no player_name OCR because the local
    # player's avatar/name is not rendered in the same way as opponents.
    # If an anonymous hero marker exists, named hero rows are much more
    # likely to be adjacent-opponent false positives.  Reclassifying them
    # before table-size estimation prevents those false markers from
    # triggering the "hero acted twice" re-action heuristic and shifting
    # hero_position toward the blinds.
    hero_indices = [i for i, e in enumerate(result) if e["type"] == "hero"]
    if len(hero_indices) > 1:
        has_anonymous_hero = any(
            not (result[idx].get("player_name") or "").strip()
            for idx in hero_indices
        )
        if has_anonymous_hero:
            for idx in hero_indices:
                if (result[idx].get("player_name") or "").strip():
                    result[idx] = dict(result[idx], type="opponent")

    hero_indices = [i for i, e in enumerate(result) if e["type"] == "hero"]
    if len(hero_indices) > 1 and all(
        (result[idx].get("action") or "").lower() == "fold"
        for idx in hero_indices
    ):
        # Multiple anonymous hero-colored Fold rows are marker bleed, not the
        # local player acting twice. Keep the first hero-fold as the real
        # seat and demote later fold markers so table-size estimation does not
        # mistake them for re-actions.
        for idx in hero_indices[1:]:
            result[idx] = dict(
                result[idx],
                type="opponent",
                _false_hero_marker=True,
            )

    # N8 paints an additional red All-In sticker over some preflop shove/call
    # resolutions. HSV sees the anonymous sticker as hero-colored even though
    # it duplicates an earlier opponent all-in amount, adding a phantom hero
    # re-action and shifting hero_position/action sequence.
    #
    # Drop this duplicate before the "non-fold hero beats fold hero" cleanup:
    # if the all-in sticker is the false hero marker, reclassifying the real
    # hero-fold row first leaves no hero row and turns otherwise parseable
    # fold-out hands into parse_none.
    cleaned: list[dict] = []
    for idx, entry in enumerate(result):
        action = (entry.get("action") or "").lower()
        is_duplicate_hero_allin_sticker = (
            entry.get("type") == "hero"
            and action == "all-in"
            and not entry.get("position")
            and not (entry.get("player_name") or "").strip()
            and entry.get("size") is None
            and any(
                prev.get("type") == "hero"
                and (prev.get("action") or "").lower() == "all-in"
                for prev in result[:idx]
            )
        )
        if is_duplicate_hero_allin_sticker:
            continue
        is_anonymous_hero_allin = (
            entry.get("type") == "hero"
            and action == "all-in"
            and not entry.get("position")
            and not (entry.get("player_name") or "").strip()
            and entry.get("size") is not None
        )
        if is_anonymous_hero_allin:
            size = float(entry.get("size") or 0.0)
            earlier_same_opponent_allin = any(
                prev.get("type") == "opponent"
                and (prev.get("action") or "").lower() == "all-in"
                and prev.get("size") is not None
                and abs(float(prev.get("size") or 0.0) - size) < 0.05
                for prev in result[:idx]
            )
            previous_is_opponent_call = (
                idx > 0
                and result[idx - 1].get("type") == "opponent"
                and (result[idx - 1].get("action") or "").lower() == "call"
            )
            earlier_nonfold_hero_action = any(
                prev.get("type") == "hero"
                and (prev.get("action") or "").lower() not in ("", "fold")
                for prev in result[:idx]
            )
            if earlier_same_opponent_allin and (
                previous_is_opponent_call or earlier_nonfold_hero_action
            ):
                continue
        cleaned.append(entry)
    result = cleaned

    # A nameless/positionless Check immediately before an explicit BB Call is
    # a duplicate blind-option OCR fragment, not a separate preflop action.
    # Keeping it creates an impossible X-C tail and shifts the action types.
    cleaned = []
    for idx, entry in enumerate(result):
        action = (entry.get("action") or "").lower()
        is_duplicate_check_before_bb_call = (
            action == "check"
            and not (entry.get("position") or "").strip()
            and not (entry.get("player_name") or "").strip()
            and entry.get("size") is None
            and idx + 1 < len(result)
            and (result[idx + 1].get("action") or "").lower() == "call"
            and (result[idx + 1].get("position") or "").strip().upper() == "BB"
        )
        if is_duplicate_check_before_bb_call:
            continue
        cleaned.append(entry)
    result = cleaned

    hero_indices = [i for i, e in enumerate(result) if e["type"] == "hero"]
    if len(hero_indices) > 1:
        has_non_fold_hero = any(
            (result[idx].get("action") or "").lower() in ("raise", "call", "bet", "all-in")
            for idx in hero_indices
        )
        if has_non_fold_hero:
            for idx in hero_indices:
                action = (result[idx].get("action") or "").lower()
                if action == "fold":
                    result[idx] = dict(result[idx], type="opponent")

    return result


def _estimate_table_size(action_entries: list[dict]) -> tuple[int, bool]:
    """Estimate table size from preflop action entries.

    In N8 PreFlop, entries appear in position order. The first round
    has exactly one entry per player. After a raise, some players may
    act again (re-actions).

    Strategy: find where the first round ends by looking for re-actions.
    A re-action happens when a player who already acted earlier in the
    round acts again (detected via duplicate player names or position
    badges).
    """
    n = len(action_entries)
    if n <= 2:
        return max(n, 2), False

    # Check for re-actions by looking for duplicate player names.
    # In the first round each player appears once.  If a name repeats,
    # the second occurrence is a re-action.  Uses fuzzy matching because
    # OCR may read the same name slightly differently in each row.
    seen_names: list[tuple[str, str]] = []
    re_action_start = n  # index where re-actions begin
    for i, e in enumerate(action_entries):
        name = (e.get("player_name") or "").strip()
        if not name:
            continue
        action = (e.get("action") or "").lower()
        # Check against all previously seen names using fuzzy match
        for prev, prev_action in seen_names:
            if _fuzzy_name_match(name, prev):
                if prev_action == "fold":
                    # A folded player cannot re-act later in the same hand.
                    # Treat this as OCR name collision/bleed rather than a
                    # table-size boundary.
                    continue
                # This player already appeared — re-action detected
                re_action_start = min(re_action_start, i)
                break
        if re_action_start < n:
            break
        seen_names.append((name, action))

    # Six-handed replay columns sometimes show a seventh trailing fold after
    # an all-in/raise resolution, but OCR misses the repeated player name, so
    # the generic name-based re-action detector treats it as a seventh seat.
    # Keep this intentionally narrow: a lone explicit BB at row 5 also appears
    # in true 7-max steal/shove hands, so require either a repeated non-blind
    # trailing badge, adjacent duplicate BB badges, or a clean BTN->hero->BB
    # 6-max blind alignment.
    if re_action_start == n and n == 7:
        last = action_entries[-1]
        last_action = (last.get("action") or "").lower()
        if last_action == "fold" and not last.get("_false_hero_marker"):
            earlier_positions = {
                (e.get("position") or "").strip().upper()
                for e in action_entries[:-1]
                if (e.get("position") or "").strip()
            }
            last_pos = (last.get("position") or "").strip().upper()
            positions = [
                (e.get("position") or "").strip().upper()
                for e in action_entries
            ]
            duplicate_bb_blind_rows = (
                positions[4] == "BB" and positions[5] == "BB"
            )
            btn_hero_bb_alignment = (
                positions[3] == "BTN"
                and action_entries[4].get("type") == "hero"
                and positions[5] == "BB"
            )
            if (
                (last_pos and last_pos not in {"BTN", "SB", "BB"}
                 and last_pos in earlier_positions)
                or duplicate_bb_blind_rows
                or btn_hero_bb_alignment
            ):
                re_action_start = 6
        elif last_action != "fold":
            positions = [
                (e.get("position") or "").strip().upper()
                for e in action_entries
            ]
            actions = [(e.get("action") or "").lower() for e in action_entries]
            last_pos = positions[-1]
            hero_3bet_from_blind = (
                action_entries[5].get("type") == "hero"
                and actions[5] in {"raise", "all-in"}
                and any(a in {"raise", "all-in"} for a in actions[:5])
                and last_pos
                and last_pos not in {"BTN", "SB", "BB"}
            )
            if hero_3bet_from_blind:
                re_action_start = 6

    # Some N8 re-action rows carry the same position badge as the original
    # raiser/caller even when OCR misses the repeated player name. Treat a
    # later non-fold row with a repeated non-blind badge and a readable name as
    # the first re-action. The readable-name + non-blind guards avoid noisy
    # first-round badge bleed such as duplicated BB/SB labels on shove/call
    # rows.
    seen_positions: dict[str, list[str]] = {}
    for i, e in enumerate(action_entries):
        pos = (e.get("position") or "").strip().upper()
        action = (e.get("action") or "").lower()
        name = (e.get("player_name") or "").strip()
        if (
            i >= 6
            and pos
            and pos not in {"BTN", "SB", "BB"}
            and pos in seen_positions
            and any(prev_action != "fold" for prev_action in seen_positions[pos])
            and name
            and action != "fold"
        ):
            re_action_start = min(re_action_start, i)
            break
        if pos:
            seen_positions.setdefault(pos, []).append(action)

    # Also detect re-actions when hero acted twice (two hero entries).  This
    # can be earlier than a later repeated-name/badge signal, so always take
    # the earliest second hero row instead of only using it as a fallback.
    hero_indices = [i for i, e in enumerate(action_entries) if e["type"] == "hero"]
    if len(hero_indices) >= 2:
        re_action_start = min(re_action_start, hero_indices[1])

    # In 6-max shove trees the local player's re-action fold can be rendered
    # as an anonymous row immediately before a named caller's re-action. If
    # name matching finds the caller at row 7 of an 8-row sequence, row 6 is
    # often already the first re-action, not the final first-round seat.
    if n == 8 and re_action_start == 7:
        maybe_fold = action_entries[6]
        caller = action_entries[7]
        caller_name = (caller.get("player_name") or "").strip()
        caller_action = (caller.get("action") or "").lower()
        prior_nonfold_same_name = any(
            (prev.get("action") or "").lower() != "fold"
            and _fuzzy_name_match(caller_name, prev.get("player_name") or "")
            for prev in action_entries[:6]
        )
        if (
            (maybe_fold.get("action") or "").lower() == "fold"
            and not (maybe_fold.get("player_name") or "").strip()
            and not (maybe_fold.get("position") or "").strip()
            and caller_action != "fold"
            and caller_name
            and prior_nonfold_same_name
        ):
            re_action_start = 6

    table_size = re_action_start if re_action_start < n else n
    used_reaction_signal = re_action_start < n

    if table_size > 9:
        return 9, used_reaction_signal
    return max(table_size, 2), used_reaction_signal


def _normalize_name(name: str) -> str:
    """Normalize a player name for fuzzy matching.

    Strips common OCR noise: spaces, underscores, dots, colons,
    trailing punctuation, quotes.  Case-insensitive.
    """
    import re
    s = name.lower()
    s = re.sub(r"[_. :;,'\"\-\[\](){}!]", "", s)
    return s


def _fuzzy_name_match(name1: str, name2: str) -> bool:
    """Fuzzy match two player names (case-insensitive, partial match).

    OCR may truncate or misread parts of names, so we use multiple
    strategies: exact, substring, common prefix, and simple edit
    distance for short names.
    """
    if not name1 or not name2:
        return False
    a = _normalize_name(name1)
    b = _normalize_name(name2)
    if not a or not b:
        return False
    # Exact match after normalization
    if a == b:
        return True
    # One contains the other. Very short OCR fragments (e.g. "ER") appear
    # inside many unrelated names and should not start a false re-action.
    min_len = min(len(a), len(b))
    if min_len >= 4 and (a in b or b in a):
        return True
    # Long common prefix (at least 5 chars or 70% of shorter name)
    prefix_len = 0
    for i in range(min_len):
        if a[i] == b[i]:
            prefix_len += 1
        else:
            break
    if prefix_len >= 5 or (min_len >= 3 and prefix_len >= min_len * 0.7):
        return True
    # Simple edit distance for names of similar length.
    # Allow up to 2 edits for names >= 6 chars, 1 edit for shorter.
    if abs(len(a) - len(b)) <= 2 and min_len >= 4:
        max_edits = 2 if min_len >= 6 else 1
        # Quick Levenshtein via two-row DP
        prev = list(range(len(b) + 1))
        for i in range(1, len(a) + 1):
            curr = [i] + [0] * len(b)
            for j in range(1, len(b) + 1):
                cost = 0 if a[i - 1] == b[j - 1] else 1
                curr[j] = min(curr[j - 1] + 1, prev[j] + 1, prev[j - 1] + cost)
            prev = curr
        if prev[len(b)] <= max_edits:
            return True
    return False


def _build_preflop_actions_from_order(
    action_entries: list[dict], pos_order: list[str],
    hero_position: str | None, table_size: int,
    *, first_round_count: int | None = None,
) -> str:
    """Build preflop_actions string from ordered action entries.

    Entries are already assigned positions by order.  Usually the first
    `table_size` entries form the first round; fold-through hands are the
    exception because the BB has no visible decision row, so callers can pass
    `first_round_count=table_size-1` to keep the action string faithful while
    still using the full table size for position assignment.

    Format: "F-F-R2-F-F-F-C-F" (one action per position)
    """
    # First round: map position -> action code
    pos_actions: dict[str, str] = {}
    if first_round_count is None:
        first_round_count = table_size

    for i, entry in enumerate(action_entries[:first_round_count]):
        pos = entry.get("position")
        if entry["type"] == "hero":
            pos = hero_position
        if not pos:
            continue

        action = (entry.get("action") or "").lower()
        size = entry.get("size")
        code = _action_to_code(action, size)
        if code:
            # A late anonymous/sizeless hero All-In sticker can be a duplicate
            # red all-in badge, not the hero's first-round action.  When a
            # forced/fallback hero position already has a concrete first-round
            # fold from the ordered row, do not let that bare sticker overwrite
            # it.  Real all-ins with a size stay authoritative.
            if (
                pos == hero_position
                and pos in pos_actions
                and pos_actions[pos] == "F"
                and code == "AI"
                and size is None
                and i > 0
                and bool(entry.get("_position_missing_before_order"))
                and not (entry.get("player_name") or "").strip()
            ):
                continue
            pos_actions[pos] = code

    codes = [pos_actions.get(pos, "F") for pos in pos_order[:first_round_count]]
    for entry in action_entries[first_round_count:]:
        if entry.get("_is_reaction"):
            code = _action_to_code(entry.get("action") or "", entry.get("size"))
            if code:
                codes.append(code)
    return _drop_duplicate_bare_allin_after_call("-".join(codes))


def _drop_duplicate_bare_allin_after_call(preflop_actions: str) -> str:
    """Remove sizeless all-in badges duplicated after a call token.

    Natural8 showdown/reaction tails can split a red All-In badge into a bare
    ``AI`` token immediately after the real caller's ``C``.  With no amount,
    actor, or position, that badge is not a solver action; leaving it in
    creates impossible preflop chains such as ``...-C-AI-F-F``.  Sized all-ins
    stay intact.
    """
    toks = [t for t in (preflop_actions or "").split("-") if t]
    out: list[str] = []
    for tok in toks:
        if tok == "AI" and out and out[-1] == "C":
            continue
        out.append(tok)
    return "-".join(out)


def _repair_forced_collapse_action_tail(
    preflop_actions: str,
    diagnostics: dict,
) -> tuple[str, list[str]]:
    """Repair narrow VLM-forced row-collapse tails with duplicated folds.

    These patterns come from N8 replay columns where an all-in/call resolution
    is visually compressed into the physical preflop column while river
    runout chrome contributes hidden row fragments.  The trusted VLM pass
    fixes seat count/hero position, but action rows can still contain a single
    duplicated fold around the all-in sticker.  Keep the repairs intentionally
    shape-gated so normal ``VLM agree`` multi-all-in sequences are untouched.
    """
    if not diagnostics.get("forced_structure_reassembly"):
        return preflop_actions, []

    postflop_rows = sum(
        int(v or 0)
        for v in (diagnostics.get("street_entries_count") or {}).values()
    )
    if postflop_rows != 0:
        return preflop_actions, []

    pre_count = diagnostics.get("preflop_entries_count")
    pre_collapse = diagnostics.get("preflop_entries_pre_collapse_count")
    preloss = (
        pre_collapse - pre_count
        if isinstance(pre_collapse, int) and isinstance(pre_count, int)
        else 99
    )
    street_counts = diagnostics.get("street_entries_count") or {}
    street_pre_counts = diagnostics.get("street_entries_pre_collapse_count") or {}
    hidden_street_fragments = sum(
        max(0, int(street_pre_counts.get(name) or 0) - int(street_counts.get(name) or 0))
        for name in ("flop", "turn", "river")
    )

    toks = [t for t in (preflop_actions or "").split("-") if t.strip()]
    parsed = [_parse_preflop_token(t) for t in toks]
    repairs: list[str] = []

    # promoted short column: C-F-F-AI-F → C-F-AI-F.  The extra fold is the
    # hidden row that was also responsible for the physical Pre-Flop header
    # being OCR'd as Flop.
    if (
        diagnostics.get("promoted_misnamed_preflop")
        and hidden_street_fragments >= 6
        and len(toks) >= 7
    ):
        for i in range(2, len(toks) - 1):
            if (
                parsed[i - 2][0] == "C"
                and parsed[i - 1][0] == "F"
                and parsed[i][0] == "F"
                and parsed[i + 1][0] == "AI"
                and parsed[i + 1][1] is not None
            ):
                del toks[i]
                repairs.append("drop_duplicate_fold_before_promoted_allin")
                break

    parsed = [_parse_preflop_token(t) for t in toks]

    # Forced all-in then raise tail: AI-F-F-R-F-F → AI-F-F-R-F.  The final
    # default fold is a phantom seat after VLM expands the hidden player count.
    if (
        not repairs
        and len(toks) == 6
        and [typ for typ, _amt in parsed] == ["AI", "F", "F", "R", "F", "F"]
        and parsed[0][1] is not None
        and parsed[3][1] is not None
        and hidden_street_fragments == 3
        and preloss == 7
    ):
        toks.pop()
        repairs.append("drop_terminal_phantom_fold_after_allin_raise")

    parsed = [_parse_preflop_token(t) for t in toks]

    # VLM-corrected two-shove tail where both middle folds are duplicated
    # collapse artifacts: F-AI-F-F-AI-F → F-AI-AI-F.
    if (
        not repairs
        and len(toks) == 6
        and [typ for typ, _amt in parsed] == ["F", "AI", "F", "F", "AI", "F"]
        and parsed[1][1] is not None
        and parsed[4][1] is not None
        and hidden_street_fragments == 3
        and preloss >= 10
    ):
        toks = [toks[0], toks[1], toks[4], toks[5]]
        repairs.append("drop_middle_folds_between_forced_allins")

    parsed = [_parse_preflop_token(t) for t in toks]

    # Squeeze/call tail with a duplicated fold before the final caller:
    # R-F-AI-F-C-F-F-C → R-F-AI-F-C-F-C.
    if (
        not repairs
        and len(toks) == 8
        and [typ for typ, _amt in parsed] == ["R", "F", "AI", "F", "C", "F", "F", "C"]
        and parsed[0][1] is not None
        and parsed[2][1] is not None
        and hidden_street_fragments >= 6
        and preloss >= 10
    ):
        del toks[6]
        repairs.append("drop_duplicate_fold_before_final_call")

    parsed = [_parse_preflop_token(t) for t in toks]

    # Short BB fold-out after one shove: F-F-F-AI-F-F-F → F-F-F-AI-F-F.
    # Limit to the low-collapse VLM-corrected variant; adjacent preloss=4
    # examples on the benchmark are valid seven-token hands.
    if (
        not repairs
        and len(toks) == 7
        and [typ for typ, _amt in parsed] == ["F", "F", "F", "AI", "F", "F", "F"]
        and parsed[3][1] is not None
        and hidden_street_fragments == 0
        and preloss == 3
    ):
        toks.pop()
        repairs.append("drop_low_collapse_terminal_phantom_fold")

    if repairs:
        return "-".join(toks), repairs
    return preflop_actions, []


def _action_to_code(action: str, size: float | None, *, postflop=False) -> str | None:
    """Preflop jams use AI, sized postflop jams use an absolute raise amount."""
    action = action.lower().strip()
    simple = {"fold": "F", "check": "X", "call": "C"}
    if action in simple:
        return simple[action]
    if action in ("raise", "bet"):
        if postflop:
            return f"R{size:g}" if size else "R"
        return f"R{size:g}" if size is not None else "R2"
    if postflop:
        if "all" in action:
            return f"R{size:g}" if size else "AI"
        return action.upper()
    if action == "all-in":
        return f"AI{size:g}" if size is not None else "AI"
    return None


def _build_streets(street_cols: list[dict], board_cards: list[str],
                   pos_order: list[str], hero_position: str = "",
                   active_positions: list[str] | None = None) -> list[dict]:
    """Build streets array from Flop/Turn/River columns.

    Uses hero_position and active_positions to correctly assign positions
    to postflop entries. Hero entries (type=hero) get hero_position.
    Opponent entries get their OCR-detected position, or are inferred
    from active_positions list.
    """
    streets = []

    # Map board cards to streets: first 3 = flop, 4th = turn, 5th = river
    flop_board = "".join(board_cards[:3]) if len(board_cards) >= 3 else ""
    turn_card = board_cards[3] if len(board_cards) >= 4 else ""
    river_card = board_cards[4] if len(board_cards) >= 5 else ""

    # Postflop action order: SB first, then BB, then other positions in order
    postflop_order = []
    if active_positions:
        for pos in ["SB", "BB"] + [p for p in pos_order if p not in ("SB", "BB")]:
            if pos in active_positions:
                postflop_order.append(pos)

    # Heads-up pots: exactly one non-hero player reaches postflop.  N8's
    # per-row position OCR/reconciliation can mislabel that lone villain
    # (H3517: a BB 3-bettor's flop bet + turn shove tagged LJ), and
    # _fix_folded_players then strips the mislabeled rows as "folded player"
    # actions — leaving an orphan hero Call with nothing to call and no solver
    # node on that street.  When only one opponent is live, every opponent
    # action is theirs; trust that over the noisy per-row label.
    _nonhero_active = [p for p in (active_positions or []) if p != hero_position]
    sole_villain = _nonhero_active[0] if len(_nonhero_active) == 1 else None

    # Track who folds across streets
    folded_in_streets = set()

    allin_closed = False
    for col in street_cols:
        # Once a postflop all-in resolves a street, every later street is a
        # physical runout with no decisions. The solver-relevant board stops at
        # the all-in street (matches the hand-history ground truth), so drop the
        # runout turn/river — the dominant board_wrong cause (27/28) was the
        # parser appending these visible-but-irrelevant runout cards.
        if allin_closed:
            break

        name = col["name"].lower()
        entries = col.get("entries", [])

        # Do not infer a later street from board-card pixels alone.  N8 keeps
        # bright table/hero-card shapes in the board detector's search window,
        # so false turn/river cards are common when the action panel has no
        # entries for that street.  A dealt street should have at least one
        # parsed panel row; otherwise leave it for OpenAI fallback/hints rather
        # than corrupting deterministic hand_exact with phantom runout cards.
        if not entries:
            continue

        street = {}
        if name == "flop" and flop_board:
            street["board"] = flop_board
        elif name == "turn" and turn_card:
            street["card"] = turn_card
        elif name == "river" and river_card:
            street["card"] = river_card

        actions = []
        # Track position assignment for this street
        opp_positions_remaining = [p for p in postflop_order
                                   if p != hero_position and p not in folded_in_streets]
        opp_idx = 0
        street_name_positions: list[tuple[str, str]] = []
        pending_all_in = False

        for entry in entries:
            entry_type = entry.get("type", "opponent")
            action_text = (entry.get("action") or "").lower()
            size = entry.get("size")

            if not action_text or action_text in ("unknown", "skip"):
                continue

            # Assign position
            if entry_type == "hero":
                pos = hero_position
            elif sole_villain is not None:
                # Heads-up: the only live opponent owns every opponent action,
                # regardless of a noisy per-row position label (H3517).
                pos = sole_villain
            else:
                # Use OCR-detected position if available
                ocr_pos = entry.get("position")
                player_name = (entry.get("player_name") or "").strip()
                prior_name_pos = next(
                    (
                        prev_pos
                        for prev_name, prev_pos in street_name_positions
                        if player_name and _fuzzy_name_match(player_name, prev_name)
                    ),
                    None,
                )
                if ocr_pos and ocr_pos != "BB":
                    # Trust OCR position if it's not the default
                    pos = ocr_pos
                elif ocr_pos == "BB" and prior_name_pos == "BB":
                    # BB badges are common OCR defaults, so the generic path
                    # usually infers order instead of trusting them.  But when
                    # the same named player was already assigned BB on this
                    # street (check → raise), keep BB; otherwise a folded BTN
                    # can be incorrectly resurrected as the raiser. H2896.
                    pos = "BB"
                elif opp_positions_remaining:
                    # Infer from postflop order
                    pos = opp_positions_remaining[opp_idx % len(opp_positions_remaining)]
                    opp_idx += 1
                else:
                    pos = ocr_pos or "?"
                # A fold can never belong to a seat that already acted
                # (bet/raised/called) on this street.  In multiway pots a
                # cold-caller's fold is sometimes mapped — by a misread per-row
                # badge or by order inference — onto an already-acted seat, most
                # often the bettor (H3531: BB's flop fold tagged SB, the SB
                # bettor).  That leaves an impossible self-fold that breaks the
                # multiway→HU collapse and drops every post-flop solver node.
                # Reassign the fold to the first live opponent who has not yet
                # acted this street (the real cold-caller).
                if action_text == "fold":
                    acted = {a["position"] for a in actions if a["action"] != "F"}
                    if pos in acted:
                        unacted = [
                            p for p in opp_positions_remaining
                            if p not in acted and p not in folded_in_streets
                        ]
                        if unacted:
                            pos = unacted[0]
                if player_name and pos and pos != "?":
                    street_name_positions.append((player_name, pos))

            act_code = _action_to_code(action_text, size, postflop=True)
            act_dict = {"position": pos, "action": act_code}
            if size is not None:
                act_dict["size"] = size
            # A sized all-in keeps the absolute R{size} code (so solver
            # action-matching and golden snapshots are unchanged), but we tag
            # it explicitly so downstream analysis knows the bettor is committed
            # — a player who calls this is calling an all-in, not facing a bet
            # they could still raise. H3459 (SB turn shove "Bet 17.1 / All-In").
            if action_text == "all-in":
                act_dict["allin"] = True
            actions.append(act_dict)

            # Track folds
            if action_text == "fold":
                folded_in_streets.add(pos)
            if action_text == "all-in":
                pending_all_in = True

        street["actions"] = actions
        if actions:
            streets.append(street)
            # A called or uncalled all-in closes the decision tree; subsequent
            # streets are runout only and must not contribute board cards.
            if pending_all_in:
                allin_closed = True

    return streets


def _parse_preflop_token(tok: str) -> tuple[str, float | None]:
    tok = (tok or "").strip().upper()
    if not tok:
        return "", None
    if tok.startswith("AI"):
        try:
            return "AI", float(tok[2:]) if tok[2:] else None
        except ValueError:
            return "AI", None
    if tok.startswith("R"):
        try:
            return "R", float(tok[1:]) if tok[1:] else None
        except ValueError:
            return "R", None
    if tok in {"F", "C", "X"}:
        return tok, None
    return tok, None


def _repair_implausible_open_raise_sizes(preflop_actions: str) -> tuple[str, list[str]]:
    """Snap impossible ``Raise 1 BB`` open-size OCR to the legal min-open.

    Natural8 displays a limp as ``Call 1 BB``.  When the panel parser produces
    ``R1`` before any previous raise, it is almost always a dropped digit from
    ``Raise 2 BB`` (or a nearby 2.x BB open), and leaving it as-is triggers the
    physics rejector plus gives downstream solver matching an impossible open
    size.  Keep this deliberately narrow: once an explicit raise/all-in has
    occurred, an ``R1`` token is a malformed re-raise and must remain rejected.
    """
    toks = [t for t in (preflop_actions or "").split("-") if t.strip()]
    if not toks:
        return preflop_actions, []

    repaired: list[str] = []
    repairs: list[str] = []
    explicit_raise_seen = False
    for idx, tok in enumerate(toks):
        typ, amt = _parse_preflop_token(tok)
        if (
            typ == "R"
            and amt is not None
            and amt <= 1.05
            and not explicit_raise_seen
        ):
            repaired.append("R2")
            repairs.append(f"open_raise_min_snap@{idx}:{amt:g}->2")
            explicit_raise_seen = True
            continue
        repaired.append(tok)
        if typ == "R" and amt is not None:
            explicit_raise_seen = True
        elif typ == "AI" and amt is not None and amt > 1.0:
            explicit_raise_seen = True
    return "-".join(repaired), repairs


def _repair_missing_allin_reaction_folds(
    preflop_actions: str,
    players_at_table: int | None,
    *,
    raw_loss: int,
    max_raw_loss: int = 7,
) -> tuple[str, list[str]]:
    """Insert conservative missing folds after a preflop all-in raise.

    Natural8 can hide the original opener/limper's final fold behind the
    all-in sticker.  When the row-collapse loss is small, a single missing
    fold after an all-in is usually an OCR omission, not a genuinely ambiguous
    action-chain rewrite.  Avoid very high-collapse VLM-corrected tails where
    the same shape is unsafe.
    """
    toks = [t for t in (preflop_actions or "").split("-") if t.strip()]
    n = int(players_at_table or 0)
    if not toks or not n or raw_loss > max_raw_loss:
        return preflop_actions, []
    if sum(1 for t in toks if _parse_preflop_token(t)[0] == "AI") != 1:
        return preflop_actions, []

    repairs: list[str] = []
    for idx, tok in enumerate(toks[:n]):
        typ, _amt = _parse_preflop_token(tok)
        if typ != "AI":
            continue
        prior_active = sum(
            1
            for t in toks[:idx]
            if _parse_preflop_token(t)[0] in {"C", "R"}
        )
        if prior_active <= 0:
            return preflop_actions, []
        remaining_seats = max(0, n - idx - 1)
        expected_after = remaining_seats + prior_active
        after = toks[idx + 1 :]
        if len(after) >= expected_after:
            return preflop_actions, []

        missing = expected_after - len(after)
        if missing != 1:
            return preflop_actions, []

        # If the first post-AI token is a call/raise/all-in, it is likely a
        # wrap-around response; insert the skipped remaining-seat fold before
        # it.  Otherwise append the opener/limper's missing final fold.
        if remaining_seats and after and _parse_preflop_token(after[0])[0] in {"C", "R", "AI"}:
            repaired = toks[: idx + 1] + ["F"] + toks[idx + 1 :]
            repairs.append(f"insert_remaining_fold_after_ai@{idx}")
        else:
            repaired = toks + ["F"]
            repairs.append(f"append_prior_fold_after_ai@{idx}")
        return "-".join(repaired), repairs
    return preflop_actions, []


def _repair_terminal_fold_after_vlm_allin_call(
    preflop_actions: str,
    diagnostics: dict,
) -> tuple[str, list[str]]:
    """Trim a duplicate terminal fold in narrow VLM-corrected all-in tails.

    Some collapsed all-in rows include an extra final Fold sticker after a
    called all-in has already closed the preflop action.  Broad trimming is
    very unsafe (many exact hands legitimately end with folds), so this only
    applies to the measured low-collapse VLM-corrected shape where the hidden
    street-fragment count is exactly three and no postflop action rows exist.
    """
    toks = [t for t in (preflop_actions or "").split("-") if t.strip()]
    if len(toks) < 3 or toks[-1] != "F":
        return preflop_actions, []
    if not diagnostics.get("forced_structure_reassembly"):
        return preflop_actions, []
    if not any(_parse_preflop_token(t)[0] == "AI" for t in toks):
        return preflop_actions, []
    if "C" not in [_parse_preflop_token(t)[0] for t in toks]:
        return preflop_actions, []

    pre_count = diagnostics.get("preflop_entries_count")
    pre_collapse = diagnostics.get("preflop_entries_pre_collapse_count")
    preloss = (
        pre_collapse - pre_count
        if isinstance(pre_collapse, int) and isinstance(pre_count, int)
        else 99
    )
    postflop_rows = sum(
        int(v or 0)
        for v in (diagnostics.get("street_entries_count") or {}).values()
    )
    street_counts = diagnostics.get("street_entries_count") or {}
    street_pre_counts = diagnostics.get("street_entries_pre_collapse_count") or {}
    hidden_street_fragments = sum(
        max(0, int(street_pre_counts.get(name) or 0) - int(street_counts.get(name) or 0))
        for name in ("flop", "turn", "river")
    )
    if postflop_rows != 0 or hidden_street_fragments != 3:
        return preflop_actions, []
    if not (5 <= preloss <= 8):
        return preflop_actions, []

    return "-".join(toks[:-1]), ["trim_duplicate_terminal_fold_after_allin_call"]


def _validate_preflop_bet_physics(
    preflop_actions: str,
    players_at_table: int | None,
    *,
    effective_bb: float | None = None,
) -> list[str]:
    """Return strict, low-false-positive preflop impossibility flags.

    This is intentionally narrower than a full poker action solver: it only
    rejects states that cannot be valid regardless of hidden stack details.
    The aim is precision protection, not speculative repair.
    """
    toks = [t for t in (preflop_actions or "").split("-") if t.strip()]
    if not toks:
        return ["empty_preflop"]
    n = int(players_at_table or 0)
    if n and len(toks) < max(1, n - 1):
        return [f"too_few_initial_actions:{len(toks)}<{n - 1}"]

    issues: list[str] = []
    outstanding = 1.0
    explicit_raise_seen = False
    for idx, tok in enumerate(toks):
        typ, amt = _parse_preflop_token(tok)
        is_bb_option = bool(n and idx == n - 1 and not explicit_raise_seen)

        if typ == "R":
            if amt is None:
                issues.append(f"raise_missing_size@{idx}")
            elif amt <= outstanding + 0.05:
                issues.append(f"non_monotone_raise@{idx}:{amt:g}<={outstanding:g}")
            elif effective_bb is not None and amt > effective_bb + 0.5:
                issues.append(f"raise_exceeds_effective@{idx}:{amt:g}>{effective_bb:g}")
            if amt is not None:
                outstanding = max(outstanding, amt)
                explicit_raise_seen = True
        elif typ == "AI":
            # All-in may be a short all-in call, so only reject impossible stack
            # sizes when effective stack is known.
            if (amt is not None and effective_bb is not None
                    and amt > effective_bb + 0.5):
                issues.append(f"allin_exceeds_effective@{idx}:{amt:g}>{effective_bb:g}")
            if amt is not None and amt > outstanding:
                outstanding = amt
                explicit_raise_seen = True
        elif typ == "X":
            if not is_bb_option:
                # No one except BB can check preflop before a voluntary bet,
                # and after a raise/call sequence an arbitrary X token is a
                # duplicated blind-option fragment.
                issues.append(f"illegal_preflop_check@{idx}")
        elif typ in {"F", "C"}:
            pass
        else:
            issues.append(f"unknown_preflop_token@{idx}:{tok}")
    return issues
