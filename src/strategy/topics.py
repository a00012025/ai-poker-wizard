"""Conservative poker concepts for article retrieval, independent of game format."""

import re
from collections import Counter

from src.strategy.sources import Article

# A phrase can identify a topic in both source labels and prose. Keep the two
# vocabularies aligned so e.g. a native "C-Bet" does not get a second label.
_PHRASES = {
    "Independent Chip Model (ICM)": r"icm|independent chip model",
    "Progressive Knockout (PKO)": r"pkos?|progressive knock ?outs?",
    "Mystery Bounty": r"mystery bount(?:y|ies)",
    "Bubble": r"bubbles?",
    "Risk Premium": r"risk premiums?",
    "Final Table": r"final tables?",
    "Short Stack": r"short stack(?:s|ed)?",
    "Big Stack": r"(?:big|large) stacks?|chip leaders?",
    "Deep Stack": r"deep stack(?:s|ed)?",
    "Blind vs Blind": r"bvb|blind battles?|(?:small blind|sb|blind) (?:vs\.?|versus) (?:big blind|bb|blind)",
    "Big Blind Defense": r"(?:big blind|bb)(?:['’]s)? defen[cs]e|defend(?:ing)? (?:the |your )?(?:big blind|bb)",
    "Heads-Up": r"heads ?up",
    "Multiway": r"multi ?way|(?:3|three|4|four) way",
    "In Position": r"ip|in position",
    "Out of Position": r"oop|out of position",
    "Raise First In (RFI)": r"rfi|raise first in",
    "Single-Raised Pot (SRP)": r"srps?|single raised pots?",
    "3-Bet Pot": r"(?:3|three) ?bet pots?",
    "4-Bet Pot": r"(?:4|four) ?bet pots?",
    "3-Bet": r"(?:3|three) ?bet(?:s|ting)?(?! pots?\b)",
    "4-Bet": r"(?:4|four) ?bet(?:s|ting)?(?! pots?\b)",
    "Cold Call": r"cold call(?:s|ers?|ing)?",
    "Squeeze": r"squeez(?:e[sd]?|ing)",
    "Limped Pot": r"limped pots?",
    "Continuation Bet": r"(?:c ?|continuation )bet(?:s|ting)?",
    "Probe Bet": r"probe(?: bets?| betting|s)?|probing",
    "Donk Bet": r"donk ?bet(?:s|ting)?",
    "Check-Raise": r"check ?rais(?:e[sd]?|ing)",
    "Bluff Catching": r"bluff ?catch(?:ing|ers?)?",
    "Overbet": r"over ?bet(?:s|ting)?",
    "Bet Sizing": r"bet siz(?:es?|ing)",
    "Range Advantage": r"range advantage",
    "Capped Range": r"capped ranges?",
    "Mixed Strategy": r"mixed strateg(?:y|ies)",
    "Nut Advantage": r"nuts? advantage",
    "Blockers": r"blockers?",
    "Equity Realization": r"equity reali[sz]ation",
    "Pot Odds": r"pot odds",
    "Implied Odds": r"implied odds",
    "Minimum Defense Frequency (MDF)": r"mdf|minimum defen[cs]e frequency",
    "Stack-to-Pot Ratio (SPR)": r"spr|stack to pot ratio",
    "Node Locking": r"node ?lock(?:ing|ed)?",
}
_PATTERNS = {name: re.compile(rf"\b(?:{phrase})\b", re.I) for name, phrase in _PHRASES.items()}


def _topics(text: str) -> list[str]:
    text = re.sub(r"[-‐‑–—]+", " ", text)
    return [name for name, pattern in _PATTERNS.items() if pattern.search(text)]


def derived_tags(article: Article) -> list[str]:
    """Prioritize the title, then concepts in at least three separate paragraphs."""
    native = {topic for tag in article.tags for topic in _topics(tag)}
    topics = [topic for topic in _topics(article.title) if topic not in native]
    # Video lessons often repeat the same hand citation under multiple clips.
    counts = Counter(
        topic
        for paragraph in article.body.splitlines()
        if paragraph and not re.match(r"^\(?Hand \d+, [“\"]", paragraph)
        for topic in _topics(paragraph)
    )
    for topic, count in counts.most_common():
        if count >= 3 and topic not in native and topic not in topics:
            topics.append(topic)
    return topics[:6]
