"""Represent one solved hand for follow-ups, narration and initial coaching."""

import json
import re
from enum import IntEnum

from src.coach.nodes import mentioned_streets
from src.strategy.video_query import normalize_question, separate_lesson

_ALL_STREETS = frozenset(("preflop", "flop", "turn", "river"))
_RANGE = re.compile(r"範圍(?!優勢)|\branges?\b(?! advantage)")
_HAND_CLASS = re.compile(r"\b(?!at (?:least|most)\b)[2-9tjqka]{2}[so]?\b(?!\s*%)")
_WHICH_HANDS = re.compile(
    r"(?:哪[些幾]|所有)(?:(?:種|類)?手?牌(?!面|局|譜)|個?組合|\s*combos?)|"
    r"(?:的牌|手牌|組合|\bcombos?)\s*有哪(?:些|幾)|\b(?:which|what|all) (?:hands|combos)\b"
)
_BY_CLASS = re.compile(
    r"逐(?:手)?牌|(?:每一?|各)(?:(?:種|類)(?:手)?牌|手牌?|個?組合)|"
    r"\b(?:each|every|per)[ -](?:hand|class|combo)|hand[ -]by[ -]hand\b"
)
_FREQUENCY = re.compile(r"頻率|比例|百分比|(?:過牌|下注|跟注|棄牌|加注|開池|全下)率|frequenc(?:y|ies)|\brate\b")
_THRESHOLD = re.compile(
    r"以上|以下|超過|至少|至多|不到|大於|小於|高於|低於|介於|[<>≥≤]|"
    r"\b(?:at least|at most|more than|less than|above|over|under|below|between)\b"
)
_COMBO_COUNT = re.compile(
    r"組合數|combos?\s*數|(?:多少|(?<!哪)幾)個?(?:組|\s*combos?)|"
    r"\b(?:combo counts?|(?:number of|how many) (?:weighted )?combos?)\b"
)
_NEGATED = re.compile(r"(?:不用|不要|不必|別|不需要|省略|\b(?:no|without|skip|omit)\b).{0,7}$")
_PERCENT = r"\d+(?:\.\d+)?\s*%"
_NON_FREQUENCY_PERCENT = re.compile(
    rf"(?:底池|pot|尺寸|bet size|剩(?:下|餘)?(?:選手|玩家|人數)?)\s*[的為是]?\s*{_PERCENT}|"
    rf"{_PERCENT}\s*(?:以[上下])?(?:的?\s*(?:底?池|(?:下注|加注)?尺寸|選手|玩家)|"
    r"(?:of\s+(?:the\s+)?)?(?:pot|field)|bet size)|"
    rf"(?:下注|加注到?)\s*{_PERCENT}(?!\s*(?:以上|以下|的?時間))"
)


class RangeDetail(IntEnum):
    TEXT = 1
    FREQUENCIES = 2
    WITH_COMBOS = 3


def _range_detail(clause: str, preceding: str) -> RangeDetail | None:
    def asks_for(pattern, text=clause):
        return (match := pattern.search(text)) and not _NEGATED.search(text[:match.start()])

    # A trailing metric can qualify the preceding hand list. Inherit only
    # its subject, never a previous percentage, street change or named combo.
    subject = clause
    if (preceding and (_FREQUENCY.match(clause) or _COMBO_COUNT.match(clause))
            and not _range_streets(clause) and not _HAND_CLASS.search(clause)):
        subject = preceding + ", " + clause
    which = asks_for(_WHICH_HANDS, subject)
    each = asks_for(_BY_CLASS, subject)
    if (each or which) and asks_for(_COMBO_COUNT):
        return RangeDetail.WITH_COMBOS
    frequency = _FREQUENCY.search(clause)
    if frequency and (each or (which and re.search(r"分別|各是|respectively", clause))):
        return RangeDetail.FREQUENCIES
    if not which and not _RANGE.search(subject):
        return None
    # A named hand alongside a range can be the sole target of the exact frequency.
    if not which and _HAND_CLASS.search(subject):
        return RangeDetail.TEXT
    if frequency and re.search(r"精確|精準|未四捨五入|exact|unrounded", clause):
        return RangeDetail.FREQUENCIES
    if (which or frequency or _THRESHOLD.search(clause)) and re.search(r"\d\s*%", _NON_FREQUENCY_PERCENT.sub("", clause)):
        return RangeDetail.FREQUENCIES
    return RangeDetail.TEXT


def _range_streets(text):
    # The node matcher allows shorthand substrings. Here "return" must not imply turn.
    english = _ALL_STREETS.intersection(re.findall(r"\b[a-z]+\b", text))
    return english | mentioned_streets(re.sub("[a-z]+", " ", text))


def requested_ranges(text: str) -> dict[str, RangeDetail]:
    """Choose the most detailed requested view once per street, ignoring unrelated narration."""
    text = normalize_question(text or "")
    if separate := separate_lesson(text):
        text = text.removesuffix(separate)
    text = re.sub(
        r"(?:不用|不要|不必|別|不需要|省略)[^，,。?!？！]{0,7}範圍|"
        r"\b(?:no|without|skip|omit)\s+(?:the |a |full |whole )*ranges?\b", "", text,
    )
    text = text.replace("翻前", "翻牌前").replace("河底", "河牌")
    text = re.sub(r"\bpost[ -]?flop\b|翻後", "翻牌、轉牌、河牌", text)
    # Commas in lists of streets do not start a new request.
    text = re.sub(r"\b(preflop|flop|turn|river),\s*(?=(?:and )?(?:flop|turn|river)\b)", r"\1 ", text)
    targets = {}
    previous = ""
    for clause in map(str.strip, re.split(r"[,。?!;；\n]", text)):
        preceding, previous = previous, clause
        detail = _range_detail(clause, preceding)
        if not detail:
            continue
        if re.search(r"各街|每一?街|所有街|逐街|整手|(?:every|all) streets?", clause):
            streets = _ALL_STREETS
        else:
            streets = _range_streets(clause) or _range_streets(preceding) or _range_streets(text) or _ALL_STREETS
        for street in streets:
            targets[street] = max(targets.get(street, detail), detail)
    return targets


def keep_range_view(data: dict, detail: RangeDetail | None):
    """Give the coach one view. The text range merges hands above 90% and rounds the rest."""
    rows = data.pop("action_ranges", None)
    if rows and detail and detail >= RangeDetail.FREQUENCIES:
        data.pop("range", None)
        counts = detail == RangeDetail.WITH_COMBOS
        data["action_ranges"] = {
            code: {
                row["hand"]: [row["frequency"], row.get("combos")] if counts else row["frequency"]
                for row in hands
            } for code, hands in rows.items()
        }
        value = "[頻率, 加權組合數]" if counts else "頻率"
        data["action_ranges_note"] = f"各動作按牌類列出{value}。頻率為 0–1，省略低於 0.1% 者，非單一花色。"


def _numbered_spots(context):
    """Unsolved decisions still count toward the MCP decision index."""
    counts = {}
    for spot in context.get("hero_spots") or []:
        street = spot.get("street")
        counts[street] = counts.get(street, 0) + 1
        yield street, counts[street], spot


def decision_evidence(context: dict, *, question: str = "") -> list[str]:
    """Preload every played decision with the MCP handler, without re-solving."""
    from src.solver.decision import DecisionReader

    service = DecisionReader()
    ranges = requested_ranges(question)
    parsed = context.get("hand") or {}
    hand = None if context.get("no_hero_hand") else (
        parsed.get("hero_hand") or context.get("hero_hand")
    )
    rows = []
    for street, index, spot in _numbered_spots(context):
        detail = ranges.get(street)
        precise = detail and detail >= RangeDetail.FREQUENCIES
        if context.get("no_hero_hand") and not precise:
            continue
        view = "numbers" if precise else "text" if detail or not hand else None
        node = service.cached_decision(context, parsed, street, index, hand, {}, ranges=view)
        data = {key: node[key] for key in (
            "status", "position", "followup_spot", "summary", "range", "action_ranges",
            "hand_strategy", "solver_context_warning", "multiway_note",
        ) if node.get(key) is not None}
        keep_range_view(data, detail)
        if context.get("no_hero_hand"):
            # The compact report already carries the overall action mix.
            data.pop("summary", None)
        else:
            if parsed.get("effective_bb"):
                data["stack"] = f"{parsed['effective_bb']}bb"
            data["taken"] = spot.get("taken_code") or spot.get("action_desc")
        rows.append(f"{street}#{index} {hand or ''} " + json.dumps(data, ensure_ascii=False, separators=(",", ":")))
    return rows


def compact_evidence(ctx: dict | None, hand_id: str) -> str:
    """Strict node identity without the old giant range/system prompt."""
    from src.coach.nodes import villain_aggression_marker
    from src.solver.decision import solver_spot_from_params

    if not ctx:
        return "目前沒有已分析手牌。"
    hand = ctx.get("hand") or {}
    hero = ctx.get("hero_position") or hand.get("hero_position") or "?"
    raw_combo = hand.get("hero_hand") or ""
    combo = (
        raw_combo
        if re.fullmatch(r"[2-9TJQKA][cdhs][2-9TJQKA][cdhs]", raw_combo, re.I)
        else (ctx.get("hero_hand") or raw_combo)
    )
    depth_raw = ctx.get("depth")
    if depth_raw is not None:
        try:
            depth = f"{float(depth_raw) - 0.125:g}bb"
        except (TypeError, ValueError):
            depth = str(depth_raw)
    else:
        depth = f"{hand.get('effective_bb', '?')}bb"
    rows = [
        f"hand_id={hand_id}",
        f"gametype={ctx.get('gametype') or hand.get('gametype') or 'MTTGeneral'}",
        f"depth={depth}",
        f"hero={hero}{(' ' + combo) if combo and not ctx.get('no_hero_hand') else ''}",
        f"preflop={ctx.get('preflop_actions') or hand.get('preflop_actions') or ''}",
    ]
    if ctx.get("single_stack_note"):
        rows.append(ctx["single_stack_note"])
    states = ctx.get("street_states") or {}
    final = ctx.get("final_actions") or {}
    for street in ("flop", "turn", "river"):
        state = states.get(street)
        if not state:
            continue
        rows.append(
            f"{street}: board={state.get('board', '')}; "
            f"actions={final.get(f'{street}_actions', '')}"
        )
    for (street, index, spot), solution in zip(_numbered_spots(ctx), ctx.get("solutions") or []):
        if not solution:
            continue
        params = spot.get("params") or {}
        followup_spot = solver_spot_from_params(params, hand)
        facing = villain_aggression_marker(spot, hero)
        facing_marker = f"; facing_villain_action={facing}" if facing else ""
        rows.append(
            f"decision {street}#{index}: "
            f"taken={spot.get('taken_code') or '?'}; "
            f"description={spot.get('action_desc') or ''}{facing_marker}; "
            f"followup_spot={json.dumps(followup_spot, separators=(',', ':'))}"
        )
    return "\n".join(rows)
