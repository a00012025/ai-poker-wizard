"""Provider-neutral evidence contracts for coaching turns.

The session layer owns API clients and tool execution.  This module owns the
stable boundary between them: tool schemas, numbered evidence cards, the
structured narrator response, and deterministic checks that keep unsupported
solver claims out of user-visible prose.
"""
from __future__ import annotations

import json
import re
from dataclasses import dataclass, field
from typing import Any, Iterable

from src.hands.card_display import cards_to_emoji
from src.coach.prompts import COACH_SYSTEM
from src.coach.claims import Verdict, initial_verdict_facts, verify_claims


MAX_EVIDENCE_CHARS = 28_000
MAX_EVIDENCE_LINES = 180
MCP_STRATEGY_TOOLS = {"query_spot_solution", "query_hand_decision"}
STRATEGY_TOOLS = MCP_STRATEGY_TOOLS | {"query_coach_facts", "query_gto"}
_HAND_CLASS_TOKEN_RE = re.compile(
    r"(?<![A-Za-z0-9])([2-9TJQKA]{2}[so]?)(?![A-Za-z0-9])(?!\s*%)", re.I
)


def suppress_exhaustive_hand_lists(text: str, max_examples: int = 3) -> str:
    """Keep representative hands while removing unreadable solver dumps."""
    rows = []
    seen_examples = set()
    for line in (text or "").splitlines():
        hands = []
        for match in _HAND_CLASS_TOKEN_RE.finditer(line):
            raw = match.group(1)
            hand = raw[:2].upper() + raw[2:].lower()
            if hand not in hands:
                hands.append(hand)
        if not hands:
            rows.append(line)
            continue
        if len(hands) == 1 and re.search(r"【|\bhero\b|這手|我的", line, re.I):
            rows.append(line)
            continue
        new_hands = [hand for hand in hands if hand not in seen_examples]
        examples_left = max(0, max_examples - len(seen_examples))
        if len(new_hands) <= examples_left:
            rows.append(line)
            seen_examples.update(new_hands)
            continue
        parts = re.split(r"[:：]", line, maxsplit=1)
        prefix = parts[0].rstrip() if len(parts) > 1 else "代表牌"
        examples = new_hands[:examples_left]
        rows.append(
            f"{prefix}："
            + (f"代表如 {'、'.join(examples)}；" if examples else "")
            + "其餘逐手牌清單省略，改由教練重點解讀。"
        )
        seen_examples.update(examples)
    return "\n".join(rows)


@dataclass(frozen=True)
class ToolSpec:
    name: str
    description: str
    parameters: dict[str, Any]
    requires_db: bool = False

    def as_openai_tool(self) -> dict[str, Any]:
        return {
            "type": "function",
            "name": self.name,
            "description": self.description,
            "parameters": self.parameters,
            # The legacy schemas intentionally have optional fields.  Strict
            # mode would require every property to appear in ``required``.
            "strict": False,
        }


COACH_FACTS_TOOL = ToolSpec(
    name="query_coach_facts",
    description=(
        "從目前已分析手牌的精確 solver node 提取可驗證的教練事實。"
        "適合回答為什麼採取某動作、對手自己的下注/加注範圍、對手面對 Hero 下注的反應、"
        "牌力、尺寸、牌面變化與假設線。why_action/sizing 也會附上有 gate 的 range equity、"
        "強牌類別、equity denial、size construction、value/trash removal 與花色敏感度；"
        "不存在的指標會省略。這個工具回傳的事實比一般牌理推測優先。"
    ),
    parameters={
        "type": "object",
        "properties": {
            "intent": {
                "type": "string",
                "enum": [
                    "why_action", "fold_equity", "villain_range", "hand_strength",
                    "range_shift", "sizing", "hypothetical", "node_url",
                ],
                "description": (
                    "villain_range=對手自己下注/加注後的範圍；"
                    "fold_equity=對手面對 Hero 下注時的 call/fold 反應。"
                ),
            },
            "street": {
                "type": "string",
                "enum": ["preflop", "flop", "turn", "river"],
                "description": "問題指定的街；未指定可省略。",
            },
            "decision_index": {
                "type": "integer",
                "minimum": 1,
                "description": "同一街 Hero 第幾次決策（1-based）；從當前牌局的 decisions 選。",
            },
        },
        "required": ["intent"],
        "additionalProperties": False,
    },
)


@dataclass
class EvidenceItem:
    id: str
    source: str
    args: dict[str, Any]
    status: str
    facts: list[str] = field(default_factory=list)
    provenance: str = ""

    @property
    def fact_ids(self) -> list[str]:
        return [f"{self.id}.{idx}" for idx in range(1, len(self.facts) + 1)]


@dataclass
class EvidenceBundle:
    items: list[EvidenceItem] = field(default_factory=list)

    def add_text(self, source: str, args: dict[str, Any], text: str, *,
                 status: str = "ok", provenance: str = "") -> EvidenceItem:
        cleaned = (text or "").strip()
        if len(cleaned) > MAX_EVIDENCE_CHARS:
            cleaned = cleaned[:MAX_EVIDENCE_CHARS].rsplit("\n", 1)[0]
            cleaned += "\n[資料過長，已在完整行邊界截斷；不得推測未顯示內容]"
        lines = [line.strip() for line in cleaned.splitlines() if line.strip()]
        if len(lines) > MAX_EVIDENCE_LINES:
            lines = lines[:MAX_EVIDENCE_LINES]
            lines.append("[行數達上限；不得推測未顯示內容]")
        item = EvidenceItem(
            id=f"E{len(self.items) + 1}", source=source, args=dict(args),
            status=status, facts=lines or ["沒有可用資料"], provenance=provenance,
        )
        self.items.append(item)
        return item

    @property
    def fact_ids(self) -> set[str]:
        return {fact_id for item in self.items for fact_id in item.fact_ids}

    @property
    def text(self) -> str:
        rows = []
        for item in self.items:
            args = json.dumps(item.args, ensure_ascii=False, sort_keys=True)
            rows.append(
                f"[{item.id}] source={item.source}; status={item.status}; "
                f"provenance={item.provenance or 'runtime'}; args={args}"
            )
            rows.extend(
                f"[{item.id}.{idx}] {line}"
                for idx, line in enumerate(item.facts, start=1)
            )
        return "\n".join(rows) if rows else "[E0] 沒有外部策略證據。"


COACH_ANSWER_SCHEMA = {
    "type": "object",
    "properties": {
        "answer": {"type": "string"},
        "fact_refs": {
            "type": "array",
            "items": {"type": "string", "pattern": r"^E\d+\.\d+$"},
        },
    },
    "required": ["answer", "fact_refs"],
    "additionalProperties": False,
}


FINAL_COACH_SYSTEM = COACH_SYSTEM + """
自行選用工具查證追問。策略要對準行動者和決策節點，分清整體範圍與實際手牌頻率。可用動作不代表策略。
answer 寫給玩家，證據編號 E#.# 只放 fact_refs。保護機密資訊。
"""


_NUMBER_RE = re.compile(r"(?<![\w.])(\d+(?:\.\d+)?)\s*(bb|%\s*pot|%)(?!\w)", re.I)
_ACTION_NUMBER_RE = re.compile(
    r"(?:下注|加注(?:至|到)?|\bbet|\braise(?:\s+to)?)\s*(\d+(?:\.\d+)?)"
    r"|(\d+(?:\.\d+)?)\s*(?:bb\s*)?(?:的)?(?:下注|加注)",
    re.I,
)
_EMOJI_CARD_RE = re.compile(r"([2-9TJQKA])([☘♣🔷♦♥♠])(?:️)?", re.I)
_EMOJI_SUIT_CODES = {"☘": "c", "♣": "c", "🔷": "d", "♦": "d", "♥": "h", "♠": "s"}
_ASCII_CARD_RUN_RE = re.compile(
    r"(?<![A-Za-z0-9])((?:[2-9TJQKA][cdhs]){1,5})(?![A-Za-z0-9])",
    re.I,
)
_MALFORMED_EMOJI_CLASS_RE = re.compile(
    r"(?<![A-Za-z0-9])"
    r"(?P<rank1>[2-9TJQKA])(?:[cdhs]|[☘♣🔷♦♥♠](?:️)?)"
    r"(?P<rank2>[2-9TJQKA])(?:[cdhs]|[☘♣🔷♦♥♠](?:️)?)"
    r"(?P<kind>[so])(?![A-Za-z0-9])",
    re.I,
)


def _evidence_numbers(text: str) -> list[float]:
    values = [float(m.group(1)) for m in _NUMBER_RE.finditer(text)]
    values.extend(
        float(match.group(1))
        for match in re.finditer(
            r"(?:\bR|\bRAISE\s*|\bBET\s*|下注|加注至|betsize=)(\d+(?:\.\d+)?)",
            text or "",
            re.I,
        )
    )
    return values


def normalize_emoji_cards(text: str) -> str:
    """Turn Telegram card glyphs back into rank+suit codes for verification."""
    return _EMOJI_CARD_RE.sub(
        lambda match: match.group(1).upper() + _EMOJI_SUIT_CODES[match.group(2)],
        text or "",
    )


def display_exact_cards(text: str) -> str:
    """Render exact cards and collapse impossible emoji-decorated classes."""
    repaired = _MALFORMED_EMOJI_CLASS_RE.sub(
        lambda match: (
            match.group("rank1").upper()
            + match.group("rank2").upper()
            + match.group("kind").lower()
        ),
        text or "",
    )
    return _ASCII_CARD_RUN_RE.sub(
        lambda match: cards_to_emoji(match.group(1)),
        repaired,
    )


def audit_evidence_answer(answer: str, bundle: EvidenceBundle, fact_refs: Iterable[str],
                          *, require_refs: bool) -> Verdict:
    """Reject unsupported concrete claims while leaving explanatory prose free."""
    refs = list(fact_refs or [])
    violations: list[str] = []
    unknown = sorted(set(refs) - bundle.fact_ids)
    if unknown:
        violations.append("unknown fact refs: " + ", ".join(unknown))
    if require_refs and bundle.items and not refs:
        violations.append("missing fact refs")

    normalized_evidence = normalize_emoji_cards(bundle.text)
    normalized_answer = normalize_emoji_cards(answer)
    answer_lower = normalized_answer.lower()
    strategy_evidence = "\n".join(
        "\n".join(item.facts)
        for item in bundle.items
        if item.source in STRATEGY_TOOLS
        and item.status == "ok"
    )
    normalized_strategy_evidence = normalize_emoji_cards(strategy_evidence)

    # A general explanation may illustrate a concept with other hand classes.
    if require_refs or strategy_evidence:
        facts = initial_verdict_facts([normalized_evidence], {})
        verdict = verify_claims(normalized_answer, facts, "")
        if not verdict.ok:
            violations.append("unsupported combos: " + ", ".join(verdict.violations))

    evidence_cards = set(re.findall(
        r"[2-9TJQKA][cdhs](?![A-Za-z])", normalized_evidence,
    ))
    answer_cards = set(re.findall(
        r"[2-9TJQKA][cdhs](?![A-Za-z])", normalized_answer,
    ))
    unsupported_cards = sorted(answer_cards - evidence_cards)
    if unsupported_cards:
        violations.append("unsupported cards: " + ", ".join(unsupported_cards))

    allowed_numbers = _evidence_numbers(bundle.text)
    for match in _NUMBER_RE.finditer(answer or ""):
        value = float(match.group(1))
        unit = match.group(2).lower().replace(" ", "")
        tolerance = 1.0 if "%" in unit else 0.06
        if not allowed_numbers or all(
            abs(value - allowed) > tolerance for allowed in allowed_numbers
        ):
            violations.append(f"unsupported number: {match.group(0)}")
    for match in _ACTION_NUMBER_RE.finditer(answer or ""):
        value = float(match.group(1) or match.group(2))
        if not allowed_numbers or all(abs(value - allowed) > 0.06 for allowed in allowed_numbers):
            violations.append(f"unsupported action number: {value:g}")

    # Advanced equity buckets are explicitly only a top-range proxy. They
    # never license a literal nuts/nut-advantage claim. Nut-flush-draw wording
    # is a separate deterministic hand-evaluation category and stays allowed.
    literal_nut_body = re.sub(
        r"(?:堅果\s*(?:同花聽牌|花聽牌)|nut[- ]?flush\s*draw)",
        "",
        answer_lower,
        flags=re.I,
    )
    if re.search(r"\bnuts?\b|\bnut advantage\b|堅果牌|堅果優勢", literal_nut_body, re.I):
        violations.append("unsupported literal nuts claim")

    # Solver frequency is not an action-EV comparison.  A pure action is safe
    # to call the recommendation, but not "highest EV" unless the evidence
    # explicitly contains a comparative EV/regret statement.
    ev_comparison_claim = re.search(
        r"(?:\bEV\b[^。；\n]{0,24}(?:最高|更高|較高|最好|優於)|"
        r"(?:最高|更高|較高|最好)[^。；\n]{0,16}\bEV\b)",
        normalized_answer,
        re.I,
    )
    supports_ev_comparison = re.search(
        r"(?:\bEV\b[^。；\n]{0,24}(?:最高|更高|較高|差距|loss|regret|優於)|"
        r"(?:最高|更高|較高|差距|loss|regret)[^。；\n]{0,16}\bEV\b)",
        normalized_evidence,
        re.I,
    )
    if ev_comparison_claim and not supports_ev_comparison:
        violations.append("unsupported EV ranking from action frequency")
    # A missing exact combo can supply range facts but no verdict on Hero's play.
    if re.search(r"Exact combo[^。\n]*(?:沒有可用|不可用)", normalized_strategy_evidence, re.I):
        if re.search(r"(?:這手|Hero|實戰)[^。\n]{0,24}(?:打對|打錯|正確|錯誤)", normalized_answer, re.I):
            violations.append("unavailable exact combo")
    return Verdict(ok=not violations, violations=violations)


def render_safe_fallback(bundle: EvidenceBundle) -> str:
    """Honest deterministic fallback when a narrator cannot pass verification."""
    if not bundle.items:
        return "目前沒有足夠的 solver 證據回答這個問題；我不會用一般牌理猜測 range 或頻率。"
    useful = []
    tool_items = [
        item for item in bundle.items
        if item.source != "current_hand" and item.status == "ok"
    ]
    exact_boundary = []
    exact_context = []
    for item in tool_items:
        for line in item.facts:
            stripped = line.strip(" •")
            if re.search(
                r"Exact combo[^\n]{0,100}(?:沒有可用|不可用)|"
                r"(?:此線極少出現|頻率近 0)",
                stripped,
                re.I,
            ):
                exact_boundary.append(stripped)
            elif item.source == "evaluate_hand" or re.search(
                r"數據參考性低|僅供參考", stripped, re.I,
            ):
                exact_context.append(stripped)
    if exact_boundary:
        # Node-level Fold/Call summaries and class averages are intentionally
        # omitted here: after an exact-combo audit failure they are precisely
        # the facts most likely to be misread as the requested suit's verdict.
        rows = []
        seen = set()
        for line in exact_boundary + exact_context:
            key = re.sub(r"\s+", " ", line).lower()
            if key in seen:
                continue
            seen.add(key)
            rows.append(line)
        return "*核心資料*\n" + "\n".join(f"• {line}" for line in rows[:5])

    full_range_items = [
        item for item in tool_items
        if item.source == "query_gto" and item.args.get("include_range")
    ]
    if full_range_items:
        rows = []
        for item in full_range_items:
            rows.extend(item.facts)
        return (
            "*教練摘要*\n"
            "先看牌力層級與動作傾向，不背完整牌表。這份 action table 能確認怎麼 mix；"
            "若沒有額外因果資料，我不會硬編 blocker 或 EV 理由。\n"
            + suppress_exhaustive_hand_lists("\n".join(rows))
        )

    interpretation = next(
        (
            line.strip(" •")
            for item in tool_items
            for line in item.facts
            if line.strip().startswith("教練解讀")
        ),
        None,
    )
    if interpretation:
        action_lines = [
            line.strip(" •")
            for item in tool_items
            for line in item.facts
            if "solver 動作" in line
        ][:3]
        explanation = interpretation.split("：", 1)[-1]
        return (
            "*核心判斷*\n"
            + "\n".join(f"• {line}" for line in action_lines)
            + "\n\n*為什麼*\n"
            + explanation
        )

    candidates = []
    for item in tool_items:
        for line in item.facts:
            stripped = line.strip(" •")
            if item.provenance == "mcp" and stripped.startswith("{"):
                continue
            if not stripped or re.search(r"(?:決策數據|下注尺寸選擇)：$", stripped):
                continue
            priority = 2
            if re.search(
                r"solver 動作|教練解讀|exact-combo|Hero range 角色|因果優先序|"
                r"Range equity gate|Range 強端|可辨認強牌|Pot-odds gate|"
                r"Size construction|GTOW removal",
                stripped,
                re.I,
            ):
                priority = 0
            elif re.search(r"equity|percentile|跟注|棄牌|加注|下注", stripped, re.I):
                priority = 1
            candidates.append((priority, len(candidates), stripped))
    seen = set()
    for _, _, line in sorted(candidates):
        key = re.sub(r"\s+", " ", line).lower()
        if key in seen:
            continue
        seen.add(key)
        useful.append(line)
        if len(useful) >= 6:
            break
    if not useful:
        return "目前沒有足夠的已驗證資料回答這個問題；我不會用一般牌理猜測 range 或頻率。"
    return "*核心資料*\n" + "\n".join(f"• {line}" for line in useful[:6])


def parse_structured_answer(text: str) -> dict[str, Any]:
    try:
        value = json.loads(text or "")
    except (TypeError, json.JSONDecodeError):
        return {}
    return value if isinstance(value, dict) else {}
