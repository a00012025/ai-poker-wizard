"""Turn a solver node into a scored decision or an explicit gap in coverage."""
from __future__ import annotations

import math
import re

import gto_formatter as gf
import coach_ranges as ranges
import coach_responses as responses


def _raw_hero_hand(context: dict) -> str | None:
    raw = (context.get("hand") or {}).get("hero_hand")
    if raw and gf.combo_index_for_hand(raw) is not None:
        return raw
    hand = context.get("hero_hand")
    if hand and gf.combo_index_for_hand(hand) is not None:
        return hand
    return None


def hero_hand_or_preflop_class(context: dict) -> str | None:
    raw = _raw_hero_hand(context)
    if raw:
        return raw
    hand = gf.normalize_hand_name(
        (context.get("hand") or {}).get("hero_hand") or context.get("hero_hand") or ""
    )
    if not hand:
        return None
    try:
        from hh_deviation_check import HAND_TO_169
    except Exception:
        return None
    return hand if hand in HAND_TO_169 else None


def preflop_decision(context: dict, spot: dict, solution: dict,
                      hero_hand: str) -> dict | None:
    """Build the exact-combo verdict needed to cover one preflop decision.

    Preflop uses the 169 hand-class arrays, so it cannot share the richer
    postflop causal card.  It still carries the same action/mix/EV contract,
    which is enough for a concise, deterministic review line.
    """
    if spot.get("street") != "preflop":
        return None
    hero = spot.get("solver_hero_pos") or context.get("hero_position")
    players = ranges.players(solution)
    hero_pi = players.get(hero)
    if not hero_pi or (solution.get("game") or {}).get("active_position") != hero:
        return None
    player_range = hero_pi.get("range") or []
    if len(player_range) != 169:
        return None
    from hh_deviation_check import HAND_TO_169

    combo_idx = HAND_TO_169.get(gf.normalize_hand_name(hero_hand))
    if combo_idx is None:
        return None
    if ranges.as_float(player_range[combo_idx]) <= 0:
        return _preflop_range_only_decision(hero, players, spot, solution, hero_hand)
    actions = ranges.exact_actions(solution, combo_idx)
    if not actions:
        return None
    actual_code = spot.get("taken_code")
    if not actual_code:
        full_line = (
            context.get("preflop_actions")
            or (context.get("hand") or {}).get("preflop_actions")
            or ""
        )
        prefix = (spot.get("params") or {}).get("preflop_actions") or ""
        full_tokens = [token for token in str(full_line).split("-") if token]
        prefix_tokens = [token for token in str(prefix).split("-") if token]
        if len(prefix_tokens) < len(full_tokens):
            actual_code = full_tokens[len(prefix_tokens)]
    actual, best, preferred, ev_loss, ev_loss_pot = ranges.score_actions(
        actions, actual_code, spot, solution,
    )
    range_plan = ranges.range_plan(solution)
    mixed_codes = {row["code"] for row in actions if row["frequency"] >= 0.01}
    mixed_evs = [
        ranges.as_float(evs[combo_idx], math.nan)
        for row in solution["action_solutions"]
        if (row.get("action") or {}).get("code") in mixed_codes
        and len(evs := row.get("evs") or []) > combo_idx
    ]
    close_mix_evs = (
        len(mixed_evs) == len(mixed_codes) > 1
        and all(math.isfinite(ev) for ev in mixed_evs)
        and max(mixed_evs) - min(mixed_evs) <= 0.01
    )
    range_call = next((
        ranges.as_float(row.get("total_frequency"), math.nan) for row in solution["action_solutions"]
        if (row.get("action") or {}).get("code") == "C"
    ), math.nan)
    call_comparison = (
        range_call if preferred["code"] == "C"
        and 0 <= range_call <= preferred["frequency"] - 0.10 else None
    )
    return {
        "street": "preflop",
        "board": "",
        "hero": hero,
        "villain": None,
        "preflop_roles": ranges.preflop_roles(solution, spot),
        "hero_hand": hero_hand,
        "actual_action": actual,
        "preferred_action": preferred,
        "best_action_by_ev": best,
        "available_actions": actions,
        "close_preflop_mix_evs": close_mix_evs,
        "preflop_range_call_comparison": call_comparison,
        "ev_loss_bb": ev_loss,
        "ev_loss_pot": ev_loss_pot,
        "range_plan": range_plan,
        "action_contract": ranges.action_contract(actions, range_plan),
        "confidence": "high",
        "scope": "同一深度與 preflop node 的已驗證事實",
    }


def _preflop_range_only_decision(
    hero: str, players: dict, spot: dict, solution: dict, hero_hand: str,
) -> dict:
    """Coverage fact for a preflop node where the exact hand has 0% reach."""
    range_by_action = gf.format_range_by_action(solution, hero)
    range_lines = [
        re.sub(r"^Limp", "Call", line.strip())
        for line in range_by_action.splitlines()
        if line.strip() and not line.startswith("【") and not line.startswith("(~")
    ]
    call_start = next(
        (i for i, line in enumerate(range_lines) if re.match(r"Call\b|Call（", line, re.I)),
        None,
    )
    if call_start is not None:
        call_end = next(
            (i for i in range(call_start + 1, len(range_lines))
             if re.match(r"(?:Fold|Raise|All-in)\b", range_lines[i], re.I)),
            len(range_lines),
        )
        range_lines = range_lines[call_start:call_end]
    villain_rows = []
    for position, pi in players.items():
        if position == hero:
            continue
        total = sum(
            ranges.as_float(row.get("total_combos"))
            for row in (pi.get("simple_hand_counters") or {}).values()
        )
        if total > 0:
            villain_rows.append((total, position, pi))
    villain_rows.sort(reverse=True, key=lambda row: row[0])
    villain = villain_rows[0][1] if villain_rows else None
    villain_classes = []
    if villain_rows:
        shc = villain_rows[0][2].get("simple_hand_counters") or {}
        for name, data in sorted(
            shc.items(), key=lambda item: -ranges.as_float(item[1].get("total_combos")),
        ):
            if ranges.as_float(data.get("total_combos")) >= 0.01:
                villain_classes.append(name)
    return {
        "street": "preflop",
        "board": "",
        "hero": hero,
        "villain": villain,
        "hero_hand": hero_hand,
        "actual_action": None,
        "preferred_action": None,
        "best_action_by_ev": None,
        "available_actions": [],
        "ev_loss_bb": None,
        "ev_loss_pot": None,
        "range_plan": ranges.range_plan(solution),
        "action_contract": {
            "mode": "range_only",
            "frequencies": {},
            "continue_frequency": None,
            "summary": "exact combo 0% 到達，僅能提供整體 range 事實",
        },
        "hero_role": {
            "range_band": "不可判定",
            "made_hand": None,
            "made_hand_label": "exact combo 0% 到達",
            "draw": None,
            "draw_label": "preflop 無 exact-combo 策略",
        },
        "preflop_range_only": True,
        "preflop_roles": ranges.preflop_roles(solution, spot),
        "preflop_range_fact": {
            "hero": hero,
            "hero_hand": hero_hand,
            "range_lines": range_lines[:8],
            "villain": villain,
            "villain_classes": villain_classes[:10],
            "interpretation": (
                f"{hero_hand} 在此 node 沒有 exact-combo 策略；"
                f"只能引用 {hero} 整體 range 與"
                f"{villain + ' all-in range' if villain else '對手 range'}"
            ),
        },
        "confidence": "range_only",
        "scope": "exact combo 0% 到達；不得判定 Hero 實戰 response 或 EV",
    }


def range_only_reach_sentence(fact: dict) -> str:
    previous = fact.get("previous_action") or {}
    if previous.get("code") == "C" and previous.get("frequency", 0.0) >= 0.999:
        opener = previous.get("opener")
        open_context = f"面對 {opener} open " if opener else ""
        return (
            f"前一個 {fact['hero']} {open_context}節點，solver 對 {fact['hero_hand']} "
            f"是 Call {previous['frequency']:.0%}；沿這條策略不會進入後面的 "
            f"{fact.get('villain') or '對手'} all-in 節點。"
        )
    return (
        f"{fact['hero_hand']} 在這個 {fact.get('villain') or '對手'} all-in 節點"
        "的 solver 到達率是 0%，所以沒有後續策略。"
    )


def prior_call_range_label(fact: dict) -> str:
    """Name the earlier call node, never the unreachable facing-jam node."""
    hero = fact.get("hero") or "Hero"
    opener = (fact.get("previous_action") or {}).get("opener")
    if opener:
        return f"{hero} 面對 {opener} open 的整體 call range"
    return f"{hero} 前一節點的整體 call range"


def _off_tree_decision(spot, solution, hero, villain, hero_hand):
    """Keep a real action visible without assigning an EV to a zero-reach combo."""
    range_plan = ranges.range_plan(solution)
    actual_code = spot.get("taken_code") or ""
    actual_solution = next((
        row for row in solution.get("action_solutions") or []
        if (row.get("action") or {}).get("code") == actual_code
    ), None)
    if actual_solution:
        action = actual_solution.get("action") or {}
        actual_label = ranges.action_label(actual_solution, range_plan["facing_bet"])
        pot_ratio = ranges.as_float(action.get("betsize_by_pot"), -1.0)
    else:
        actual_label = {
            "X": "check", "C": "call", "F": "fold", "RAI": "all-in",
        }.get(actual_code, "實戰動作")
        pot_ratio = -1.0
    actual = ranges.label_actual_size({
        "code": actual_code,
        "label": actual_label,
        "frequency": 0.0,
        "ev_bb": 0.0,
        "pot_ratio": pot_ratio,
    }, spot)
    return {
        "street": spot["street"],
        "board": (solution.get("game") or {}).get("board") or "",
        "hero": hero,
        "villain": villain,
        "hero_hand": hero_hand,
        "actual_action": actual,
        "preferred_action": None,
        "best_action_by_ev": None,
        "available_actions": [],
        "ev_loss_bb": None,
        "ev_loss_pot": None,
        "range_plan": range_plan,
        "action_contract": {
            "mode": "off_tree",
            "frequencies": {},
            "continue_frequency": None,
            "summary": "exact combo 0% 到達，沒有 action EV 對照",
        },
        "off_tree": True,
        "confidence": "off_tree",
        "scope": "這個 exact combo 0% 到達此節點，不能判定實戰動作對錯",
    }


def postflop_decision(
    context: dict, spot: dict, solution: dict, hero_hand: str, *, include_off_tree=False,
) -> dict | None:
    street = spot.get("street") or ""
    if street not in {"flop", "turn", "river"}:
        return None
    combo_idx = gf.combo_index_for_hand(hero_hand)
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
        if include_off_tree:
            return _off_tree_decision(spot, solution, hero, villain, hero_hand)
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
    live_draws = ranges.verified_live_draws(hand_truth)
    draw_summary = "＋".join(
        ranges.DRAW_ZH.get(draw, draw) for draw in live_draws
    ) or ranges.DRAW_ZH.get(draw_category, draw_category or "聽牌狀態未知")
    percentiles = hero_pi.get("eq_percentile") or []
    percentile = ranges.as_float(percentiles[combo_idx], -1.0) if combo_idx < len(percentiles) else -1.0
    band = ranges.range_band(percentile if percentile >= 0 else None)

    range_plan = ranges.range_plan(solution)
    action_contract = ranges.action_contract(actions, range_plan)
    node_context = ranges.node_context(solution, spot, hero, villain)
    combo_equity = ranges.combo_equity(hero_pi, combo_idx)
    evidence = ranges.range_evidence(hero, villain, hero_pi, villain_pi)
    range_structure = ranges.range_structure(hero, villain, hero_pi, villain_pi)
    size_structure = ranges.size_structure(solution, hero_pi)
    aggressive_code = next(
        (
            action.get("code") for action in (actual, preferred)
            if action and (action.get("code") or "").startswith("R")
        ),
        None,
    )
    blocker = ranges.blocker_story(
        solution, hero_pi, combo_idx, hero_hand, made_category, aggressive_code, street,
    )
    suit_split = ranges.same_class_suit_story(solution, hero_pi, hero_hand, villain)
    opponent_card_effects = ranges.opponent_card_action_effects(
        solution, preferred.get("code"),
    )
    range_equity = ranges.range_equity_story(
        hero, villain, hero_pi, villain_pi, range_plan, action_contract, actual, preferred,
    )
    defense_price = ranges.defense_price_story(
        node_context, combo_equity, actual, preferred, action_contract,
    )
    showdown_value = ranges.showdown_value_story(
        solution, villain, villain_pi, made_category, defense_price,
    )
    draw_aggression = ranges.draw_aggression_story(
        made_category, hand_truth, combo_equity, preferred, action_contract,
    )
    equity_denial = ranges.equity_denial_story(
        solution, villain_pi, node_context, made_category, preferred,
    )
    size_choice = ranges.size_choice_story(
        solution, hero_pi, hero_hand, made_category, actual, preferred,
    )
    mix_strategy = ranges.mix_strategy_story(actions, actual, preferred, ev_loss)
    aggressive_branch = responses.aggressive_branch_action(actions, actual, preferred)
    aggressive_branch_is_actual = bool(
        actual and aggressive_branch
        and actual.get("code") == aggressive_branch.get("code")
    )
    aggressive_branch_is_preferred = bool(
        aggressive_branch
        and preferred.get("code") == aggressive_branch.get("code")
    )
    action_range_profile = responses.action_range_profile(
        solution, hero_pi, (aggressive_branch or {}).get("code"),
    )
    facing_action_range = responses.facing_allin_range(spot, villain, villain_pi)
    allin_calling_math = responses.allin_calling_math(
        facing_action_range, node_context, combo_equity, hero, hero_hand,
    )
    relative_strength = responses.range_strength_targets(
        solution, villain_pi, hero_hand,
    )
    decision = {
        "street": street,
        "board": board,
        "hero": hero,
        "villain": villain,
        "hero_hand": hero_hand,
        "hero_role": {
            "range_band": band,
            "made_hand": made_category,
            "made_hand_label": ranges.MADE_ZH.get(made_category, made_category or "未知牌型"),
            "draw": draw_category,
            "draw_label": ranges.DRAW_ZH.get(draw_category, draw_category or "聽牌狀態未知"),
            "live_draws": live_draws,
            "draw_summary": draw_summary,
            "combo_equity": combo_equity,
            "deterministic_hand": hand_truth,
        },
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
        "range_structure": range_structure,
        "defense_price": defense_price,
        "showdown_value": showdown_value,
        "draw_aggression": draw_aggression,
        "equity_denial": equity_denial,
        "range_evidence": evidence,
        "size_structure": size_structure,
        "size_choice": size_choice,
        "mix_strategy": mix_strategy,
        "aggressive_branch": aggressive_branch,
        "aggressive_branch_is_actual": aggressive_branch_is_actual,
        "aggressive_branch_is_preferred": aggressive_branch_is_preferred,
        "action_range_profile": action_range_profile,
        "facing_action_range": facing_action_range,
        "allin_calling_math": allin_calling_math,
        "relative_strength": relative_strength,
        "check_range_composition": ranges.action_composition(hero_pi, "X"),
        "opponent_response_profile": None,
        "aggression_job": None,
        "check_story": None,
        "blocker": blocker,
        "suit_split": suit_split,
        "opponent_card_effects": opponent_card_effects,
        "_spot_params": dict(spot.get("params") or {}),
        "confidence": "medium" if reach_weight < 0.005 else "high",
        "scope": (
            "這個 combo 因前街低頻線只少量到達此節點"
            if reach_weight < 0.005
            else "range 事實來自同一個已評分 solver node"
        ),
    }
    decision["decision_type"] = ranges.decision_type(
        preferred, made_category, range_plan, equity_denial,
    )
    responses.set_drivers(decision)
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


def range_context_overview(decision: dict) -> dict | None:
    """Optional range context for a selected teaching focus."""
    profile = decision.get("action_range_profile") or {}
    if not profile:
        return None
    hero = decision.get("hero") or "Hero"
    villain = decision.get("villain") or "Villain"
    street = (decision.get("street") or "").capitalize()
    structure = decision.get("range_structure") or {}
    top = structure.get("nut_region") or {}
    strong = structure.get("strong_region") or {}
    structure_parts = []
    if top.get("owner") == hero and strong.get("owner") == hero:
        structure_parts.append(
            f"{hero} 在 equity 頂端與強端的份量都比 {villain} 厚"
        )
    else:
        if top.get("owner"):
            structure_parts.append(f"{top['owner']} 的 equity 頂端份量較厚")
        if strong.get("owner"):
            structure_parts.append(f"{strong['owner']} 的強端份量較厚")
    category_story = category_sentence(decision)
    if category_story:
        structure_parts.append(category_story)

    frequencies = (decision.get("range_plan") or {}).get("frequencies") or {}
    check = ranges.as_float(frequencies.get("X"))
    aggression = sum(
        ranges.as_float(frequency)
        for code, frequency in frequencies.items()
        if (code or "").startswith("R")
    )
    if check >= 0.05 and aggression >= 0.05:
        plan_text = "整體策略仍在 check 與進攻之間混合，不是全 range 開火"
    elif aggression >= 0.97:
        plan_text = "整體 range 幾乎全部進攻"
    else:
        plan_text = (decision.get("range_plan") or {}).get("text")

    value_categories = profile.get("value_categories") or []
    weak_categories = profile.get("weak_categories") or []
    action_range_label = profile["action_label"]
    overview_prefix = "Range context："
    if profile["action_label"] == "all-in":
        action_range_label = f"{hero} 在 {street} 的 all-in range"
        overview_prefix = f"Range context（{hero} 在 {street}）："
    if profile.get("shape") == "polar":
        construction = (
            f"{action_range_label} 是{profile['shape_label']}："
            f"價值端主要由 {'、'.join(value_categories[:4]) or '已驗證強牌'} 構成，"
            f"弱端則從 {'、'.join(weak_categories[:4]) or '已驗證弱牌'} 挑選詐唬候選"
        )
    elif profile.get("shape") == "merged":
        construction = (
            f"{action_range_label} 是{profile['shape_label']}，"
            f"中段主要包含{'、'.join((profile.get('middle_categories') or [])[:4]) or '一對類牌力'}"
        )
    else:
        construction = f"{action_range_label} 採{profile['shape_label']}"
    parts = structure_parts + [part for part in (plan_text, construction) if part]
    return {
        "hero": hero,
        "villain": villain,
        "value_categories": value_categories,
        "weak_categories": weak_categories,
        "interpretation": overview_prefix + "；".join(parts),
        "scope": (
            "這是可選 range 背景；只在有助於解釋結論時使用，不得把頂端 "
            "equity proxy 稱為 literal nut advantage"
        ),
    }


def build_decision_evidence(context: dict, spot: dict,
                            solution: dict) -> dict | None:
    """Build the full causal card for one exact cached Hero decision.

    Unlike ``build_teaching_digest``, this does not rank or discard decisions.
    Follow-up tools already resolved a precise node and need that node's range
    structure, removal metrics, and causal gates.
    """
    hero_hand = _raw_hero_hand(context)
    if not hero_hand or not solution:
        return None
    return postflop_decision(context, spot, solution, hero_hand)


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
    drivers = decision.get("drivers") or {}
    if drivers.get("primary"):
        suffix = f"；次要機制：{drivers['secondary']}" if drivers.get("secondary") else ""
        lines.append(f"  因果優先序：{drivers['primary']}{suffix}")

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
    if decision.get("aggression_job"):
        lines.append(
            f"  Action job：{decision['aggression_job']['interpretation']}"
        )
    if decision.get("check_story"):
        lines.append(f"  Check job：{decision['check_story']['interpretation']}")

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
