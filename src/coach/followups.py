"""Extract model-supplied follow-up questions for Telegram buttons."""
import re


_MARKER = re.compile(
    r"^\s*(?:[-*•]\s*)?(?:\d+[.)]\s*)?(?:\*\*)?"
    r"FOLLOW[\s_-]*UP(?:\*\*)?\s*[:：](?:\*\*)?\s*(.+?)\s*$", re.I,
)


def extract_followups(text: str) -> tuple[str, list[str]]:
    """Separate button labels from the visible answer."""
    clean, questions = [], []
    lines = text.split("\n")
    for line in lines:
        if match := _MARKER.match(line.strip()):
            question = match[1].strip()
            if question:
                questions.append(question)
        else:
            clean.append(line)
    return ("\n".join(clean).rstrip() if len(clean) < len(lines) else text), questions


def suggested_questions(context: dict) -> list[str]:
    generated = context.get("followup_questions")
    if generated and isinstance(generated, list):
        return [q for q in generated if isinstance(q, str)][:3]
    return []
