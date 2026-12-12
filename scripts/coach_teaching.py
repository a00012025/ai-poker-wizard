"""Select teaching decisions and build a deterministic chronological fallback."""
from __future__ import annotations

from collections import Counter

from coach_audit import audit_draft, numeric_evidence
import coach_decisions as decisions_api
import coach_responses as responses


def _decision_verdict(decision: dict) -> str:
    """Render one compact, deterministic verdict for the narrator contract."""
    def scoped(verdict: str) -> str:
        if decision.get("confidence") == "medium":
            return verdict + "（這個 combo 只少量到達此節點）"
        return verdict

    actual = decision.get("actual_action")
    if decision.get("preflop_range_only"):
        return decisions_api.range_only_reach_sentence(decision.get("preflop_range_fact") or {})
    if decision.get("off_tree"):
        label = (actual or {}).get("label") or "實戰動作"
        return (
            f"{label} 屬 off-tree：這個 combo 0% 到達此節點，"
            "沒有 solver 對照，無法判定對錯"
        )
    preferred = decision["preferred_action"]
    loss = decision.get("ev_loss_pot") or 0.0
    if not actual:
        return scoped(f"solver 最偏好 {preferred['label']}")
    if loss >= 0.003:
        return scoped(f"{actual['label']} 有實質 EV 損失，應偏向 {preferred['label']}")
    if actual.get("code") == preferred.get("code"):
        purity = "幾乎純用" if preferred.get("frequency", 0.0) >= 0.97 else "最常用"
        return scoped(f"{actual['label']} 正確，solver {purity}這個動作")
    if actual.get("frequency", 0.0) >= 0.01:
        return scoped(
            f"solver 會混合使用 {actual['label']}，"
            f"但更常選 {preferred['label']}"
        )
    return scoped(
        f"{actual['label']} 的 EV 影響很小，但不在可採信的 solver mix，"
        f"應偏向 {preferred['label']}"
    )


def _decision_brief_reason(decision: dict) -> str:
    """One grounded reason for the sequential street-by-street review."""
    if decision.get("preflop_range_only"):
        return "另有 Hero 整體應對範圍及對手 all-in 範圍可參考"
    if decision.get("off_tree"):
        return "這個 exact combo 在 solver 中 0% 到達，缺少可比較的 action EV"
    if decision.get("street") == "preflop":
        actions = sorted(
            decision["available_actions"], key=lambda row: row["frequency"], reverse=True,
        )
        mix = "，".join(
            f"{round(100 * action['frequency'], 1):g}% {action['label']}"
            for action in actions if action["frequency"] >= 0.01
        )
        roles = decision.get("preflop_roles") or {}
        opener = next((pos for pos, role in roles.items() if role == "opener"), None)
        heading = (
            f"{decision['hero']} 面對 {opener} 開池，"
            if opener and opener != decision["hero"] and not any(
                role.endswith("bettor") for role in roles.values()
            ) else ""
        )
        note = f"{heading}{decision['hero_hand']} 的策略是 {mix}"
        range_call = decision.get("preflop_range_call_comparison")
        if range_call is not None:
            note += (
                f"。{decision['hero']} 整體範圍僅跟注 {range_call:.1%}，"
                f"{decision['hero_hand']} 在這個節點明顯偏向用跟注防守"
            )
        if decision.get("close_preflop_mix_evs"):
            note += "。這些分支的 EV 接近"
            if decision["preferred_action"]["code"] == "C" and range_call is not None:
                note += "，可以把跟注當成這個節點的預設打法"
        return note
    if decision.get("draw_aggression"):
        story = decision["draw_aggression"]
        return (
            f"目前仍是未成牌，equity 來自{'與'.join(story['draw_labels'])}，"
            "solver 把它分配到 raise/all-in 而非被動 call"
        )
    if decision.get("showdown_value"):
        story = decision["showdown_value"]
        return (
            f"{story['made_hand_label']}仍領先對手下注 range 中的未成牌聽牌，"
            "配合價格不應 fold"
        )
    if decision.get("equity_denial"):
        return decision["equity_denial"]["interpretation"].split("。", 1)[0]
    if decision.get("check_story"):
        return decision["check_story"]["interpretation"].split("；", 1)[0]
    if decision.get("aggression_job"):
        return decision["aggression_job"]["interpretation"].split("；", 1)[0]
    if decision.get("mix_strategy"):
        return decision["mix_strategy"]["interpretation"].split("；", 1)[0]
    role = decision.get("hero_role") or {}
    plan = decision.get("range_plan") or {}
    if plan.get("strength") in {"very_strong", "strong"}:
        return (
            f"{plan.get('text')}，而這手是{role.get('range_band')}的"
            f"{role.get('made_hand_label')}、{role.get('draw_summary', role.get('draw_label'))}"
        )
    contract = decision.get("action_contract") or {}
    if contract.get("summary"):
        return contract["summary"]
    return "exact combo 的 solver action 與目前牌力角色一致"


def _label_all_decisions(decisions: list[dict]) -> None:
    """Assign stable labels that distinguish multiple decisions on one street."""
    totals = Counter(row["street"] for row in decisions)
    seen = Counter()
    for index, decision in enumerate(decisions, 1):
        street = decision["street"]
        seen[street] += 1
        label = street.capitalize()
        if totals[street] > 1:
            number = seen[street]
            label += " " + ("①②③④⑤⑥"[number - 1] if number <= 6 else str(number))
        decision["decision_id"] = f"D{index}"
        decision["coverage_label"] = label
        decision["coverage_verdict"] = _decision_verdict(decision)
        decision["coverage_reason"] = _decision_brief_reason(decision)


def _teaching_score(decision: dict) -> float:
    score = min(5.0, (decision.get("ev_loss_pot") or 0.0) * 20)
    if decision["range_plan"]["strength"] in {"very_strong", "strong"}:
        score += 1.5
    score += min(2.0, sum(abs(row["gap"]) for row in decision["range_evidence"]) * 8)
    score += sum(bool(decision.get(key)) for key in ("size_structure", "action_range_profile"))
    score += 1.5 * sum(bool(decision.get(key)) for key in ("size_choice", "suit_split", "allin_calling_math"))
    if decision.get("blocker") and decision["blocker"]["direction"] != "neutral":
        score += 1.0
    if any(decision.get(key) for key in ("equity_denial", "defense_price", "showdown_value", "draw_aggression")):
        score += 1.5
    if (decision.get("range_equity") or {}).get("use") != "omit":
        score += 0.5
    return score


def _teaching_focus(decisions):
    scored = [row for row in decisions if row["street"] != "preflop" and not row.get("off_tree")]
    if not scored:
        return [row for row in decisions if row.get("preflop_range_only")][:1]
    errors = [row for row in scored if (row.get("ev_loss_pot") or 0) >= 0.003]
    if errors:
        selected = sorted(errors, key=lambda row: row["ev_loss_pot"], reverse=True)[:2]
    else:
        # A check-raise includes the earlier check and takes priority over it.
        last = {row["street"]: row for row in scored}
        selected = sorted(
            scored,
            key=lambda row: (row is last[row["street"]], _teaching_score(row)),
            reverse=True,
        )[:2]
    return sorted(selected, key=lambda row: ("flop", "turn", "river").index(row["street"]))


def _covered_nodes(context, hand):
    previous = {}
    for spot, solution in zip(context.get("hero_spots") or [], context.get("solutions") or []):
        if not solution:
            continue
        if spot.get("street") == "preflop":
            row = decisions_api.preflop_decision(context, spot, solution, hand)
            if not row:
                continue
            hero = row["hero"]
            if row.get("preferred_action"):
                previous[hero] = row
            elif row.get("preflop_range_only") and hero in previous:
                prior = previous[hero]
                action = prior["preferred_action"]
                roles = prior.get("preflop_roles") or {}
                fact = row["preflop_range_fact"]
                fact["previous_action"] = {
                    "code": action["code"],
                    "frequency": action["frequency"],
                    "opener": next((pos for pos, role in roles.items() if role == "opener"), None),
                }
                fact["interpretation"] = decisions_api.range_only_reach_sentence(fact)
        else:
            row = decisions_api.postflop_decision(context, spot, solution, hand, include_off_tree=True)
        if row:
            yield row, spot, solution


def build_teaching_digest(context: dict, *, response_loader=None) -> dict | None:
    """Cover every solved Hero decision and select at most two to teach deeply."""
    if context.get("no_hero_hand"):
        return None
    hand = decisions_api.hero_hand_or_preflop_class(context)
    nodes = list(_covered_nodes(context, hand)) if hand else []
    all_decisions = [row for row, _, _ in nodes]
    if not all_decisions:
        return None
    if context.get("single_stack_note"):
        for row in all_decisions:
            row["ev_loss_bb"] = row["ev_loss_pot"] = None
    selected = _teaching_focus(all_decisions)
    if response_loader:
        for row in selected:
            spot, solution = next((spot, sol) for node, spot, sol in nodes if node is row)
            responses.enrich_action_job(row, spot, solution, response_loader)
    _label_all_decisions(all_decisions)
    if context.get("single_stack_note"):
        for row in all_decisions:
            row["coverage_verdict"] = "不等籌碼近似，僅參考解中策略"

    hand = context.get("hand") or {}
    observed_streets = [
        name for name, street in zip(("flop", "turn", "river"), hand.get("streets") or [])
        if street
    ]
    missing_streets = [
        name for name in observed_streets
        if not any(row["street"] == name for row in all_decisions)
    ]
    caveats = [context[key] for key in ("single_stack_note", "multiway_note") if context.get(key)]
    if missing_streets:
        caveats.append("、".join(name.capitalize() for name in missing_streets) + " 未評分：缺少可用的精確手牌 solver 對照")
    validation_warning = (context.get("validation") or {}).get("user_warning")
    if validation_warning:
        caveats.append("手牌解析有 validation warning，教學結論需降級看待")
    if any((spot.get("depth_caveat") for spot in (context.get("hero_spots") or []))):
        caveats.append("不同街使用的 solver depth bucket 不完全一致")
    digest_confidence = (
        "medium"
        if caveats or any(row.get("confidence") == "medium" for row in all_decisions)
        else "high"
    )
    return {
        "confidence": digest_confidence,
        "all_decisions": all_decisions,
        "decisions": selected,
        **numeric_evidence(context, all_decisions, selected),
        "caveats": caveats,
        "ungraded_streets": missing_streets,
    }


def _aggression_targets(job: dict, bluff_limit: int) -> str:
    targets = []
    if job.get("value_targets"):
        targets.append("向 " + "、".join(job["value_targets"][:2]) + " 取 value")
    if job.get("bluff_targets"):
        targets.append("逼 " + "、".join(job["bluff_targets"][:bluff_limit]) + " 棄牌")
    if job.get("fold_pressure_summary"):
        targets.append(job["fold_pressure_summary"])
    elif job.get("protection_targets"):
        targets.append("拒絕 " + "、".join(job["protection_targets"][:2]) + " 的 equity")
    return "、".join(targets)


def render_fallback(digest: dict) -> str:
    """Chronological, solver-grounded safety net when both LLM drafts fail."""
    coverage = digest.get("all_decisions") or digest["decisions"]
    focus = digest["decisions"]
    primary = max(
        coverage,
        key=lambda row: (
            row.get("ev_loss_pot") or 0.0,
            row.get("ev_loss_bb") or 0.0,
        ),
    ) if coverage else (focus[0] if focus else {})
    reasons = []
    for decision in focus:
        if decision.get("preflop_range_only"):
            continue
        role = decision["hero_role"]
        pieces = []
        if decision.get("facing_action_range"):
            pieces.append(decision["facing_action_range"]["interpretation"])
        if decision.get("allin_calling_math"):
            pieces.append(decision["allin_calling_math"]["interpretation"])
        range_context = decisions_api.range_context_overview(decision)
        if range_context:
            profile = decision.get("action_range_profile") or {}
            pieces.append(
                f"{decision['hero']} 的 {decision['street'].capitalize()} "
                f"{profile.get('action_label')} range 是{profile.get('shape_label')}"
            )
        if decision.get("suit_split"):
            pieces.append(decision["suit_split"]["interpretation"].rstrip("。"))
        if decision.get("check_story"):
            check = decision["check_story"]
            relation = []
            if check.get("ahead_of"):
                relation.append("領先 " + "、".join(check["ahead_of"][:2]))
            if check.get("behind"):
                relation.append("落後 " + "、".join(check["behind"][:2]))
            check_reason = (
                f"{decision['street'].capitalize()} 過牌的理由是：{decision['hero_hand']} 位於"
                f" {role['range_band']}，{'、'.join(relation)}"
            )
            if check.get("free_card"):
                check_reason += (
                    f"；IP 可以免費保留{role.get('draw_summary')}的 realization"
                )
            pieces.append(check_reason)
            job = decision.get("aggression_job") or {}
            profile = decision.get("action_range_profile") or {}
            pieces.append(
                f"相對地，{profile.get('action_label')} 是{profile.get('shape_label')}，"
                + _aggression_targets(job, bluff_limit=2)
            )
        elif decision.get("aggression_job"):
            profile = decision.get("action_range_profile") or {}
            job = decision["aggression_job"]
            job_label = {
                "value": "價值下注",
                "bluff": "詐唬",
                "protection": "保護下注",
                "semi_bluff": "半詐唬",
                "hybrid": "複合任務",
            }.get(job.get("combo_job"), "進攻候選")
            pieces.append(
                f"{decision['hero_hand']} 是 {role['range_band']}的"
                f"{role['made_hand_label']}，在 {profile.get('action_label', '這個進攻動作')}"
                f" 中負責{job_label}；" + _aggression_targets(job, bluff_limit=3)
            )
            if job.get("combo_job") == "semi_bluff":
                pieces.append(
                    f"{decision['hero_hand']} 被跟注後仍靠{role.get('draw_summary')}改善，屬半詐唬"
                )
            if job.get("indifferent_targets"):
                pieces.append(
                    "同時把 " + "、".join(job["indifferent_targets"][:2])
                    + " 推入 indifferent 決策"
                )
        elif decision.get("draw_aggression"):
            pieces.append(decision["draw_aggression"]["interpretation"])
        elif decision.get("equity_denial"):
            pieces.append(decision["equity_denial"]["interpretation"])
        elif decision.get("mix_strategy"):
            pieces.append(decision["mix_strategy"]["interpretation"])
        elif decision.get("showdown_value"):
            pieces.append(decision["showdown_value"]["interpretation"])
        elif decision.get("defense_price"):
            pieces.append(decision["defense_price"]["interpretation"])
        elif decision.get("size_choice"):
            size_choice = decision["size_choice"]
            pieces.append(
                f"同一 {size_choice['hand_class']} 手牌類別的可達花色組合都偏好"
                f" {size_choice['preferred_label']}；這是同類手牌的尺寸分配，"
                "不是由平均 range equity 推出"
            )
        elif (decision.get("range_equity") or {}).get("use") != "omit":
            pieces.append(decision["range_equity"]["interpretation"])
        if not pieces:
            pieces.append(
                f"{decision['street'].capitalize()} 時它是 {role['range_band']}的"
                f"{role['made_hand_label']}，{role.get('draw_summary', role['draw_label'])}"
            )
        category_story = decisions_api.category_sentence(decision)
        if category_story and not (
            decision.get("check_story") or decision.get("aggression_job")
        ):
            pieces.append(category_story)
        size = decision.get("size_structure")
        if size and decision.get("decision_type") == "value":
            labels = "、".join(
                item["label"] for item in size["large_size_main_categories"][:2]
            )
            if labels:
                pieces.append(
                    f"較大的 {size['larger_size']} range 更極化，主要包含 {labels}"
                )
            else:
                pieces.append(size["interpretation"])
        blocker = decision.get("blocker")
        if (
            blocker and blocker["direction"] != "neutral"
            and not (decision.get("check_story") or decision.get("aggression_job"))
        ):
            pieces.append(blocker["interpretation"])
        elif (
            not category_story
            and not any(decision.get(key) for key in (
                "check_story", "aggression_job", "draw_aggression",
                "equity_denial", "mix_strategy",
                "showdown_value", "defense_price", "size_choice",
            ))
        ):
            pieces.append(decision["range_plan"]["text"])
        reasons.append(
            f"*{decision['street'].capitalize()}*\n" + "。".join(pieces) + "。"
        )
    focus_details = {
        decision["coverage_label"]: reason.split("\n", 1)[-1]
        for decision, reason in zip(
            (row for row in focus if not row.get("preflop_range_only")), reasons
        )
    }
    off_tree = [row for row in coverage if row.get("off_tree")]
    single_preflop = len(coverage) == 1 and coverage[0]["street"] == "preflop"
    if primary.get("off_tree"):
        summary = (
            f"{primary['coverage_label']} 的實戰動作屬 off-tree，"
            "沒有 exact-combo solver 對照，無法判定對錯。"
        )
    elif single_preflop:
        summary = ""
    elif (
        (primary.get("ev_loss_pot") or 0.0) >= 0.003
        or (
            primary.get("actual_action")
            and primary["actual_action"].get("frequency", 0.0) < 0.01
        )
    ):
        summary = (
            f"整手最需要修正的是 {primary['coverage_label']}："
            f"{primary['coverage_verdict']}。"
        )
        if primary.get("ev_loss_bb") is not None:
            summary += f" EV 損失 {primary['ev_loss_bb']:.2f}bb。"
    else:
        focus_verdicts = "；".join(
            f"{row['coverage_label']} {row['coverage_verdict']}"
            for row in focus
        )
        summary = "在對應的 solver 節點，沒有實質 EV 損失。"
        if focus_verdicts:
            summary += f" {focus_verdicts}。"
        if off_tree:
            first = off_tree[0]
            summary += (
                f" {first['coverage_label']} 的實戰動作屬 off-tree，"
                "沒有 exact-combo solver 對照，無法判定對錯。"
            )
    ordered_reasons = []
    previous_street = None
    for decision in coverage:
        label = decision["coverage_label"]
        detail = focus_details.get(label)
        reason = decision["coverage_reason"]
        if (
            (decision.get("ev_loss_pot") or 0.0) >= 0.003
            and (decision.get("aggression_job") or {}).get("is_alternative")
        ):
            # An alternative raise's bluff targets do not explain why the
            # actual call lost EV; use the exact-combo action instead.
            reason = (decision.get("action_contract") or {}).get("summary") or reason
            detail = None
        heading = (
            f"*{decision['street'].capitalize()}*\n"
            if decision["street"] != previous_street and not single_preflop else ""
        )
        previous_street = decision["street"]
        actual_frequency = (decision.get("actual_action") or {}).get("frequency", 0)
        if single_preflop and actual_frequency >= 0.01:
            sentence = f"{label}：{reason}。"
        else:
            sentence = f"{heading}{label}：{decision['coverage_verdict']}；{reason}。"
        if detail:
            sentence += " " + detail
        fact = decision.get("preflop_range_fact") or {}
        if fact:
            sentence += (
                f" {decisions_api.prior_call_range_label(fact)}："
                + "；".join(fact.get("range_lines") or [])
                + f"。{fact.get('villain') or '對手'} Preflop all-in range："
                + "、".join(fact.get("villain_classes") or [])
                + "。"
            )
        ordered_reasons.append(sentence)
    caveat_text = "；".join(digest.get("caveats") or [])
    intro = [caveat_text + "。"] if caveat_text else []
    if summary:
        intro.append(summary)
    answer = "\n\n".join([*intro, "\n".join(ordered_reasons)])
    # A range-equity explanation may mention blockers without combo-level evidence.
    unsupported_blocker = (
        ("blocker" in answer.lower() or "阻斷" in answer)
        and not any(row.get("blocker") for row in focus)
    )
    if not unsupported_blocker and audit_draft(answer, digest).ok:
        return answer
    safe_reasons = [
        f"{row['coverage_label']}：{row['coverage_verdict']}；{row['coverage_reason']}。"
        for row in coverage
    ]
    for decision in coverage:
        fact = decision.get("preflop_range_fact") or {}
        if fact:
            safe_reasons.append(
                f"*Preflop*\n{decisions_api.range_only_reach_sentence(fact)}"
                f"可用的 range 事實是 {decisions_api.prior_call_range_label(fact)}："
                + "；".join(fact.get("range_lines") or [])
                + "。"
            )
    if not safe_reasons:
        safe_reasons = [
            "本手的精確 solver verdict 如上；這裡只保留已驗證的 action 與 EV 結論，"
            "不補未被骨架支持的 range 牌型。"
        ]
    safe_answer = "\n\n".join([*intro, *safe_reasons])
    if audit_draft(safe_answer, digest).ok:
        return safe_answer
    neutral = (
        decisions_api.range_only_reach_sentence(next(
            (row["preflop_range_fact"] for row in coverage
             if row.get("preflop_range_only")), {}
        ))
        if any(row.get("preflop_range_only") for row in coverage)
        else "目前只能確認此節點缺少 exact-combo solver 對照。"
    )
    if audit_draft(neutral, digest).ok:
        return neutral
    return "目前缺少可用的 exact-combo solver 對照。"
