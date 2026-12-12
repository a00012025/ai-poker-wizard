"""Render detailed and compact solver reports from the same resolved decisions."""

from src.hands.card_display import cards_to_emoji
from src.solver.gto_formatter import (
    _action_label, _compact_frequencies, combo_index_for_hand, ev_loss_detail,
    format_ev_comparison, format_ev_magnitude, format_full_spot,
    format_range_by_action, format_spot_compact,
)
from src.hands.eval import evaluate
from src.solver.node_depth import depth_transition_caveat


def _hero_hand_for_solver_detail(
    hero_hand: str,
    hero_hand_raw: str,
    street: str,
    hero_combo_idx: int | None,
) -> str:
    """Return the hand token to show in detailed solver text.

    Preflop solver data is keyed by the 169 hand classes (ATo, AKs, etc.),
    but postflop strategy/EV rows are combo-specific.  The compact summary
    already uses the exact 1326-combo row; the full text fed to the coaching
    LLM must do the same so it does not mix aggregate ATo frequencies with an
    exact-combo verdict like AdTh.
    """
    if (
        street != "preflop"
        and hero_combo_idx is not None
        and len(hero_hand_raw or "") == 4
    ):
        return hero_hand_raw
    return hero_hand


# Action display names for explanatory messages
_ACTION_LABELS = {
    "X": "Check", "C": "Call", "F": "Fold", "RAI": "All-in",
}


def _get_hero_action_freq(solution: dict, action_code: str, hero_hand: str, hero_pos: str,
                          combo_idx: int | None = None) -> tuple[float | None, str]:
    """Explain missing later nodes using the prior action's solver frequency."""
    from src.hands.hh_deviation_check import _action_values

    actions = {row["action"]["code"]: row for row in (solution or {}).get("action_solutions", [])}
    if action_code not in actions:
        return None, ""
    freqs = _action_values(solution, hero_hand, hero_pos, "strategy", combo_idx=combo_idx)
    if not freqs:
        return actions[action_code].get("total_frequency"), ""
    best = max(freqs, key=freqs.get)
    action = actions[best]["action"]
    label = "All-in" if action.get("allin") else _ACTION_LABELS.get(best, action.get("display_name", best))
    return freqs.get(action_code, 0), f"GTO 建議 {freqs[best]*100:.0f}% {label}"


def _taken_action_label(code, solution, spot):
    actions = {row["action"]["code"]: row["action"] for row in solution.get("action_solutions", [])}
    if code not in actions:
        return code
    if code in ("X", "F", "C"):
        return _action_label(code, solution, compact_street=spot["street"])
    action = actions[code]
    if action.get("allin"):
        return "all-in"
    preflop = spot["street"] == "preflop"
    prefix = str(spot.get("params", {}).get("preflop_actions", "")).split("-")
    if preflop and all(p in ("", "F") for p in prefix):
        verb = "open raise"
    else:
        verb = "raise" if preflop or "F" in actions or "C" in actions else "bet"
    ratio = spot.get("actual_pot_pct") or action.get("betsize_by_pot", 0)
    pct = _display_pot_pct(float(ratio) * 100)
    return f"{verb} {pct:.0f}% pot" if pct > 0 else verb


def _display_pot_pct(pct: float) -> float:
    """Snap noisy actual pot percentages to familiar poker bet labels."""
    for target in (20, 25, 33, 50, 55, 66, 75, 100, 125, 150, 200):
        if abs(pct - target) <= 2:
            return target
    return pct


def _collapse_allin_into_call(af: dict, display_sol: dict) -> dict:
    """Fold all-in frequency into Call for facing-an-all-in spots.

    When hero is facing a villain all-in, calling commits every chip to a
    showdown — the same real outcome as the solver's "All-in" line.  The solver
    models a deeper stack where villain's bet could still be raised (so it
    offers Fold / Call / All-in as distinct options), but once villain is
    committed, Call and All-in collapse into one real action.  Summing the
    all-in frequency into Call lets the deviation check treat a call as
    matching the GTO commit, instead of flagging it against a raise that
    cannot happen. H3459.
    """
    allin_codes = {
        a["action"]["code"]
        for a in display_sol.get("action_solutions", [])
        if a["action"].get("allin")
    }
    if not allin_codes:
        return af
    merged: dict[str, float] = {}
    for code, freq in af.items():
        key = "C" if code in allin_codes else code
        merged[key] = merged.get(key, 0.0) + freq
    return merged


def _explain_missing_solution(
    spot_idx: int, hero_spots: list, solutions: list,
    hero_hand: str, hero_pos: str, combo_idx: int | None = None,
) -> str | None:
    """Explain why a spot has no solver data by checking previous hero actions.

    When the solver doesn't have a solution, it's often because a previous
    hero action had very low GTO frequency (e.g., calling when should all-in).
    """
    # Search backwards for the most recent hero spot with a solution and a taken action
    for j in range(spot_idx - 1, -1, -1):
        prev_sol = solutions[j]
        prev_spot = hero_spots[j]
        taken_code = prev_spot.get("taken_code")
        if not prev_sol or not taken_code:
            continue

        freq, gto_rec = _get_hero_action_freq(prev_sol, taken_code, hero_hand, hero_pos,
                                                combo_idx=combo_idx)
        if freq is not None and freq < 0.10:
            # Hero's action was rare — explain it
            taken_label = _ACTION_LABELS.get(taken_code, taken_code)
            street_label = prev_spot["street"].capitalize()
            pct = freq * 100
            return (
                f"（{street_label} hero {taken_label} 頻率僅 {pct:.1f}%"
                f"（{gto_rec}），此後續節點 solver 未計算）"
            )
    return None


def _compact_negligible_frequency_note(
    gto_top_label: str, gto_top_freq: float, *, taken_in_mix: bool,
) -> str:
    """Explain a negligible high-frequency deviation without audit jargon."""
    if taken_in_mix:
        note = "但此動作也在 mix 內"
    else:
        note = "不在可採信 mix，但 EV 影響小"
    return f"（GTO 主要 {gto_top_label} {gto_top_freq * 100:.0f}%，{note}）"


def _verdict(spot, solution, hand, position, combo_idx, zero_reach):
    code = spot["taken_code"]
    hero = f"→ Hero {_taken_action_label(code, solution, spot)}"
    if zero_reach:
        return f"{hero} ⚪（off-tree:此線無 solver 對照,非對錯判定）"

    # H3459: calling a shove and shoving both end in showdown.
    facing_jam = spot.get("facing_allin") and code == "C"
    freqs = _compact_frequencies(solution, hand, position, combo_idx) or {}
    if facing_jam:
        freqs = _collapse_allin_into_call(freqs, solution)
    top = max(freqs, key=freqs.get, default=None)
    label = _action_label(top, solution, compact_street=spot["street"]) if top and top != code else ""
    hint = f" (GTO建議 {label})" if label else ""
    preflop = spot["street"] == "preflop"
    detail = None if facing_jam else ev_loss_detail(
        solution, code, hand, position, is_preflop=preflop, combo_idx=combo_idx,
    )
    if detail and not detail["negligible"]:
        return f"{hero} ❌ EV損失 -{format_ev_magnitude(detail)}{hint}"
    if label and detail and freqs[top] >= 0.80:
        hint = _compact_negligible_frequency_note(
            label, freqs[top], taken_in_mix=detail.get("taken_in_mix", False),
        )
    elif preflop:
        hint = ""
    return f"{hero} ✅{hint}"


def _append_spots(results, compact, analysis, solver_pos, offrange):
    hand = analysis["hand"]
    raw = hand["hero_hand"]
    hero = analysis["hero_hand"]
    idx = combo_index_for_hand(raw)
    range_only = analysis["no_hero_hand"]
    spots = analysis["hero_spots"]
    solutions = analysis["solutions"]
    previous_depth = None
    for i, (spot, solution) in enumerate(zip(spots, solutions)):
        position = spot.get("solver_hero_pos", solver_pos)
        street = spot["street"]
        preflop = street == "preflop"
        combo = None if preflop or range_only else idx
        if spot["header"]:
            results.extend(["", "=" * 50, spot["header"]])
            title = spot["header"].strip("【】").partition("（")[0].rstrip()
            compact.append(f"\n─── {title} ───")
            # Retry depths can change after discovery. Compare the final queries.
            if preflop and not analysis["is_icm"]:
                try:
                    depth = int(float(spot["params"]["depth"]))
                except (KeyError, TypeError, ValueError):
                    pass
                else:
                    spot["depth_caveat"] = (
                        depth_transition_caveat(previous_depth, depth)
                        if previous_depth is not None else None
                    )
                    previous_depth = depth
            if spot.get("depth_caveat"):
                compact.append(spot["depth_caveat"])
            board = analysis["street_states"].get(street, {}).get("board")
            if board and not range_only and not preflop:
                label = evaluate(raw if len(raw) == 4 else hero, board)["full_label"]
                if label:
                    results.append(f"Hero {cards_to_emoji(raw)} 牌型: {label}")
                    compact.append(f"🎯 {label}")

        if not solution or i in offrange:
            explanation = None if i in offrange else _explain_missing_solution(
                i, spots, solutions, hero, hand["hero_position"], combo_idx=idx,
            )
            results.append(explanation or "（無 solver 數據）")
            compact.append("（無 solver 數據）")
        else:
            detail = None if range_only else _hero_hand_for_solver_detail(hero, raw, street, idx)
            results.append(format_full_spot(solution, detail, position))
            if range_only or (analysis["is_icm"] and preflop):
                ranges = format_range_by_action(solution, position)
                if ranges:
                    results.extend(["", ranges])
            summary = format_spot_compact(
                solution, "__RANGE__" if range_only else hero, position, combo_idx=combo,
            )
            if summary or not range_only:
                compact.append(summary or "GTO: 此手牌 0% 到達此節點")
            if spot.get("taken_code") and not range_only and not analysis.get("single_stack_note"):
                note = format_ev_comparison(
                    solution, spot["taken_code"], hero, position, is_preflop=preflop, combo_idx=combo,
                )
                if note:
                    results.append(note)
                compact.append(_verdict(spot, solution, hero, position, combo, not summary))
        if spot["action_desc"]:
            results.extend([spot["action_desc"], ""])


def format_analysis(
    analysis, *, solver_hero_pos, pos_order, hero_preflop_idx, raw_preflop,
    is_cash, num_players, nine_max_meta, chipev_depth, icm_note, icm_fallback_note,
    board_approx_notes, solver_notes, offrange, timing,
):
    hand = analysis["hand"]
    display_hero_pos = analysis["hero_position"]
    hero_hand_display = cards_to_emoji(hand["hero_hand"])
    no_hero_hand = analysis["no_hero_hand"]
    is_icm = analysis["is_icm"]
    depth = analysis["depth"]
    preflop_actions = analysis["preflop_actions"]
    multiway_note = analysis["multiway_note"]
    results = []
    results.append("=" * 50)
    hero_label = (f"Hero: {display_hero_pos}" if no_hero_hand
                  else f"Hero: {display_hero_pos} {hero_hand_display}")
    if is_icm:
        results.append(hero_label)
        if icm_note:
            results.append(icm_note)
        if hand.get("streets") or hand.get("postflop_actions"):
            results.append(f"Postflop 使用 Chip EV {chipev_depth - 0.125:.0f}bb solver（ICM 僅支援 preflop）")
    elif is_cash:
        results.append(f"Cash Game {num_players}-max")
        results.append(f"籌碼深度: {hand['effective_bb']}bb（使用 {depth:.0f}bb solver）")
        results.append(hero_label)
    else:
        results.append(f"籌碼深度: {hand['effective_bb']}bb（使用 {depth - 0.125:.0f}bb solver）")
        results.append(hero_label)
    if solver_hero_pos != display_hero_pos:
        reason = "9-max → 8-max solver tree" if nine_max_meta else f"{num_players}-max solver padding"
        results.append(
            f"座位映射: 使用者顯示 {display_hero_pos} = solver {solver_hero_pos}（因 {reason}）")
    results.extend(note for note in (icm_fallback_note, multiway_note, *solver_notes) if note)
    if board_approx_notes:
        results.append(f"⚠ Board 花色未完整指定，已用合法代表牌面近似: {'; '.join(board_approx_notes)}")
    if raw_preflop != preflop_actions:
        # Generate detailed approximation notes for each corrected action
        raw_parts = raw_preflop.split("-")
        norm_parts = preflop_actions.split("-")
        corrections = []
        for idx, (raw_code, norm_code) in enumerate(zip(raw_parts, norm_parts)):
            if raw_code == norm_code:
                continue
            pos_name = (display_hero_pos if idx == hero_preflop_idx
                        else (pos_order[idx] if idx < len(pos_order) else f"pos{idx}"))
            if raw_code.startswith("AI") and norm_code == "RAI":
                # Any all-in → solver all-in is the same thing, not a real correction
                continue
            if raw_code == "C" and norm_code == "X":
                # BB call closing preflop = check in solver — same thing
                continue
            elif raw_code.startswith("AI") and raw_code != "AI":
                size = raw_code[2:]
                corrections.append(f"{pos_name} all-in {size}bb → 近似為 raise {norm_code}")
            elif raw_code == "AI":
                corrections.append(f"{pos_name} all-in → {norm_code}")
            elif raw_code.startswith("R") and norm_code.startswith("R"):
                corrections.append(f"{pos_name} raise {raw_code[1:]}bb → 校正為 {norm_code}")
            else:
                corrections.append(f"{pos_name} {raw_code} → {norm_code}")
        if corrections:
            results.append(f"Preflop actions 校正: {raw_preflop} → {preflop_actions}")
            results.append(f"⚠ 近似說明: {'; '.join(corrections)}")
            results.append("  此場景無法被 solver 完全模擬，使用最接近的 solver 解作為參考")
    results.append("")

    # Compact header
    eff = hand.get("effective_bb", "")
    eff_str = f"{eff:.0f}bb" if isinstance(eff, (int, float)) else f"{eff}bb"
    if is_icm:
        mode_str = "ICM"
    elif is_cash:
        mode_str = f"Cash {num_players}-max"
    else:
        mode_str = "MTT"
    compact_hero = (f"♠ {display_hero_pos} | {eff_str} {mode_str}" if no_hero_hand
                    else f"♠ {display_hero_pos} {hero_hand_display} | {eff_str} {mode_str}")
    compact = [compact_hero]
    if is_icm:
        if icm_fallback_note:
            compact.append(icm_fallback_note)
        icm_params_used = None
        for spot, sol in zip(analysis["hero_spots"], analysis["solutions"]):
            if spot["street"] != "preflop" or sol is None:
                continue
            params_used = spot.get("solution_params") or spot["params"]
            if params_used.get("gametype", "").startswith("MTTGeneral_ICM"):
                icm_params_used = params_used
                break
        if icm_params_used:
            from src.solver.icm_compact import format_icm_compact_context
            compact.extend(format_icm_compact_context(
                gametype=icm_params_used["gametype"],
                stacks=icm_params_used.get("stacks") or "",
                positions=pos_order,
                user_stacks=hand.get("player_stacks"),
            ))
        elif analysis["gametype"] in {"MTTGeneral", "MTTMRonlyGeneral"} and not icm_fallback_note:
            compact.append("⚠ 未找到匹配的 ICM 模式，已改用 Chip EV")
    if multiway_note:
        # multiway_note already starts with ⚠ — don't double it
        compact.append(multiway_note if multiway_note.startswith("⚠") else f"⚠ {multiway_note}")
    compact.extend(solver_notes)
    if board_approx_notes:
        compact.append(f"⚠ Board 花色近似: {'; '.join(board_approx_notes)}")
    _append_spots(results, compact, analysis, solver_hero_pos, offrange)
    results.append(timing)
    return "\n".join(results), "\n".join(compact)
