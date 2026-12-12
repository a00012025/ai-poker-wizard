"""Build betting lines from Natural8 panel rows and check their legality."""

from .panel_entries import _fuzzy_name_match


def _build_preflop_actions_from_order(
    action_entries: list[dict], pos_order: list[str],
    hero_position: str | None, table_size: int,
    *, first_round_count: int | None = None,
) -> str:
    """Encode one action per seat, then any responses after a raise.

    Fold-through hands have no visible BB row; the caller supplies a shorter
    first_round_count without changing the table's position order.
    """
    pos_actions: dict[str, str] = {}
    if first_round_count is None:
        first_round_count = table_size

    for entry in action_entries[:first_round_count]:
        pos = hero_position if entry["type"] == "hero" else entry.get("position")
        if not pos:
            continue
        size = entry.get("size")
        code = _action_to_code(entry.get("action") or "", size)
        # An anonymous badge without a wager cannot override a known fold.
        if (
            code == "AI" and size is None and pos == hero_position
            and pos_actions.get(pos) == "F" and entry.get("_position_missing_before_order")
            and not (entry.get("player_name") or "").strip()
        ):
            continue
        if code:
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
    kinds = [kind for kind, _ in parsed]
    if diagnostics.get("promoted_misnamed_preflop") and hidden_street_fragments >= 6 and len(toks) >= 7:
        for i in range(2, len(toks) - 1):
            if kinds[i - 2:i + 2] == ["C", "F", "F", "AI"] and parsed[i + 1][1] is not None:
                del toks[i]
                return "-".join(toks), ["drop_duplicate_fold_before_promoted_allin"]

    # The known collapsed tails all contain explicit wager sizes. A bare
    # sticker can belong to a different row and cannot justify removing folds.
    if any(size is None for kind, size in parsed if kind in {"AI", "R"}):
        return preflop_actions, []
    match kinds:
        case ["AI", "F", "F", "R", "F", "F"] if hidden_street_fragments == 3 and preloss == 7:
            return "-".join(toks[:-1]), ["drop_terminal_phantom_fold_after_allin_raise"]
        case ["F", "AI", "F", "F", "AI", "F"] if hidden_street_fragments == 3 and preloss >= 10:
            return "-".join(toks[:2] + toks[4:]), ["drop_middle_folds_between_forced_allins"]
        case ["R", "F", "AI", "F", "C", "F", "F", "C"] if hidden_street_fragments >= 6 and preloss >= 10:
            return "-".join(toks[:6] + toks[7:]), ["drop_duplicate_fold_before_final_call"]
        case ["F", "F", "F", "AI", "F", "F", "F"] if hidden_street_fragments == 0 and preloss == 3:
            return "-".join(toks[:-1]), ["drop_low_collapse_terminal_phantom_fold"]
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


def _repair_implausible_open_raise_sizes(
    preflop_actions: str, entries: list[dict] | None = None,
    preflop_pot: float | None = None, flop_pot: float | None = None,
) -> tuple[str, list[str]]:
    """Recover a misread R1 open. Never repair a re-raise."""
    tokens = preflop_actions.split("-")
    for idx, token in enumerate(tokens):
        typ, amt = _parse_preflop_token(token)
        if amt is None or typ not in {"R", "AI"} or (typ == "AI" and amt <= 1):
            continue
        if typ != "R" or amt > 1.05:
            break
        size = 2.0
        # H2587: OCR split "2.1 BB" into "2" and "1 BB". A lone BB
        # caller pays open minus one. Verify both payments against the pot.
        if (
            entries and preflop_pot and flop_pot
            and entries[-1].get("position") == "BB"
            and tokens[-1] == "C" and tokens.count("F") == len(tokens) - 2
        ):
            call = entries[-1].get("size") or 0
            posted = 0.5 if idx == len(tokens) - 2 else 0
            if call > 1 and abs(flop_pot - preflop_pot - (2 * call + 1 - posted)) < 0.11:
                size = call + 1
        tokens[idx] = f"R{size:g}"
        return "-".join(tokens), [f"open_raise_min_snap@{idx}:{amt:g}->{size:g}"]
    return preflop_actions, []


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
