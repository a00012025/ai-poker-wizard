"""Turn a solver node into a scored decision or an explicit gap in coverage."""
from __future__ import annotations

from src.solver import strategy as solver_strategy
from src.coach.causal_rules import explanation_priorities
from src.coach import explanations, ranges, responses


def _raw_hero_hand(context: dict) -> str | None:
    raw = (context.get("hand") or {}).get("hero_hand")
    if raw and solver_strategy.combo_index_for_hand(raw) is not None:
        return raw
    hand = context.get("hero_hand")
    if hand and solver_strategy.combo_index_for_hand(hand) is not None:
        return hand
    return None


def _hero_role(solution, hero_pi, combo_idx, hero_hand, board):
    made_category = ranges.normalize_category(ranges.combo_category(solution, hero_pi, combo_idx, "hand_categories"))
    draw_category = ranges.combo_category(solution, hero_pi, combo_idx, "draw_categories")
    hand_truth = ranges.deterministic_hand_truth(hero_hand, board)
    if hand_truth:
        truth_made = hand_truth.get("made_hand")
        if truth_made == "high_card":
            truth_made = "no_made_hand"
        # GTOW's range-relative pair buckets are more precise than the generic
        # evaluator (for example 88 on J93 is third_pair, not merely low_pair).
        # Use poker-rules made-hand truth only when the solved node lacks one.
        if not made_category and truth_made in ranges.MADE_ZH:
            made_category = truth_made
        truth_draws = hand_truth.get("draws") or []
        for candidate in ("nut_flush_draw", "flush_draw", "combo_draw", "oesd", "gutshot"):
            if candidate in truth_draws:
                draw_category = candidate
                break
    live_draws = explanations.verified_live_draws(hand_truth)
    draw_summary = "＋".join(
        ranges.DRAW_ZH.get(draw, draw) for draw in live_draws
    ) or ranges.DRAW_ZH.get(draw_category, draw_category or "聽牌狀態未知")
    percentiles = hero_pi.get("eq_percentile") or []
    percentile = ranges.as_float(percentiles[combo_idx], -1.0) if combo_idx < len(percentiles) else -1.0
    band = ranges.range_band(percentile if percentile >= 0 else None)

    return {
        "range_band": band,
        "made_hand": made_category,
        "made_hand_label": ranges.MADE_ZH.get(made_category, made_category or "未知牌型"),
        "draw_label": ranges.DRAW_ZH.get(draw_category, draw_category or "聽牌狀態未知"),
        "live_draws": live_draws,
        "draw_summary": draw_summary,
        "combo_equity": ranges.combo_equity(hero_pi, combo_idx),
    }


def postflop_decision(
    context: dict, spot: dict, solution: dict, hero_hand: str,
) -> dict | None:
    street = spot.get("street") or ""
    if street not in {"flop", "turn", "river"}:
        return None
    combo_idx = solver_strategy.combo_index_for_hand(hero_hand)
    if combo_idx is None:
        return None
    hero = spot.get("solver_hero_pos") or context.get("hero_position")
    players = ranges.players(solution)
    hero_pi = players.get(hero)
    if not hero_pi or (solution.get("game") or {}).get("active_position") != hero:
        return None
    villain = next((pos for pos in players if pos != hero), None)
    player_range = hero_pi.get("range") or []
    reach_weight = ranges.as_float(player_range[combo_idx]) if combo_idx < len(player_range) else 0.0
    if reach_weight <= 0:
        return None
    if villain is None:
        return None
    villain_pi = players[villain]

    actions = ranges.exact_actions(solution, combo_idx)
    if not actions:
        return None
    actual_code = spot.get("taken_code")
    actual, best, preferred, ev_loss, ev_loss_pot = ranges.score_actions(
        actions, actual_code, spot, solution,
    )
    board = (solution.get("game") or {}).get("board") or ""
    role = _hero_role(solution, hero_pi, combo_idx, hero_hand, board)
    made_category = role["made_hand"]
    combo_equity = role["combo_equity"]
    range_plan = ranges.range_plan(solution)
    action_contract = ranges.action_contract(actions, range_plan, preferred)
    node_context = ranges.node_context(solution, hero, villain)
    range_equity = explanations.range_equity_story(
        hero, villain, hero_pi, villain_pi, range_plan, action_contract, actual, preferred,
    )
    defense_price = explanations.defense_price_story(
        node_context, combo_equity, actual, preferred, action_contract,
    )
    showdown_value = explanations.showdown_value_story(
        solution, villain, villain_pi, made_category, defense_price,
    )
    draw_aggression = explanations.draw_aggression_story(
        made_category, role["live_draws"], combo_equity, preferred, action_contract,
    )
    equity_denial = explanations.equity_denial_story(
        villain_pi, node_context, made_category, preferred,
    )
    size_choice = explanations.size_choice_story(
        solution, hero_pi, hero_hand, made_category, actual, preferred,
    )
    mix_strategy = explanations.mix_strategy_story(actions, actual, preferred, ev_loss)
    aggressive_branch = responses.aggressive_branch_action(actions, actual, preferred)
    action_range_profile = responses.action_range_profile(
        solution, hero_pi, (aggressive_branch or {}).get("code"),
    )
    facing_action_range = responses.facing_allin_range(spot, villain, villain_pi)
    allin_calling_math = responses.allin_calling_math(
        facing_action_range, node_context, combo_equity, hero, hero_hand,
    )
    decision = {
        "street": street,
        "board": board,
        "hero": hero,
        "villain": villain,
        "hero_hand": hero_hand,
        "hero_role": role,
        "actual_action": actual,
        "preferred_action": preferred,
        "best_action_by_ev": best,
        "available_actions": actions,
        "ev_loss_bb": ev_loss,
        "ev_loss_pot": ev_loss_pot,
        "range_plan": range_plan,
        "action_contract": action_contract,
        "node_context": node_context,
        "range_equity": range_equity,
        "defense_price": defense_price,
        "showdown_value": showdown_value,
        "draw_aggression": draw_aggression,
        "equity_denial": equity_denial,
        "range_evidence": ranges.range_evidence(hero, villain, hero_pi, villain_pi),
        "size_structure": ranges.size_structure(solution, hero_pi),
        "size_choice": size_choice,
        "mix_strategy": mix_strategy,
        "action_range_profile": action_range_profile,
        "facing_action_range": facing_action_range,
        "allin_calling_math": allin_calling_math,
        "blocker": explanations.blocker_story(solution, combo_idx, made_category, street, actual, preferred),
        "suit_split": explanations.same_class_suit_story(solution, hero_pi, hero_hand, villain),
        "confidence": "medium" if reach_weight < 0.005 else "high",
        "scope": (
            "這個 combo 因前街低頻線只少量到達此節點"
            if reach_weight < 0.005
            else "range 事實來自同一個已評分 solver node"
        ),
    }
    decision["decision_type"] = explanations.decision_type(
        preferred, made_category, range_plan, equity_denial,
    )
    return decision


def category_sentence(decision: dict) -> str | None:
    evidence = decision.get("range_evidence") or []
    if not evidence:
        return None
    grouped: dict[str, list[str]] = {}
    for row in evidence:
        grouped.setdefault(row["owner"], []).append(row["label"])
    parts = []
    for owner, labels in grouped.items():
        parts.append(f"{owner} 的{'、'.join(labels)}較多")
    return "；".join(parts)


def build_decision_evidence(context: dict, spot: dict,
                            solution: dict) -> dict | None:
    """Build the full causal card for one exact cached Hero decision.

    Follow-up tools already resolved a precise node and need that node's range
    structure, removal metrics, and causal gates.
    """
    hero_hand = _raw_hero_hand(context)
    if not hero_hand or not solution:
        return None
    decision = postflop_decision(context, spot, solution, hero_hand)
    if not decision:
        return None
    # Only follow-up cards render top-end ownership and conditional card effects.
    hero, villain = decision["hero"], decision["villain"]
    players = ranges.players(solution)
    decision["range_structure"] = ranges.range_structure(hero, villain, players[hero], players[villain])
    decision["opponent_card_effects"] = explanations.opponent_card_action_effects(
        solution, decision["preferred_action"].get("code"),
    )
    if blocker := decision["blocker"]:
        blocker["same_class_suit_sensitivity"] = explanations.same_class_sensitivity(
            solution, players[hero], hero_hand,
        )
    return decision


def render_decision_evidence(decision: dict | None) -> list[str]:
    """Render compact machine-grounded causal facts for a follow-up LLM."""
    if not decision:
        return []
    lines = []
    role = decision.get("hero_role") or {}
    lines.append(
        "  Hero range 角色："
        f"{role.get('range_band', '未知區段')}的"
        f"{role.get('made_hand_label', '未知牌型')}，"
        f"{role.get('draw_label', '聽牌狀態未知')}"
    )
    if decision.get("range_plan") and decision.get("street") != "preflop" and not decision.get("off_tree"):
        primary, secondary = explanation_priorities(decision)
        suffix = f"；次要機制：{secondary}" if secondary else ""
        lines.append(f"  因果優先序：{primary}{suffix}")

    range_equity = decision.get("range_equity") or {}
    if range_equity.get("use") != "omit":
        hero_eq = range_equity.get("hero_equity")
        villain_eq = range_equity.get("villain_equity")
        numbers = ""
        if hero_eq is not None and villain_eq is not None:
            numbers = (
                f"（{range_equity.get('hero')} {ranges.pct(hero_eq)}% vs "
                f"{range_equity.get('villain')} {ranges.pct(villain_eq)}%）"
            )
        lines.append(
            f"  Range equity gate={range_equity.get('use')}{numbers}："
            f"{range_equity.get('interpretation')}"
        )

    structure = decision.get("range_structure") or {}
    ownership = []
    for key in ("nut_region", "strong_region"):
        row = structure.get(key) or {}
        if row.get("owner"):
            ownership.append(
                f"{row['owner']} 的{row.get('label')}較多"
                f"（Hero {ranges.pct(row.get('hero_share', 0.0))}% / "
                f"Villain {ranges.pct(row.get('villain_share', 0.0))}%）"
            )
    if ownership:
        lines.append(
            "  Range 強端 proxy：" + "；".join(ownership)
            + "；90–100% 區域不是 literal nuts"
        )

    category_story = category_sentence(decision)
    if category_story:
        lines.append(f"  可辨認強牌類別：{category_story}")
    if decision.get("defense_price"):
        lines.append(f"  Pot-odds gate：{decision['defense_price']['interpretation']}")
    if decision.get("equity_denial"):
        lines.append(f"  Equity denial：{decision['equity_denial']['interpretation']}")
    if decision.get("size_choice"):
        lines.append(f"  Exact-class sizing：{decision['size_choice']['interpretation']}")
    if decision.get("size_structure"):
        size = decision["size_structure"]
        labels = "、".join(
            row["label"] for row in size.get("large_size_main_categories", [])[:2]
        )
        category_note = f"；較大 size 主要是 {labels}" if labels else ""
        lines.append(
            f"  Size construction：{size['larger_size']} 比 {size['smaller_size']} 更 polar；"
            f"{size['interpretation']}{category_note}"
        )
    if decision.get("action_range_profile"):
        profile = decision["action_range_profile"]
        lines.append(
            f"  Action range：{profile['action_label']} 是 {profile['shape_label']}；"
            f"{profile['interpretation']}"
        )
    blocker = decision.get("blocker")
    if blocker:
        lines.append(
            "  GTOW removal metrics："
            f"value removal {blocker['value_removal']:.2f}；"
            f"trash removal {blocker['trash_removal']:.2f}；"
            f"方向 {blocker['direction']}；{blocker['interpretation']}；"
            f"同 hand class 花色敏感度 {blocker['same_class_suit_sensitivity']}"
        )
    card_effects = decision.get("opponent_card_effects")
    if card_effects:
        rendered = "、".join(
            f"Villain 持 {row['card']} 時 Hero 該 action "
            f"{'增加' if row['direction'] == 'increase' else '減少'} "
            f"{abs(row['delta_pp']):.1f}pp"
            for row in card_effects.get("largest_effects", [])[:2]
        )
        if rendered:
            lines.append(
                f"  Opponent-card conditional delta：{rendered}；"
                "這不是 Hero 手牌 blocker"
            )
    lines.append(f"  適用邊界：{decision.get('scope')}")
    return lines
