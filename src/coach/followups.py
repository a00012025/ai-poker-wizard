"""Choose coaching questions that can be answered with the available evidence."""
import re

from src.hands.card_display import cards_to_emoji
from src.coach.evidence import normalize_emoji_cards


_MARKER = re.compile(
    r"^\s*(?:[-*•]\s*)?(?:\d+[.)]\s*)?(?:\*\*)?"
    r"FOLLOW[\s_-]*UP(?:\*\*)?\s*[:：](?:\*\*)?\s*(.+?)\s*$", re.I,
)
_ACTIONS = re.compile(
    r"call|fold|check|bet|raise|all[- ]?in|跟注|棄牌|弃牌|過牌|过牌|下注|加注|全下"
)
_STREET = r"turn|river|轉牌|转牌|河牌"
_NEAR = r"[^，,。；;]{0,18}"
_CARD = rf"(?:{_STREET}){_NEAR}(?<![A-Za-z0-9])[2-9TJQKA][cdhs](?![A-Za-z0-9])"
_HERO = rf"(?:我|hero|i\b){_NEAR}(?:跟注|call|過牌|过牌|check)"
_BET = rf"\b(?:utg(?:\+?[12])?|lj|hj|co|btn|sb|bb)\b{_NEAR}(?:下注|加注|bet|raise|all[- ]?in|全下)"
_SIZE = (r"\d{1,3}\s*%|\d+(?:\.\d+)?\s*bb|all[- ]?in|全下|四分之一|三分之一|"
         r"半池|半個底池|半个底池|三分之二|四分之三|滿池|满池|全池|超池")


def _answerable(question: str) -> bool:
    q = question.lower()
    if re.search("什麼情況|什么情况|何時|何时", q):
        if "mix" in q or "混合" in q or len(set(_ACTIONS.findall(q))) >= 2:
            return False
    if not (re.search(r"如果|假設|假如|what\s*if|\bif\b", q) and re.search(_STREET, q)):
        return True
    # A hypothetical later node needs the exact card, hero response, bettor and sizing.
    return bool(re.search(_CARD, normalize_emoji_cards(question), re.I)
                and re.search(_HERO, q) and re.search(_BET, q) and re.search(_SIZE, q))


def extract_followups(text: str) -> tuple[str, list[str]]:
    """Remove every marker, including questions that cannot be offered."""
    clean, questions = [], []
    lines = text.split("\n")
    for line in lines:
        if match := _MARKER.match(line.strip()):
            question = match[1].strip()
            if question and _answerable(question):
                questions.append(question)
        else:
            clean.append(line)
    return ("\n".join(clean).rstrip() if len(clean) < len(lines) else text), questions


def suggested_questions(context: dict) -> list[str]:
    generated = context.get("followup_questions")
    if generated and isinstance(generated, list):
        return [q for q in generated if isinstance(q, str)][:3]

    hand = context["hand"]
    hero = hand["hero_position"]
    streets = hand.get("streets") or []
    opponent = next((action["position"] for street in reversed(streets)
                     for action in reversed(street.get("actions", []))
                     if action["position"] != hero), None)
    questions = []
    if opponent:
        street = ("flop", "turn", "river")[min(len(streets) - 1, 2)]
        questions.append(f"{opponent} 在 {street} 的範圍是什麼？")

    cards = cards_to_emoji(hand.get("hero_hand"))
    if hand.get("no_hero_hand"):
        questions.append(f"{hero} 這個 range 面對 3-bet 要怎麼防守？")
    elif len(streets) >= 2:
        questions.append(f"{cards} 在這裡應該用什麼 size？")
    elif context.get("is_icm"):
        questions.append("這個位置的 push 範圍有多寬？")
    else:
        questions.append(f"{cards} 的 EV 跟其他手牌比如何？")

    if context.get("is_icm"):
        questions.append("如果對手更短碼，策略會怎麼變？")
    elif len(streets) >= 2:
        questions.append("對手 raise 的話應該怎麼打？")
    else:
        questions.append("這手牌有哪些常見的錯誤打法？")
    return questions
