"""Action composition, opponent responses and their strategic implications."""
from __future__ import annotations

import logging

import gto_formatter as gf
from coach_causal_rules import select_causal_mechanisms
import coach_ranges as ranges


# Action-range morphology is intentionally based on the solved action bucket,
# not a fixed slogan such as "big bet = nuts or air".  Two pair+ forms the
# durable value core; one-pair hands sit in the merge/bridge region; weak pairs
# and unpaired hands may supply the low-equity end of a polar construction.
_ACTION_VALUE_CORE = {
    "straight_flush", "quads", "full_house", "flush", "straight",
    "set", "trips", "two_pair",
}
_ACTION_MIDDLE = {
    "overpair", "top_pair", "second_pair", "third_pair",
}
_ACTION_WEAK = {
    "low_pair", "underpair", "no_made_hand", "king_high", "ace_high",
}


def _representative_classes_for_action(
    player_info: dict, code: str, *, limit: int = 8,
) -> list[dict]:
    rows = []
    for hand_class, counter in (player_info.get("simple_hand_counters") or {}).items():
        mass = ranges.as_float((counter.get("actions_total_combos") or {}).get(code))
        if mass <= 0:
            continue
        rows.append({"hand_class": hand_class, "mass": mass})
    rows.sort(key=lambda row: -row["mass"])
    total = sum(row["mass"] for row in rows)
    for row in rows:
        row["share"] = row["mass"] / total if total else 0.0
    return rows[:limit]


def action_range_profile(
    solution: dict, player_info: dict, code: str | None,
) -> dict | None:
    """Describe the solved range that takes one aggressive action.

    The shape is a statement about the action bucket at this exact node.  It
    never assumes that a size is polar merely because it is large.
    """
    if not code or not code.startswith("R"):
        return None
    action_solution = next(
        (
            row for row in (solution.get("action_solutions") or [])
            if (row.get("action") or {}).get("code") == code
        ),
        None,
    )
    if not action_solution:
        return None
    composition = ranges.action_composition(player_info, code)
    if not composition:
        return None
    value_share = sum(composition.get(name, 0.0) for name in _ACTION_VALUE_CORE)
    middle_share = sum(composition.get(name, 0.0) for name in _ACTION_MIDDLE)
    weak_share = sum(composition.get(name, 0.0) for name in _ACTION_WEAK)
    accounted = value_share + middle_share + weak_share
    middle_share += max(0.0, 1.0 - accounted)
    ordered = sorted(composition.items(), key=lambda item: -item[1])
    value_categories = [
        ranges.MADE_ZH.get(name, name)
        for name, share in ordered if name in _ACTION_VALUE_CORE and share >= 0.01
    ]
    middle_categories = [
        ranges.MADE_ZH.get(name, name)
        for name, share in ordered if name in _ACTION_MIDDLE and share >= 0.01
    ]
    weak_categories = [
        ranges.MADE_ZH.get(name, name)
        for name, share in ordered if name in _ACTION_WEAK and share >= 0.01
    ]
    if value_share >= 0.35 and weak_share >= 0.12 and middle_share <= 0.30:
        shape = "polar"
        shape_label = "明顯偏極化"
        value_threshold = (
            "、".join(value_categories[:4]) + " 為主要價值端"
            if value_categories else "兩對以上為主"
        )
        value_text = "、".join(value_categories[:4]) or "已驗證的強牌"
        weak_text = "、".join(weak_categories[:4]) or "已驗證的弱端"
        interpretation = (
            f"此 action range 的價值端主要由 {value_text} 構成，"
            f"弱端主要由 {weak_text} 構成，中段成牌較少；"
            "可描述成已驗證價值端加弱端詐唬候選，"
            "但不能簡化成 literal nuts-or-air"
        )
    elif middle_share >= 0.35:
        shape = "merged"
        shape_label = "merged／線性"
        if composition.get("top_pair", 0.0) >= 0.10:
            value_threshold = "頂對以上為主要價值端"
        elif composition.get("second_pair", 0.0) >= 0.10:
            value_threshold = "第二對以上也進入薄價值端"
        else:
            value_threshold = "價值端與中段牌力混合"
        interpretation = (
            "此 action range 含有大量一對類中段牌力，不是只由強牌與空氣組成"
        )
    else:
        shape = "mixed"
        shape_label = "混合結構"
        value_threshold = "沒有單一清楚門檻"
        interpretation = "此 action range 同時含強端、中段與弱端，沒有足夠證據貼純極化標籤"
    return {
        "action_code": code,
        "action_label": ranges.action_label(
            action_solution,
            any(
                (row.get("action") or {}).get("code") in {"F", "C"}
                for row in (solution.get("action_solutions") or [])
            ),
        ),
        "shape": shape,
        "shape_label": shape_label,
        "value_threshold": value_threshold,
        "value_core_share": value_share,
        "middle_share": middle_share,
        "weak_share": weak_share,
        "main_categories": [
            {
                "category": name,
                "label": ranges.MADE_ZH.get(name, name),
                "share": share,
            }
            for name, share in ordered[:6]
        ],
        "value_categories": value_categories,
        "middle_categories": middle_categories,
        "weak_categories": weak_categories,
        "representative_classes": _representative_classes_for_action(
            player_info, code,
        ),
        "interpretation": interpretation,
    }


def facing_allin_range(spot: dict, villain: str, villain_pi: dict) -> dict | None:
    """Describe the range already conditioned on Villain's preceding jam."""
    street = spot.get("street") or ""
    actions = str((spot.get("params") or {}).get(f"{street}_actions") or "")
    if not actions or actions.split("-")[-1] != "RAI":
        return None

    def rows(source: list[dict], labels: dict[str, str], *, skip=()) -> list[dict]:
        masses = [
            (ranges.normalize_category(row.get("name")), ranges.as_float(row.get("total_combos")))
            for row in source
            if row.get("name") not in skip and ranges.as_float(row.get("total_combos")) > 0
        ]
        total = sum(mass for _, mass in masses)
        return [
            {"category": name, "label": labels.get(name, name), "share": mass / total}
            for name, mass in sorted(masses, key=lambda item: -item[1])[:6]
            if name
        ]

    classes = sorted(
        (
            {"hand_class": name, "mass": ranges.as_float(counter.get("total_combos"))}
            for name, counter in (villain_pi.get("simple_hand_counters") or {}).items()
            if ranges.as_float(counter.get("total_combos")) > 0
        ),
        key=lambda row: -row["mass"],
    )[:8]
    made = rows(villain_pi.get("hand_categories") or [], ranges.MADE_ZH)
    draws = rows(villain_pi.get("draw_categories") or [], ranges.DRAW_ZH, skip={"no_draw"})
    if not made and not draws and not classes:
        return None
    street_label = street.capitalize()
    made_text = "、".join(row["label"] for row in made[:4])
    class_text = "、".join(row["hand_class"] for row in classes[:6])
    draw_text = "、".join(row["label"] for row in draws[:4])
    parts = []
    if made_text:
        parts.append(f"主要牌型是 {made_text}")
    if class_text:
        parts.append(f"代表 hand classes 有 {class_text}")
    if draw_text:
        parts.append(f"也包含 {draw_text}")
    if made_text and draw_text:
        parts.append("白話說，成牌負責取 value，聽牌則保留被跟注後的改善 equity")
    return {
        "actor": villain,
        "street": street,
        "action_code": "RAI",
        "action_label": "all-in",
        "main_categories": made,
        "draw_categories": draws,
        "representative_classes": classes,
        "interpretation": f"{villain} 在 {street_label} 的 all-in range：" + "；".join(parts),
    }


def allin_calling_math(facing_range: dict | None, node: dict,
                        combo_equity: float | None, hero: str,
                        hero_hand: str) -> dict | None:
    if not facing_range or combo_equity is None:
        return None
    required = node.get("pot_odds")
    if required is None or required < 0:
        return None
    enough = combo_equity >= required
    villain = facing_range["actor"]
    return {
        "required_equity": required,
        "combo_equity": combo_equity,
        "has_enough_equity": enough,
        "interpretation": (
            f"{hero} 跟注至少需要 {ranges.pct(required)}% equity；{hero_hand} 對這個 "
            f"{villain} all-in range 的 equity 約 {ranges.pct(combo_equity)}%，"
            f"所以{'可以跟注' if enough else '不夠，應該 fold'}"
        ),
    }


def range_strength_targets(
    solution: dict, player_info: dict, hero_hand: str,
) -> dict | None:
    """Locate Hero's current made hand against Villain's reachable range."""
    try:
        from hand_eval import showdown_rank_key

        board = (solution.get("game") or {}).get("board") or ""
        hero_key = showdown_rank_key(hero_hand, board)
    except (ImportError, TypeError, ValueError, IndexError):
        return None
    range_arr = player_info.get("range") or []
    if len(range_arr) != len(gf._COMBO_INDEX):
        return None
    board_cards = gf._get_board_cards(board)
    hero_cards = {hero_hand[:2], hero_hand[2:]}
    category_indices = solution.get("hand_categories_range") or []
    category_names = {
        row.get("index"): ranges.normalize_category(row.get("name"))
        for row in (player_info.get("hand_categories") or [])
    }
    buckets = {"ahead_of": {}, "behind": {}, "ties": {}}
    classes = {"ahead_of": {}, "behind": {}, "ties": {}}
    totals = {key: 0.0 for key in buckets}
    for idx, (c1, c2) in enumerate(gf._COMBO_INDEX):
        weight = ranges.as_float(range_arr[idx])
        if (
            weight <= 1e-9 or c1 in board_cards or c2 in board_cards
            or c1 in hero_cards or c2 in hero_cards
        ):
            continue
        try:
            villain_key = showdown_rank_key(c1 + c2, board)
        except ValueError:
            continue
        target = "ahead_of" if hero_key > villain_key else ("behind" if hero_key < villain_key else "ties")
        category = (
            category_names.get(category_indices[idx])
            if idx < len(category_indices) else None
        ) or "unknown"
        hand_class = gf._combo_to_hand_name(c1, c2)
        buckets[target][category] = buckets[target].get(category, 0.0) + weight
        classes[target][hand_class] = classes[target].get(hand_class, 0.0) + weight
        totals[target] += weight
    total = sum(totals.values())
    if total <= 0:
        return None

    def summarize(target: str) -> dict:
        return {
            "share": totals[target] / total,
            "categories": [
                {"category": name, "label": ranges.MADE_ZH.get(name, name), "mass": mass}
                for name, mass in sorted(
                    buckets[target].items(), key=lambda item: -item[1],
                )[:4]
            ],
            "classes": [
                {"hand_class": name, "mass": mass}
                for name, mass in sorted(
                    classes[target].items(), key=lambda item: -item[1],
                )[:5]
            ],
        }

    return {target: summarize(target) for target in buckets}


def _response_action_family(code: str) -> str:
    if code == "F":
        return "fold"
    if code in {"C", "X"}:
        return "continue"
    if code.startswith("R"):
        return "raise"
    return "other"


def _opponent_response_profile(
    response_solution: dict, hero_hand: str,
) -> dict | None:
    """Classify the opponent's solved response into value/bluff/protection targets."""
    actor = (response_solution.get("game") or {}).get("active_position")
    actor_pi = ranges.players(response_solution).get(actor)
    board = (response_solution.get("game") or {}).get("board") or ""
    if not actor_pi:
        return None
    try:
        from hand_eval import showdown_rank_key

        hero_key = showdown_rank_key(hero_hand, board)
    except (ImportError, TypeError, ValueError, IndexError):
        return None
    range_arr = actor_pi.get("range") or []
    if len(range_arr) != len(gf._COMBO_INDEX):
        return None
    category_indices = response_solution.get("hand_categories_range") or []
    category_names = {
        row.get("index"): ranges.normalize_category(row.get("name"))
        for row in (actor_pi.get("hand_categories") or [])
    }
    draw_indices = response_solution.get("draw_categories_range") or []
    draw_names = {
        row.get("index"): row.get("name")
        for row in (actor_pi.get("draw_categories") or [])
    }
    action_rows = [
        row for row in (response_solution.get("action_solutions") or [])
        if (row.get("action") or {}).get("code")
    ]
    if not action_rows:
        return None
    overall = {"fold": 0.0, "continue": 0.0, "raise": 0.0}
    for row in action_rows:
        family = _response_action_family((row.get("action") or {}).get("code") or "")
        if family in overall:
            overall[family] += ranges.as_float(row.get("total_frequency"))

    target_names = (
        "continues_worse", "folds_better", "continues_better",
        "folds_worse_with_equity", "folds_worse", "ties",
    )
    targets = {
        name: {"mass": 0.0, "categories": {}, "classes": {}, "draws": {}}
        for name in target_names
    }
    indifferent = {
        "mass": 0.0, "categories": {}, "classes": {}, "action_families": {},
    }
    unpaired_response = {
        "flush_draw": {"mass": 0.0, "fold": 0.0, "continue": 0.0, "raise": 0.0},
        "non_flush": {"mass": 0.0, "fold": 0.0, "continue": 0.0, "raise": 0.0},
    }
    board_cards = gf._get_board_cards(board)
    hero_cards = {hero_hand[:2], hero_hand[2:]}
    for idx, (c1, c2) in enumerate(gf._COMBO_INDEX):
        weight = ranges.as_float(range_arr[idx])
        if (
            weight <= 1e-9 or c1 in board_cards or c2 in board_cards
            or c1 in hero_cards or c2 in hero_cards
        ):
            continue
        try:
            villain_key = showdown_rank_key(c1 + c2, board)
        except ValueError:
            continue
        comparison = "worse" if villain_key < hero_key else ("better" if villain_key > hero_key else "tie")
        category = (
            category_names.get(category_indices[idx])
            if idx < len(category_indices) else None
        ) or "unknown"
        draw = draw_names.get(draw_indices[idx]) if idx < len(draw_indices) else None
        hand_class = gf._combo_to_hand_name(c1, c2)
        family_frequencies: dict[str, float] = {}
        for action_row in action_rows:
            code = (action_row.get("action") or {}).get("code") or ""
            strategies = action_row.get("strategy") or []
            frequency = ranges.as_float(strategies[idx]) if idx < len(strategies) else 0.0
            family = _response_action_family(code)
            if family in {"fold", "continue", "raise"}:
                family_frequencies[family] = family_frequencies.get(family, 0.0) + frequency
        if category in ranges.UNPAIRED_CATEGORIES:
            group = (
                "flush_draw"
                if draw in {"flush_draw", "nut_flush_draw", "combo_draw"}
                else "non_flush"
            )
            unpaired_response[group]["mass"] += weight
            for family, frequency in family_frequencies.items():
                unpaired_response[group][family] += weight * frequency
        meaningful_families = [
            frequency for frequency in family_frequencies.values()
            if frequency >= 0.10
        ]
        if len(meaningful_families) >= 2 and max(meaningful_families) <= 0.90:
            indifferent["mass"] += weight
            indifferent["categories"][category] = (
                indifferent["categories"].get(category, 0.0) + weight
            )
            indifferent["classes"][hand_class] = (
                indifferent["classes"].get(hand_class, 0.0) + weight
            )
            for family, frequency in family_frequencies.items():
                indifferent["action_families"][family] = (
                    indifferent["action_families"].get(family, 0.0)
                    + weight * frequency
                )
        for action_row in action_rows:
            code = (action_row.get("action") or {}).get("code") or ""
            strategies = action_row.get("strategy") or []
            frequency = ranges.as_float(strategies[idx]) if idx < len(strategies) else 0.0
            mass = weight * frequency
            if mass <= 1e-9:
                continue
            family = _response_action_family(code)
            if comparison == "tie":
                target = "ties"
            elif family == "fold" and comparison == "better":
                target = "folds_better"
            elif (
                family == "fold" and comparison == "worse" and len(board) < 10
                and (
                    (draw and draw != "no_draw")
                    or category in ranges.UNPAIRED_CATEGORIES
                )
            ):
                target = "folds_worse_with_equity"
            elif family == "fold":
                target = "folds_worse"
            elif comparison == "worse":
                target = "continues_worse"
            else:
                target = "continues_better"
            bucket = targets[target]
            bucket["mass"] += mass
            bucket["categories"][category] = bucket["categories"].get(category, 0.0) + mass
            bucket["classes"][hand_class] = bucket["classes"].get(hand_class, 0.0) + mass
            if draw and draw != "no_draw":
                bucket["draws"][draw] = bucket["draws"].get(draw, 0.0) + mass

    total_mass = sum(bucket["mass"] for bucket in targets.values())
    if total_mass <= 0:
        return None
    for bucket in targets.values():
        bucket["share"] = bucket["mass"] / total_mass
        bucket["categories"] = [
            {"category": name, "label": ranges.MADE_ZH.get(name, name), "mass": mass}
            for name, mass in sorted(
                bucket["categories"].items(), key=lambda item: -item[1],
            )[:4]
        ]
        bucket["classes"] = [
            {"hand_class": name, "mass": mass}
            for name, mass in sorted(
                bucket["classes"].items(), key=lambda item: -item[1],
            )[:5]
        ]
        bucket["draws"] = [
            {"draw": name, "label": ranges.DRAW_ZH.get(name, name), "mass": mass}
            for name, mass in sorted(
                bucket["draws"].items(), key=lambda item: -item[1],
            )[:3]
        ]
    indifferent["share"] = indifferent["mass"] / total_mass
    indifferent["categories"] = [
        {"category": name, "label": ranges.MADE_ZH.get(name, name), "mass": mass}
        for name, mass in sorted(
            indifferent["categories"].items(), key=lambda item: -item[1],
        )[:4]
    ]
    indifferent["classes"] = [
        {"hand_class": name, "mass": mass}
        for name, mass in sorted(
            indifferent["classes"].items(), key=lambda item: -item[1],
        )[:5]
    ]
    if indifferent["mass"] > 0:
        indifferent["action_families"] = {
            family: mass / indifferent["mass"]
            for family, mass in indifferent["action_families"].items()
        }
    for group in unpaired_response.values():
        mass = group["mass"]
        if mass > 0:
            for family in ("fold", "continue", "raise"):
                group[family] /= mass
    return {
        "actor": actor,
        "board": board,
        "overall": overall,
        "targets": targets,
        "indifferent": indifferent,
        "unpaired_response": unpaired_response,
        "scope": (
            "只描述對手在這個 exact action 後的 solved response；"
            "價值、詐唬與 protection 目標均由目前已成牌比較和實際 fold/continue bucket 推得"
        ),
    }


def aggressive_branch_action(
    actions: list[dict], actual: dict | None, preferred: dict,
) -> dict | None:
    """Choose the action whose job should be explained.

    Explain the real bet/raise when Hero took one.  When Hero checked, explain
    the solver's main aggressive alternative so the check can be contrasted
    against an actual value/bluff/protection branch rather than generic prose.
    """
    if actual and (actual.get("code") or "").startswith("R"):
        return actual
    if (preferred.get("code") or "").startswith("R"):
        return preferred
    aggressive = [row for row in actions if (row.get("code") or "").startswith("R")]
    return max(aggressive, key=lambda row: row.get("frequency", 0.0), default=None)


def _target_names(bucket: dict | None, *, limit: int = 3) -> list[str]:
    if not bucket:
        return []
    if "share" in bucket and ranges.as_float(bucket.get("share")) < 0.005:
        return []
    floor = ranges.as_float(bucket.get("mass")) * 0.05
    classes = [
        row["hand_class"] for row in bucket.get("classes") or []
        if ranges.as_float(row.get("mass")) >= floor
    ]
    if classes:
        return classes[:limit]
    return [row["label"] for row in (bucket.get("categories") or [])[:limit]]


def _target_phrase(bucket: dict | None, *, limit: int = 4) -> str:
    if not bucket:
        return ""
    floor = ranges.as_float(bucket.get("mass")) * 0.05
    categories = [
        row["label"] for row in bucket.get("categories") or []
        if ranges.as_float(row.get("mass")) >= floor
    ][:3]
    classes = [
        row["hand_class"] for row in bucket.get("classes") or []
        if ranges.as_float(row.get("mass")) >= floor
    ][:limit]
    if categories and classes:
        return f"{'、'.join(categories)}（如 {'、'.join(classes)}）"
    return "、".join(categories or classes)


def _aggression_job_story(decision: dict) -> dict | None:
    profile = decision.get("opponent_response_profile") or {}
    targets = profile.get("targets") or {}
    if not profile:
        return None
    value_targets = _target_names(targets.get("continues_worse"))
    bluff_targets = _target_names(targets.get("folds_better"))
    protection_targets = _target_names(targets.get("folds_worse_with_equity"))
    better_continues = _target_names(targets.get("continues_better"))
    indifferent = profile.get("indifferent") or {}
    indifferent_targets = (
        _target_names(indifferent, limit=4)
        if ranges.as_float(indifferent.get("share")) >= 0.03 else []
    )
    unpaired = profile.get("unpaired_response") or {}
    non_flush = unpaired.get("non_flush") or {}
    flush_draw = unpaired.get("flush_draw") or {}
    fold_pressure_summary = None
    fold_categories = {
        row.get("category")
        for row in (targets.get("folds_worse_with_equity") or {}).get("categories") or []
    }
    if (
        {"no_made_hand", "ace_high", "king_high"} <= fold_categories
        and ranges.as_float(non_flush.get("mass")) > 0
        and ranges.as_float(non_flush.get("fold")) >= 0.50
        and ranges.as_float(flush_draw.get("mass")) > 0
        and ranges.as_float(flush_draw.get("continue")) + ranges.as_float(flush_draw.get("raise")) >= 0.60
    ):
        actor = profile.get("actor") or "對手"
        fold_pressure_summary = (
            f"{actor} 會棄掉大量沒有同花聽牌的未成牌、A 高與 K 高；"
            "同花聽牌則多數繼續"
        )
    role = decision.get("hero_role") or {}
    made = role.get("made_hand")
    live_draws = role.get("live_draws") or []
    is_unmade_draw = made in ranges.UNPAIRED_CATEGORIES and bool(live_draws)
    if is_unmade_draw:
        # A draw occasionally being called by an even weaker draw is not the
        # useful meaning of "value bet".  Its main job is fold pressure plus
        # retained improvement equity when stronger hands continue.
        value_targets = []
    jobs = []
    if value_targets:
        jobs.append("value")
    if bluff_targets:
        jobs.append("bluff")
    if protection_targets:
        jobs.append("protection")
    if is_unmade_draw:
        combo_job = "semi_bluff"
    elif len(jobs) >= 2 or (value_targets and live_draws):
        combo_job = "hybrid"
    elif jobs:
        combo_job = jobs[0]
    else:
        combo_job = "range_construction"
    pieces = []
    if value_targets:
        pieces.append(
            f"較差的{_target_phrase(targets.get('continues_worse'))}仍會繼續，"
            "形成 value 來源"
        )
    if bluff_targets:
        pieces.append(
            f"較好的{_target_phrase(targets.get('folds_better'))}會棄牌，"
            "形成詐唬收益"
        )
    if protection_targets:
        pieces.append(
            f"目前較差但仍有改善 equity 的"
            f"{_target_phrase(targets.get('folds_worse_with_equity'))}會棄牌，"
            "形成 protection／equity denial"
        )
    if fold_pressure_summary:
        pieces.append(fold_pressure_summary)
    if better_continues:
        pieces.append(
            f"更強的{_target_phrase(targets.get('continues_better'))}仍會繼續，"
            "不能把此動作當純 value"
        )
    if is_unmade_draw:
        pieces.append(
            f"被跟注時仍靠{role.get('draw_summary')}保留改善 equity，"
            "所以這是半詐唬而不是薄 value"
        )
    if indifferent_targets:
        families = [
            {"fold": "fold", "continue": "call/continue", "raise": "raise/all-in"}.get(
                family, family,
            )
            for family, frequency in (indifferent.get("action_families") or {}).items()
            if frequency >= 0.10
        ]
        pieces.append(
            f"同時把{_target_phrase(indifferent)}推進"
            f"{'／'.join(families)}混合的 indifferent 邊界，"
            "說明這部分 range 接近無差異"
        )
    return {
        "combo_job": combo_job,
        "is_alternative": not (
            decision.get("aggressive_branch_is_actual")
            or decision.get("aggressive_branch_is_preferred")
        ),
        "value_targets": value_targets,
        "bluff_targets": bluff_targets,
        "protection_targets": protection_targets,
        "better_continues": better_continues,
        "indifferent_targets": indifferent_targets,
        "fold_pressure_summary": fold_pressure_summary,
        "interpretation": "；".join(pieces),
        "scope": profile.get("scope"),
    }


def _check_story(decision: dict) -> dict | None:
    actual = decision.get("actual_action") or {}
    # Explain checks only when the exact combo is genuinely in solver's check
    # mix.  A zero-frequency check with a pure recommended bet is a mistake to
    # correct, not an action that deserves a fabricated pot-control/free-card
    # rationale.
    if actual.get("code") != "X" or ranges.as_float(actual.get("frequency")) < 0.01:
        return None
    strength = decision.get("relative_strength") or {}
    ahead = _target_names(strength.get("ahead_of"))
    behind = _target_names(strength.get("behind"))
    role = decision.get("hero_role") or {}
    node = decision.get("node_context") or {}
    branch_job = decision.get("aggression_job") or {}
    reasons = []
    if ahead or behind:
        relation = []
        if ahead:
            relation.append(f"目前領先{'、'.join(ahead)}")
        if behind:
            relation.append(f"落後{'、'.join(behind)}")
        reasons.append(
            f"Hero 位於{role.get('range_band')}，" + "、但".join(relation)
        )
    if role.get("live_draws") and node.get("hero_relative_position") == "IP":
        reasons.append(
            f"IP 過牌可免費保留{role.get('draw_summary')}到下一張牌的 realization"
        )
    response = decision.get("opponent_response_profile") or {}
    raise_frequency = (response.get("overall") or {}).get("raise", 0.0)
    if raise_frequency >= 0.10:
        reasons.append("避免把中段牌力立即放進會遭遇大量 raise／all-in 的分支")
    if branch_job.get("interpretation"):
        reasons.append(
            f"若改走 {decision['action_range_profile']['action_label']}，其工作是："
            f"{branch_job['interpretation']}"
        )
    if not reasons:
        return None
    check_comp = decision.get("check_range_composition") or {}
    protected = sum(
        check_comp.get(name, 0.0)
        for name in _ACTION_VALUE_CORE | {"overpair", "top_pair"}
    )
    return {
        "ahead_of": ahead,
        "behind": behind,
        "free_card": bool(
            role.get("live_draws") and node.get("hero_relative_position") == "IP"
        ),
        "alternative_action": (decision.get("action_range_profile") or {}).get("action_label"),
        "alternative_job": branch_job,
        "check_strong_share": protected,
        "interpretation": "；".join(reasons),
    }


def enrich_action_job(decision: dict, response_loader) -> None:
    """Use the actual successor node to identify who calls, folds and raises."""
    code = (decision.get("aggressive_branch") or {}).get("code") or ""
    params = dict(decision.get("_spot_params") or {})
    if not params or not code.startswith("R"):
        return
    key = f"{decision['street']}_actions"
    params[key] = "-".join(filter(None, (params.get(key), code)))
    try:
        response_solution = response_loader(params)
    except Exception as exc:
        logging.getLogger(__name__).warning("No response evidence for %s %s: %s", key, code, exc)
        return
    if not response_solution:
        return
    decision["opponent_response_profile"] = _opponent_response_profile(
        response_solution, decision["hero_hand"],
    )
    decision["aggression_job"] = _aggression_job_story(decision)
    decision["check_story"] = _check_story(decision)
    set_drivers(decision)


def set_drivers(decision: dict) -> None:
    mechanisms = select_causal_mechanisms(decision)
    decision["causal_mechanisms"] = mechanisms
    decision["drivers"] = {
        "primary": mechanisms[0]["title"],
        "secondary": mechanisms[1]["title"] if len(mechanisms) > 1 else None,
    }
