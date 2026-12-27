"""Conservative poker concepts for article retrieval, independent of game format."""

import re
from collections import Counter
from typing import TYPE_CHECKING

if TYPE_CHECKING:
    from src.strategy.sources import Article

# A phrase can identify a topic in both source labels and prose. Keep the two
# vocabularies aligned so e.g. a native "C-Bet" does not get a second label.
_PHRASES = {
    ("icm", "Independent Chip Model (ICM)"): r"icm|independent chip model",
    ("pko", "Progressive Knockout (PKO)"): r"pkos?|progressive (?:knock ?outs?|kos?)",
    ("mystery-bounty", "Mystery Bounty"): r"mystery bount(?:y|ies)",
    ("bubble", "Bubble"): r"bubbles?",
    ("risk-premium", "Risk Premium"): r"risk premiums?",
    ("final-table", "Final Table"): r"final tables?",
    ("short-stack", "Short Stack"): r"short stack(?:s|ed)?",
    ("big-stack", "Big Stack"): r"(?:big|large) stacks?|chip leaders?",
    ("deep-stack", "Deep Stack"): r"deep stack(?:s|ed)?",
    (
        "blind-vs-blind",
        "Blind vs Blind",
    ): r"bvb|blind battles?|(?:small blind|sb|blind) (?:vs\.?|versus) (?:big blind|bb|blind)",
    (
        "blind-defense",
        "Big Blind Defense",
    ): r"(?:big blind|bb)(?:['’]s)? defen[cs]e|defend(?:ing)? (?:the |your )?(?:big blind|bb)",
    ("heads-up", "Heads-Up"): r"heads ?up",
    ("sit-and-go", "Sit & Go"): r"sit (?:&|and|n) gos?|(?:hu)?sngs?",
    ("spin-and-go", "Spin & Go"): r"spin (?:(?:&|and|n) )?gos?",
    ("multiway", "Multiway"): r"multi ?way|(?:3|three|4|four) way",
    ("ip", "In Position"): r"ip|in position",
    ("oop", "Out of Position"): r"oop|out of position",
    ("rfi", "Raise First In (RFI)"): r"rfi|raise first in",
    ("srp", "Single-Raised Pot (SRP)"): r"srps?|single raised pots?",
    ("3bet-pot", "3-Bet Pot"): r"(?:3|three) ?bet pots?",
    ("4bet-pot", "4-Bet Pot"): r"(?:4|four) ?bet pots?",
    ("3bet", "3-Bet"): r"(?:3|three) ?bet(?:s|ting)?(?! pots?\b)",
    ("4bet", "4-Bet"): r"(?:4|four) ?bet(?:s|ting)?(?! pots?\b)",
    ("cold-call", "Cold Call"): r"cold call(?:s|ers?|ing)?",
    ("squeeze", "Squeeze"): r"squeez(?:e[sd]?|ing)",
    ("limped-pot", "Limped Pot"): r"limped pots?",
    ("c-bet", "Continuation Bet"): r"(?:c ?|continuation )bet(?:s|ting)?",
    ("probe-bet", "Probe Bet"): r"probe(?: bets?| betting|s)?|probing",
    ("donk-bet", "Donk Bet"): r"donk ?bet(?:s|ting)?",
    ("check-raise", "Check-Raise"): r"check ?rais(?:e[sd]?|ing)",
    ("bluff-catching", "Bluff Catching"): r"bluff ?catch(?:ing|ers?)?",
    ("overbet", "Overbet"): r"over ?bet(?:s|ting)?",
    ("bet-sizing", "Bet Sizing"): r"bet siz(?:es?|ing)",
    ("range-advantage", "Range Advantage"): r"range advantage",
    ("capped-range", "Capped Range"): r"capped ranges?",
    ("mixed-strategy", "Mixed Strategy"): r"mixed strateg(?:y|ies)",
    ("nut-advantage", "Nut Advantage"): r"nuts? advantage",
    ("blockers", "Blockers"): r"blockers?",
    ("equity-realization", "Equity Realization"): r"equity reali[sz]ation",
    ("pot-odds", "Pot Odds"): r"pot odds",
    ("implied-odds", "Implied Odds"): r"implied odds",
    ("mdf", "Minimum Defense Frequency (MDF)"): r"mdf|minimum defen[cs]e frequency",
    ("spr", "Stack-to-Pot Ratio (SPR)"): r"spr|stack to pot ratio",
    ("node-locking", "Node Locking"): r"node ?lock(?:ing|ed)?",
}
_PATTERNS = {name: re.compile(rf"\b(?:{phrase})\b", re.I) for (_, name), phrase in _PHRASES.items()}
_TAGS = {name: slug for slug, name in _PHRASES}


def mentioned_tags(text: str) -> list[str]:
    return [_TAGS[name] for name in _topics(text)]


def _topics(text: str) -> list[str]:
    text = re.sub(r"[-‐‑–—]+", " ", text)
    return [name for name, pattern in _PATTERNS.items() if pattern.search(text)]


def derived_tags(article: "Article") -> list[str]:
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
