"""Action composition, opponent responses and their strategic implications."""
from __future__ import annotations

import logging
from collections import Counter
from functools import cache

from src.solver import strategy as solver_strategy
from src.coach import ranges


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
    player_info: dict, code: str, *, limit: int = 6,
) -> list[dict]:
    counters = player_info.get("simple_hand_counters") or {}
    masses = {name: ranges.as_float((row.get("actions_total_combos") or {}).get(code))
              for name, row in counters.items()}
    return [{"hand_class": name} for name, mass in Counter(masses).most_common(limit) if mass > 0]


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
    if value_share >= 0.35 and weak_share >= 0.12 and middle_share <= 0.30:
        shape_label = "明顯偏極化"

        def labels(group):
            names = sorted(composition, key=composition.get, reverse=True)
            return "、".join([ranges.MADE_ZH.get(n, n) for n in names
                              if n in group and composition[n] >= 0.01][:4])

        value_text = labels(_ACTION_VALUE_CORE) or "已驗證的強牌"
        weak_text = labels(_ACTION_WEAK) or "已驗證的弱端"
        interpretation = (
            f"此 action range 的價值端主要由 {value_text} 構成，"
            f"弱端主要由 {weak_text} 構成，中段成牌較少；"
            "可描述成已驗證價值端加弱端詐唬候選，"
            "但不能簡化成 literal nuts-or-air"
        )
    elif middle_share >= 0.35:
        shape_label = "merged／線性"
        interpretation = (
            "此 action range 含有大量一對類中段牌力，不是只由強牌與空氣組成"
        )
    else:
        shape_label = "混合結構"
        interpretation = "此 action range 同時含強端、中段與弱端，沒有足夠證據貼純極化標籤"
    return {
        "action_label": ranges.action_label(
            action_solution,
            any(
                (row.get("action") or {}).get("code") in {"F", "C"}
                for row in (solution.get("action_solutions") or [])
            ),
        ),
        "shape_label": shape_label,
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

    def labels(key, names, exclude=None):
        rows = villain_pi.get(key) or []
        sorted_rows = sorted(rows, key=lambda r: -ranges.as_float(r.get("total_combos")))
        return [names.get(name, name) for row in sorted_rows
                if ranges.as_float(row.get("total_combos")) > 0
                and (name := ranges.normalize_category(row.get("name"))) and name != exclude][:4]

    counters = villain_pi.get("simple_hand_counters") or {}
    masses = {k: ranges.as_float(row.get("total_combos")) for k, row in counters.items()}
    classes = [name for name, mass in Counter(masses).most_common(6) if mass > 0]
    made = labels("hand_categories", ranges.MADE_ZH)
    draws = labels("draw_categories", ranges.DRAW_ZH, "no_draw")
    if not made and not draws and not classes:
        return None
    parts = []
    if made:
        parts.append("主要牌型是 " + "、".join(made))
    if classes:
        parts.append("代表 hand classes 有 " + "、".join(classes))
    if draws:
        parts.append("也包含 " + "、".join(draws))
    if made and draws:
        parts.append("白話說，成牌負責取 value，聽牌則保留被跟注後的改善 equity")
    return {
        "actor": villain,
        "interpretation": f"{villain} 在 {street.capitalize()} 的 all-in range：" + "；".join(parts),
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
        "interpretation": (
            f"{hero} 跟注至少需要 {ranges.pct(required)}% equity；{hero_hand} 對這個 "
            f"{villain} all-in range 的 equity 約 {ranges.pct(combo_equity)}%，"
            f"所以{'可以跟注' if enough else '不夠，應該 fold'}"
        ),
    }


def _ranked_combos(board, hero_hand, weights, rank):
    """Yield reachable villain combos, excluding Hero and the board."""
    if len(weights) != len(solver_strategy._COMBO_INDEX):
        return
    try:
        hero_key = rank(hero_hand, board)
    except (TypeError, ValueError, IndexError):
        return
    blocked = solver_strategy._get_board_cards(board) | {hero_hand[:2], hero_hand[2:]}
    for idx, (c1, c2) in enumerate(solver_strategy._COMBO_INDEX):
        weight = ranges.as_float(weights[idx])
        if weight <= 1e-9 or c1 in blocked or c2 in blocked:
            continue
        try:
            villain_key = rank(c1 + c2, board)
        except ValueError:
            continue
        comparison = "worse" if villain_key < hero_key else ("better" if villain_key > hero_key else "tie")
        yield idx, weight, comparison, solver_strategy._combo_to_hand_name(c1, c2)


def _check_targets(decision, solution, rank):
    """Compare the original opposing range before conditioning on a bet."""
    villain = ranges.players(solution)[decision["villain"]]
    classes = {"worse": Counter(), "better": Counter()}
    totals = {"worse": 0.0, "better": 0.0, "tie": 0.0}
    combos = _ranked_combos(decision["board"], decision["hero_hand"], villain.get("range") or [], rank)
    for _, weight, comparison, name in combos:
        totals[comparison] += weight
        if comparison != "tie":
            classes[comparison][name] += weight
    total = sum(totals.values())

    def examples(side):
        if not total or totals[side] / total < 0.005:
            return []
        return [name for name, _ in classes[side].most_common(3)]

    return examples("worse"), examples("better")


def _response_action_family(code: str) -> str:
    if code == "F":
        return "fold"
    if code in {"C", "X"}:
        return "continue"
    if code.startswith("R"):
        return "raise"
    return "other"


def _opponent_response_profile(
    response_solution: dict, hero_hand: str, rank,
) -> dict | None:
    """Classify the opponent's solved response into value/bluff/protection targets."""
    actor = (response_solution.get("game") or {}).get("active_position")
    actor_pi = ranges.players(response_solution).get(actor)
    board = (response_solution.get("game") or {}).get("board") or ""
    if not actor_pi:
        return None
    range_arr = actor_pi.get("range") or []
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
    action_rows = []
    overall = {"fold": 0.0, "continue": 0.0, "raise": 0.0}
    for row in response_solution.get("action_solutions") or []:
        code = (row.get("action") or {}).get("code")
        if not code:
            continue
        family = _response_action_family(code)
        action_rows.append((family, row.get("strategy") or []))
        if family in overall:
            overall[family] += ranges.as_float(row.get("total_frequency"))
    if not action_rows:
        return None

    def bucket():
        return {"mass": 0.0, "categories": Counter(), "classes": Counter()}

    def add(target, category, hand_class, mass):
        target["mass"] += mass
        target["categories"][category] += mass
        target["classes"][hand_class] += mass

    targets = {name: bucket() for name in (
        "continues_worse", "folds_better", "continues_better", "folds_worse_with_equity",
    )}
    indifferent = bucket()
    families = Counter()
    unpaired_response = {"flush_draw": Counter(), "non_flush": Counter()}
    total_mass = 0.0
    for idx, weight, comparison, hand_class in _ranked_combos(board, hero_hand, range_arr, rank):
        category = (
            category_names.get(category_indices[idx])
            if idx < len(category_indices) else None
        ) or "unknown"
        draw = draw_names.get(draw_indices[idx]) if idx < len(draw_indices) else None
        family_frequencies: dict[str, float] = {}
        for family, strategies in action_rows:
            frequency = ranges.as_float(strategies[idx]) if idx < len(strategies) else 0.0
            if family in overall:
                family_frequencies[family] = family_frequencies.get(family, 0.0) + frequency
            mass = weight * frequency
            if mass <= 1e-9:
                continue
            # Ties and air folds count in the denominator but cannot explain an action.
            total_mass += mass
            if comparison == "tie":
                continue
            if family != "fold":
                target = "continues_" + comparison
            elif comparison == "better":
                target = "folds_better"
            elif len(board) < 10 and ((draw and draw != "no_draw") or category in ranges.UNPAIRED_CATEGORIES):
                target = "folds_worse_with_equity"
            else:
                continue
            add(targets[target], category, hand_class, mass)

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
            add(indifferent, category, hand_class, weight)
            for family, frequency in family_frequencies.items():
                families[family] += weight * frequency

    if total_mass <= 0:
        return None
    for group in [*targets.values(), indifferent]:
        group["share"] = group["mass"] / total_mass
        group["categories"] = [
            {"category": name, "label": ranges.MADE_ZH.get(name, name), "mass": mass}
            for name, mass in group["categories"].most_common(4)
        ]
        group["classes"] = [
            {"hand_class": name, "mass": mass}
            for name, mass in group["classes"].most_common(5)
        ]
    indifferent["action_families"] = {
        family: mass / indifferent["mass"] for family, mass in families.items()
    }
    for group in unpaired_response.values():
        mass = group["mass"]
        if mass > 0:
            for family in ("fold", "continue", "raise"):
                group[family] /= mass
    return {
        "actor": actor,
        "overall": overall,
        "targets": targets,
        "indifferent": indifferent,
        "unpaired_response": unpaired_response,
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
        "is_alternative": decision.get("aggressive_branch") not in (
            decision.get("actual_action"), decision.get("preferred_action"),
        ),
        "value_targets": value_targets,
        "bluff_targets": bluff_targets,
        "protection_targets": protection_targets,
        "indifferent_targets": indifferent_targets,
        "fold_pressure_summary": fold_pressure_summary,
        "interpretation": "；".join(pieces),
    }


def _check_story(decision: dict, solution: dict, rank) -> dict | None:
    actual = decision.get("actual_action") or {}
    # Explain checks only when the exact combo is genuinely in solver's check
    # mix.  A zero-frequency check with a pure recommended bet is a mistake to
    # correct, not an action that deserves a fabricated pot-control/free-card
    # rationale.
    if actual.get("code") != "X" or ranges.as_float(actual.get("frequency")) < 0.01:
        return None
    ahead, behind = _check_targets(decision, solution, rank)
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
    return {
        "ahead_of": ahead,
        "behind": behind,
        "free_card": bool(
            role.get("live_draws") and node.get("hero_relative_position") == "IP"
        ),
        "interpretation": "；".join(reasons),
    }


def enrich_action_job(decision: dict, spot: dict, solution: dict, response_loader) -> None:
    """Use the actual successor node to identify who calls, folds and raises."""
    code = (decision.get("aggressive_branch") or {}).get("code") or ""
    params = dict(spot.get("params") or {})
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
    from src.hands.eval import showdown_rank_key

    # Only ranks are shared. Parent and response ranges and categories can differ.
    rank = cache(showdown_rank_key)
    decision["opponent_response_profile"] = _opponent_response_profile(
        response_solution, decision["hero_hand"], rank,
    )
    decision["aggression_job"] = _aggression_job_story(decision)
    decision["check_story"] = _check_story(decision, solution, rank)
