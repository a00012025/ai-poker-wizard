"""Score reviewed lesson fields and tags in one pass over the inverted index."""
import math
from collections import defaultdict
from dataclasses import dataclass

# Encoding order is part of the compiled search snapshot. Each word occurs
# only in its strongest field: title/search terms, context, then explanation.
_WEIGHTS = (1, .5, .2)
_TEXT_WEIGHTS = (1, .9, .8)
FIELD_COUNT = len(_WEIGHTS)


@dataclass(slots=True)
class Match:
    score: float = 0
    lexical: float = 0
    labels: int = 0
    overlap: int = 0
    title: float = 0
    scope: float = 0
    evidence: float = 0

    def supports_recovery(self) -> bool:
        # Neither a cluster of structural labels nor words in an application
        # alone establish that this lesson addresses the learner's decision.
        return self.overlap >= 7 and self.title >= 8 and self.scope >= 24 and self.evidence >= 35


def score_postings(postings, eligible: bytes, words, topics, structure) -> dict[int, Match]:
    """Keep the precise tag ranking and a second score emphasizing the lesson text."""
    matches = defaultdict(Match)
    for term in sorted(words | {"#" + tag for tag in topics}):
        rows = postings.get(term)
        if not rows:
            continue
        weight = math.log((len(eligible) + 1) / (len(rows) + 1)) + 1
        if term.startswith("#"):
            structural = term[1:] in structure
            score = min(weight, 5) * (1.1 if structural else 2)
            evidence = weight * (1 if structural else 1.3)
            for encoded in rows:
                i = encoded // FIELD_COUNT
                if not eligible[i]:
                    continue
                match = matches[i]
                match.score += score
                match.evidence += evidence
            continue
        for encoded in rows:
            i, field = divmod(encoded, FIELD_COUNT)
            if not eligible[i]:
                continue
            match = matches[i]
            if field == 0:
                match.title += weight
                match.labels += 1
            if field <= 1:
                match.scope += weight
            match.overlap += 1
            match.lexical += weight * _WEIGHTS[field]
            match.score += weight * _WEIGHTS[field]
            match.evidence += weight * _TEXT_WEIGHTS[field]
    return matches
