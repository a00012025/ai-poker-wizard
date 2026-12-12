"""Check coaching claims against verified solver and observed hand facts."""
from __future__ import annotations

import re
from dataclasses import dataclass, field

from src.coach import decisions as decisions_api
from src.coach.ranges import as_float


def _combo_evidence(digest: dict) -> list[str]:
    """Only claims shown in the selected examples may supplement solver evidence."""
    texts = list(digest.get("caveats") or [])
    for row in _covered_decisions(digest):
        texts.extend((row.get("coverage_verdict"), row.get("coverage_reason")))
    for row in digest.get("decisions") or []:
        if row.get("preflop_range_only"):
            fact = row.get("preflop_range_fact") or {}
            texts.append(decisions_api.range_only_reach_sentence(fact))
            texts.extend(fact.get("range_lines") or [])
            texts.extend(fact.get("villain_classes") or [])
            continue
        texts.append(row.get("board"))
        profile = row.get("action_range_profile") or {}
        texts.extend(item["hand_class"] for item in (profile.get("representative_classes") or [])[:6])
        for key in (
            "facing_action_range", "allin_calling_math", "suit_split", "action_range_profile",
            "aggression_job", "check_story", "range_equity", "defense_price", "showdown_value",
            "draw_aggression", "equity_denial", "mix_strategy", "size_choice", "blocker",
        ):
            if story := row.get(key):
                texts.append(story.get("interpretation"))
    return [text for text in texts if text]


@dataclass
class AuditResult:
    ok: bool
    violations: list[str] = field(default_factory=list)


def _covered_decisions(digest: dict) -> list[dict]:
    """Every decision that must receive a verdict, including preflop."""
    return digest.get("all_decisions") or digest.get("decisions") or []


def _body_without_followups(text: str) -> str:
    kept = []
    followup_block = False
    for line in (text or "").splitlines():
        stripped = line.strip()
        if re.match(
            r"^(?:[*#_\s-]*follow[ -]?up|[*#_\s-]*你可以問|[*#_\s-]*提問建議)",
            stripped,
            re.I,
        ):
            followup_block = True
            continue
        if followup_block or re.match(r"^FOLLOWUP\s*[:：]", stripped, re.I):
            continue
        if (
            re.match(r"^(?:[•*+-]|\d+[.)、])\s*", stripped)
            and ("？" in stripped or "?" in stripped)
        ):
            continue
        kept.append(line)
    return "\n".join(kept)


_ACTION_TEXT_PATTERNS = {
    "allin": r"(?:all[- ]?in|全下|打光)",
    "call": r"(?:call|跟注)",
    "fold": r"(?:fold|棄牌)",
    "check": r"(?:check|過牌)",
    "raise": r"(?:raise|加注)",
    "bet": r"(?:bet|下注)",
    "continue": r"(?:continue|繼續|防守)",
}


def _action_family(code: str, facing_bet: bool) -> str:
    if code == "F":
        return "fold"
    if code == "C":
        return "call"
    if code == "X":
        return "check"
    if code == "RAI":
        return "allin"
    if code.startswith("R"):
        return "raise" if facing_bet else "bet"
    return "other"


def _audit_range_only_exact_response(body: str, digest: dict) -> list[str]:
    """A range-only facing node cannot grade the absent exact hand response."""
    violations = []
    range_only = [
        row for row in _covered_decisions(digest)
        if row.get("preflop_range_only")
    ]
    if not range_only:
        return violations
    earlier_ok = re.compile(r"原本|前面|先前|面對\s*UTG|UTG\s*open|open", re.I)
    response_claim = re.compile(
        r"(?:可以|應該|要|建議|solver\s*(?:指定|建議|認為)|GTO)"
        r"[^。；\n]{0,24}(?:call|fold|跟注|棄牌|繼續|防守|continue|defend)|"
        r"(?:call|fold|跟注|棄牌|繼續|防守|continue|defend)[^。；\n]{0,18}"
        r"(?:可以|應該|要|建議|正確|合理)",
        re.I,
    )
    unavailable = re.compile(
        r"(?:不能|無法|沒有|缺少)[^。；\n]{0,18}"
        r"(?:判定|策略|資料|對照|確認|reliable|exact)",
        re.I,
    )
    positive = re.compile(
        r"(?:可以|應該|要|建議)[^。；\n]{0,24}"
        r"(?:call|fold|跟注|棄牌|繼續|防守|continue|defend)",
        re.I,
    )
    ev_comparison = re.compile(
        r"EV[^。；\n]{0,12}(?:比|更|最高|較高|better|best|\d|正|負|很高|很低)|比較賺|更賺",
        re.I,
    )
    # Split a question-first verdict from the earlier-node explanation after
    # a colon, so "UTG open" cannot excuse a preceding facing-jam claim.
    for sentence in re.split(r"[。！？；：:\n]", body):
        if not sentence.strip():
            continue
        if earlier_ok.search(sentence) and not re.search(
            r"all[- ]?in|全下|shove|facing|4[- ]?bet", sentence, re.I,
        ):
            continue
        compares_ev = bool(ev_comparison.search(sentence))
        if unavailable.search(sentence) and not positive.search(sentence) and not compares_ev:
            continue
        for row in range_only:
            hand = re.escape(str(row.get("hero_hand") or ""))
            targets_hand = bool(
                (hand and re.search(hand, sentence, re.I))
                or re.search(r"Hero|你|這手|這裡|此時", sentence, re.I)
            )
            claim_sentence = sentence
            for actor in (
                "UTG+2", "UTG+1", "UTG", "LJ", "HJ", "CO", "BTN", "SB", "BB",
            ):
                if actor == (row.get("hero") or ""):
                    continue
                # "UTG 棄牌" is a reported action, not advice to Hero at the
                # unreachable facing-jam node.
                claim_sentence = re.sub(
                    rf"(?<![A-Za-z0-9+]){re.escape(actor)}\s*(?:棄牌|fold)(?![A-Za-z0-9])",
                    "", claim_sentence, flags=re.I,
                )
            if targets_hand and (response_claim.search(claim_sentence) or compares_ev):
                violations.append("range-only exact response claim")
    return violations


_STREET_ALIASES = {
    "preflop": "preflop", "翻牌前": "preflop",
    "flop": "flop", "翻牌": "flop",
    "turn": "turn", "轉牌": "turn",
    "river": "river", "河牌": "river",
}


def _mentioned_streets(body: str) -> set[str]:
    """Return explicit streets without reading 翻牌 inside 翻牌前."""
    mentions = set()
    for match in re.finditer(
        r"preflop|翻牌前|flop|翻牌|turn|轉牌|river|河牌",
        body or "",
        re.I,
    ):
        mentions.add(_STREET_ALIASES[match.group(0).lower()])
    return mentions


def _audit_off_tree_verdicts(body: str, digest: dict) -> list[str]:
    """An unreachable exact combo must stay ungraded in freeform prose."""
    violations = []
    street_terms = {
        "preflop": r"(?:preflop|翻牌前)",
        "flop": r"(?:flop|翻牌)",
        "turn": r"(?:turn|轉牌)",
        "river": r"(?:river|河牌)",
    }
    verdict_terms = re.compile(
        r"(?:正確|錯誤|失誤|漏洞|打對|打錯|可接受|合理|"
        r"EV\s*(?:loss|損失)|solver\s*(?:保留|支持)|mix\s*分支)",
        re.I,
    )
    ungraded_terms = re.compile(
        r"off[- ]?tree|0\s*%[^。；\n]{0,12}到達|"
        r"(?:沒有|無)[^。；\n]{0,12}solver[^。；\n]{0,12}對照|"
        r"(?:沒有|無)[^。；\n]{0,12}(?:策略|動作)[^。；\n]{0,12}對照|"
        r"無法[^。；\n]{0,12}判定|不能[^。；\n]{0,12}判定",
        re.I,
    )
    for decision in _covered_decisions(digest):
        if not decision.get("off_tree"):
            continue
        actual = decision.get("actual_action") or {}
        family = _action_family(
            actual.get("code") or "", decision["range_plan"]["facing_bet"],
        )
        action_pattern = _ACTION_TEXT_PATTERNS.get(family)
        same_street_count = sum(
            row.get("street") == decision.get("street")
            for row in _covered_decisions(digest)
        )
        for sentence in re.split(r"[。！？；\n]", body or ""):
            if not re.search(street_terms[decision["street"]], sentence, re.I):
                continue
            if (
                same_street_count > 1
                and action_pattern
                and not re.search(action_pattern, sentence, re.I)
            ):
                continue
            contradictory = bool(
                ungraded_terms.search(sentence)
                and re.search(
                    r"(?:正確|錯誤|失誤|可接受|合理|有實質\s*EV\s*損失)"
                    r"[^。；\n]{0,24}(?:但|可是|不過|然而)",
                    sentence, re.I,
                )
            )
            if verdict_terms.search(sentence) and (
                not ungraded_terms.search(sentence) or contradictory
            ):
                violations.append(f"off-tree decision graded {decision.get('street')}")
                break
    return violations


def _audit_action_verdicts(body: str, digest: dict) -> list[str]:
    """Prevent frequency preferences from being rewritten as EV mistakes."""
    violations = []
    negative = re.compile(
        r"(?:錯誤|失誤|漏洞|打錯|不正確|不應該|不該|偏離|"
        r"(?:有|造成|產生|損失)[^。；\n]{0,8}EV\s*(?:loss|損失))",
        re.I,
    )
    negation = re.compile(
        r"(?:不是|並非|不算|不等於|沒有|無)[^。；\n]{0,10}"
        r"(?:錯誤|失誤|漏洞|EV\s*(?:loss|損失))|"
        r"(?:沒有必要|不必|無須|不用)[^。；，,\n]{0,14}偏離|"
        r"(?:沒有|並未|未|無)\s*偏離",
        re.I,
    )
    positive = re.compile(
        r"(?:正確|沒(?:有)?實質\s*EV\s*損失|沒有\s*EV\s*損失|"
        r"不是[^。；\n]{0,6}(?:錯誤|失誤)|solver\s*(?:保留|支持)|mix\s*分支)",
        re.I,
    )

    def names_actual(sentence: str, decision: dict) -> bool:
        numbered = re.search(
            r"(?:Preflop|Flop|Turn|River)\s*([①②③④])",
            sentence, re.I,
        )
        if numbered and numbered.group(1) not in (decision.get("coverage_label") or ""):
            return False
        actual = decision.get("actual_action") or {}
        family = _action_family(
            actual.get("code") or "", decision["range_plan"]["facing_bet"],
        )
        pattern = _ACTION_TEXT_PATTERNS.get(family)
        generic_reference = bool(re.search(
            r"(?:這個|這次|實戰)(?:動作|選擇|打法)|Hero 的行動",
            sentence, re.I,
        ))
        if sum(
            row.get("street") == decision.get("street")
            for row in _covered_decisions(digest)
        ) > 1 and not numbered:
            generic_reference = False
        return bool(
            (pattern and re.search(pattern, sentence, re.I))
            or generic_reference
        )

    decisions = _covered_decisions(digest)
    sentences = set(re.split(r"[。！？；\n]", body))
    # A single decision also binds unlabelled sentences in the core verdict.
    core = set()
    if len(decisions) == 1:
        core.update(re.split(r"[。！？；\n]", body.partition("*為什麼*")[0]))
    for sentence in sentences | core:
        if not sentence.strip():
            continue
        streets = _mentioned_streets(sentence)
        if sentence in core:
            streets.add(decisions[0]["street"])
        for decision in decisions:
            street = decision.get("street")
            if decision.get("off_tree") or not street:
                continue
            if street not in streets:
                continue
            if not names_actual(sentence, decision):
                continue
            has_material_loss = (decision.get("ev_loss_pot") or 0.0) >= 0.003
            if not has_material_loss and negative.search(sentence) and not negation.search(sentence):
                violations.append(f"verdict mismatch {street}:in-mix-called-error")
            if has_material_loss and positive.search(sentence):
                violations.append(f"verdict mismatch {street}:loss-called-correct")
    return violations


def audit_draft(text: str, digest: dict, source_texts: list[str] | None = None) -> AuditResult:
    """Check verdicts against decisions and claims against all available evidence."""
    body = _body_without_followups(text)
    # These literals come from deterministic analysis, including derived stack
    # adjustments and missing-coverage notices. Audit the narrator's claims;
    # do not reject our own provenance as unsupported strategy or numbers.
    for caveat in digest.get("caveats") or []:
        body = body.replace(caveat, "")
    from src.coach import facts as coach_facts

    anchor = next(iter(digest.get("decisions") or _covered_decisions(digest)), {})
    facts = coach_facts.initial_verdict_facts(
        list(source_texts or []) + _combo_evidence(digest),
        {"hero_hand": anchor.get("hero_hand")},
    )
    verdict = coach_facts.verify_claims(body, facts, anchor.get("board") or "")
    violations = [f"unsupported combo {token}" for token in verdict.violations]
    if digest.get("approximate_stacks") and re.search(
        r"(?:沒?有|無|造成|產生|零)\s*(?:實質|明顯)?\s*EV\s*(?:loss|損失)"
        r"|EV\s*(?:loss|損失)\s*(?:為|是|約|[:=：])?\s*(?:零|[+-]?\d)",
        body, re.I,
    ):
        violations.append("EV verdict on approximate stacks")
    violations.extend(_audit_off_tree_verdicts(body, digest))
    violations.extend(_audit_action_verdicts(body, digest))
    violations.extend(_audit_range_only_exact_response(body, digest))

    numbers = re.compile(r"(?<![A-Za-z0-9])(\d+(?:\.\d+)?)\s*(%|％|bb)", re.I)
    allowed_percentages = list(digest.get("allowed_percentages") or [])
    allowed_bb = list(digest.get("allowed_bb") or [])
    for source in source_texts or []:
        for value, unit in numbers.findall(source):
            target = allowed_bb if unit.lower() == "bb" else allowed_percentages
            target.append(float(value))
    for raw_value, unit in numbers.findall(body):
        value = float(raw_value)
        candidates = allowed_bb if unit.lower() == "bb" else allowed_percentages
        tolerance = 0.02 if unit.lower() == "bb" else 1.0
        if not any(abs(value - allowed) <= tolerance for allowed in candidates):
            violations.append(f"unsupported numeric claim {raw_value}{unit}")
    return AuditResult(ok=not violations, violations=sorted(set(violations)))


def numeric_evidence(context: dict, decisions: list[dict], selected: list[dict]) -> dict:
    """Allow action sizes across the hand and explanation metrics only for selected nodes."""
    percentages = set()
    sizes = set()

    def percent(*fractions):
        percentages.update(round(100 * value, 1) for value in fractions if value is not None)

    for row in decisions:
        percent(row.get("preflop_range_call_comparison"), row.get("ev_loss_pot"))
        if row.get("preflop_range_only"):
            percent(0.0)
        if row.get("ev_loss_bb") is not None:
            sizes.add(round(row["ev_loss_bb"], 3))
        for key in ("actual_action", "preferred_action", "best_action_by_ev"):
            if action := row.get(key):
                percent(action["frequency"], action.get("actual_pot_ratio"))
                if action["pot_ratio"] >= 0:
                    percent(action["pot_ratio"])
        for action in row.get("available_actions") or []:
            if row["street"] == "preflop" and action["frequency"] >= 0.01:
                percent(action["frequency"])
            if action.get("frequency", 0) >= 0.005 and action.get("pot_ratio", -1) >= 0:
                percent(action["pot_ratio"])

    for row in selected:
        if row.get("preflop_range_only"):
            for line in row["preflop_range_fact"].get("range_lines") or []:
                percentages.update(map(float, re.findall(r"(\d+(?:\.\d+)?)\s*[%％]", line)))
            continue
        for evidence in row["range_evidence"]:
            percent(evidence["hero_share"], evidence["villain_share"])
        frequencies = row["range_plan"]["frequencies"]
        contract = row["action_contract"]
        percent(*frequencies.values(), *contract["frequencies"].values(), contract.get("continue_frequency"))
        percent(sum(freq for code, freq in frequencies.items() if code.startswith("R")))
        if row["range_plan"]["facing_bet"]:
            percent(1 - frequencies.get("F", 0))
        if price := row.get("defense_price"):
            percent(price["pot_odds"])
        if call := row.get("allin_calling_math"):
            percent(call["required_equity"], call["combo_equity"])
        if split := row.get("suit_split"):
            percent(split["with_suit_aggression"], split["without_suit_aggression"])
        if response := row.get("opponent_response_profile"):
            percent(*(response.get("overall") or {}).values())
        if structure := row.get("size_structure"):
            for key in ("larger_size", "smaller_size"):
                if match := re.search(r"\d+(?:\.\d+)?", structure[key]):
                    percentages.add(float(match.group()))

    def add_code(code):
        if match := re.fullmatch(r"(?:R|AI)(\d+(?:\.\d+)?)", code or ""):
            sizes.add(float(match.group(1)))

    # Live actions may differ from the nearest solver bucket.
    hand = context.get("hand") or {}
    observed = list(hand.get("preflop_events") or [])
    for street in hand.get("streets") or []:
        observed.extend(a for a in street.get("actions") or [] if isinstance(a, dict))
    for action in observed:
        if action.get("size") is not None:
            sizes.add(as_float(action["size"]))
        add_code(action.get("action"))
    for solution in context.get("solutions") or []:
        for action in (solution or {}).get("action_solutions") or []:
            add_code((action.get("action") or {}).get("code"))
    return {"allowed_percentages": sorted(percentages), "allowed_bb": sorted(sizes)}
