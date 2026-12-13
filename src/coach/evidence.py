"""Tool contracts, context limits and card presentation for coaching."""
from __future__ import annotations

import re
from dataclasses import dataclass
from typing import Any

from src.hands.card_display import cards_to_emoji
from src.coach.prompts import COACH_SYSTEM


MAX_EVIDENCE_CHARS = 28_000
MAX_EVIDENCE_LINES = 180
MCP_STRATEGY_TOOLS = {"query_spot_solution", "query_hand_decision"}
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


def bounded_context(text: str) -> str:
    """Limit input to the model without cutting a long range in mid-row."""
    cleaned = text.strip()
    if len(cleaned) > MAX_EVIDENCE_CHARS:
        cleaned = cleaned[:MAX_EVIDENCE_CHARS].rsplit("\n", 1)[0]
        cleaned += "\n[資料過長，已截斷；不得推測未顯示內容]"
    lines = cleaned.splitlines()
    if len(lines) > MAX_EVIDENCE_LINES:
        lines = lines[:MAX_EVIDENCE_LINES] + ["[行數達上限；不得推測未顯示內容]"]
    return "\n".join(lines)


FINAL_COACH_SYSTEM = COACH_SYSTEM + """
自行選用工具查證追問。策略要對準行動者和決策節點，分清整體範圍與實際手牌頻率。可用動作不代表策略。
每個 decision 的 followup_spot 是該次行動前的完整 solver 節點，可直接作為 query_spot_solution 的 spot。
保護機密資訊。
"""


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


def normalize_emoji_cards(text: str) -> str:
    """Turn Telegram card glyphs back into rank+suit codes for solver queries."""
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
