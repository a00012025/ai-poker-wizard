"""Identify Natural8 streets, deduplicate action rows and infer seat count."""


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


def _action(entry: dict) -> str:
    return (entry.get("action") or "").lower()


def _anonymous_fragment(entry: dict) -> bool:
    return (
        entry.get("size") is None
        and not (entry.get("position") or "").strip()
        and not (entry.get("player_name") or "").strip()
    )


def _phantom_limp(rows: list[dict], idx: int) -> bool:
    """A nameless Call between folds can shift the seats in a full panel."""
    if not 0 < idx < len(rows) - 1 or _action(rows[idx]) != "call":
        return False
    following = _action(rows[idx + 1])
    return (
        _anonymous_fragment(rows[idx])
        and _action(rows[idx - 1]) == "fold"
        and (following == "fold" or (idx >= 3 and following == "raise"))
    )


def _filter_action_entries(entries: list[dict]) -> list[dict]:
    """Remove OCR fragments and disambiguate repeated yellow hero markers."""
    words = ("fold", "call", "raise", "check", "bet", "all")
    result = [
        e for e in entries
        if e["type"] != "hero" or any(word in _action(e) for word in words)
    ]
    if len(result) >= 8:
        result = [e for i, e in enumerate(result) if not _phantom_limp(result, i)]

    # A preflop bet or a leading check is impossible. Keep named/sized
    # entries for later validation; only bare fragments are safe to discard.
    result = [
        e for i, e in enumerate(result)
        if not (_anonymous_fragment(e) and (_action(e) == "bet" or (i == 0 and _action(e) == "check")))
    ]

    # The local player's row lacks the name shown for opponents. When both
    # are yellow, prefer the anonymous row before detecting repeat actions.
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
        _action(result[idx]) == "fold"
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
        action = _action(entry)
        is_duplicate_hero_allin_sticker = (
            entry.get("type") == "hero"
            and action == "all-in"
            and not entry.get("position")
            and not (entry.get("player_name") or "").strip()
            and entry.get("size") is None
            and any(
                prev.get("type") == "hero"
                and _action(prev) == "all-in"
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
                and _action(prev) == "all-in"
                and prev.get("size") is not None
                and abs(float(prev.get("size") or 0.0) - size) < 0.05
                for prev in result[:idx]
            )
            previous_is_opponent_call = (
                idx > 0
                and result[idx - 1].get("type") == "opponent"
                and _action(result[idx - 1]) == "call"
            )
            earlier_nonfold_hero_action = any(
                prev.get("type") == "hero"
                and _action(prev) not in ("", "fold")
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
        action = _action(entry)
        is_duplicate_check_before_bb_call = (
            action == "check"
            and _anonymous_fragment(entry)
            and idx + 1 < len(result)
            and _action(result[idx + 1]) == "call"
            and (result[idx + 1].get("position") or "").strip().upper() == "BB"
        )
        if is_duplicate_check_before_bb_call:
            continue
        cleaned.append(entry)
    result = cleaned

    hero_indices = [i for i, e in enumerate(result) if e["type"] == "hero"]
    if len(hero_indices) > 1:
        first = hero_indices[0]
        # H3428: a second yellow row after both blinds is the opener's
        # response to a re-raise. Keep it for the seat-count boundary.
        if (
            len(hero_indices) == 2 and hero_indices[-1] == len(result) - 1
            and result[-1].get("action") == "Fold"
            and [e.get("position") for e in result[-3:-1]] == ["SB", "BB"]
            and result[first].get("action") in ("Raise", "Call")
            and any(e.get("action") in ("Raise", "All-In") for e in result[first + 1:-1])
        ):
            return result
        if any(_action(result[i]) in ("raise", "call", "bet", "all-in")
               for i in hero_indices):
            for idx in hero_indices:
                if _action(result[idx]) == "fold":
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
        action = _action(e)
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
        last_action = _action(last)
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
            actions = [_action(e) for e in action_entries]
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
        action = _action(e)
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
        caller_action = _action(caller)
        prior_nonfold_same_name = any(
            _action(prev) != "fold"
            and _fuzzy_name_match(caller_name, prev.get("player_name") or "")
            for prev in action_entries[:6]
        )
        if (
            _action(maybe_fold) == "fold"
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
