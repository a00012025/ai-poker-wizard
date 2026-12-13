"""Resolve a question to its cached solver node and the action Hero faces."""
import re
from dataclasses import dataclass


@dataclass
class Ctx:
    question: str
    hand_context: dict
    decision_index: int | None = None
    requested_street: str | None = None

    @property
    def street(self):
        return self.requested_street or street_from_question(self.question, shorthand=True)

    def pairs(self, street=None):
        hc = self.hand_context
        return [
            (spot, sol)
            for spot, sol in zip(hc.get("hero_spots") or [], hc.get("solutions") or [])
            if not street or spot.get("street") == street
        ]


_STREETS = {
    "preflop": "preflop", "翻牌前": "preflop", "flop": "flop", "翻牌": "flop",
    "turn": "turn", "轉牌": "turn", "转牌": "turn", "river": "river", "河牌": "river",
}
_SHORT_STREETS = {**_STREETS, "翻": "flop", "轉": "turn", "河": "river"}


def mentioned_streets(text, *, shorthand=False):
    """Match longer names first so preflop and 翻牌前 never imply flop."""
    aliases = _SHORT_STREETS if shorthand else _STREETS
    return {aliases[name] for name in re.findall("|".join(aliases), (text or "").lower())}


def street_from_question(text, *, shorthand=False):
    streets = mentioned_streets(text, shorthand=shorthand)
    return next((s for s in ("river", "turn", "flop", "preflop") if s in streets), None)


_ACTION_WORDS = {
    "RAI": ("all-in", "all in", "全下", "推進"),
    "F": ("fold", "棄牌", "弃牌"),
    "C": ("call", "跟注"),
}


def hero_node(ctx: Ctx, street: str | None, prefer: str = "last"):
    """Count unsolved decisions too so an explicit node cannot change identity."""
    pairs = ctx.pairs(street)
    if street and ctx.decision_index:
        index = max(1, int(ctx.decision_index)) - 1
        return pairs[index] if index < len(pairs) and pairs[index][1] else (None, None)
    solved = [(sp, sol) for sp, sol in pairs if sol]
    if not solved:
        return None, None
    if street:
        question = (ctx.question or "").lower()
        for action, words in _ACTION_WORDS.items():
            if any(word in question for word in words):
                for pair in reversed(solved):
                    if str(pair[0].get("taken_code")).upper() == action:
                        return pair
    else:
        solved = [pair for pair in solved if pair[0].get("street") in ("flop", "turn", "river")] or solved[-1:]
    return solved[0 if prefer == "first" else -1]


def facing_node(ctx: Ctx, street: str | None):
    """The villain range must be conditioned on aggression even if the planner picked a prior check."""
    hero = ctx.hand_context.get("hero_position")
    wants_allin = any(word in (ctx.question or "").lower() for word in _ACTION_WORDS["RAI"])
    latest = None
    for spot, sol in reversed(ctx.pairs(street)):
        action = sol and villain_aggression_semantics(spot, hero)
        if action:
            if not wants_allin or action["allin"]:
                return spot, sol
            latest = latest or (spot, sol)
    return latest or (None, None)


def villain_aggression_semantics(spot: dict, hero: str = "") -> dict | None:
    """Deterministic actor/kind/size for the last aggression before Hero."""
    before = spot.get("street_actions_before_hero") or []
    if not before:
        return None
    last = before[-1] or {}
    action = str(last.get("action") or "").upper()
    actor = str(last.get("position") or "").upper()
    if (hero and actor == str(hero).upper()) or not action.startswith(("R", "B", "AI", "ALLIN")):
        return None
    prior_aggression = any(
        str((row or {}).get("action") or "").upper().startswith(
            ("R", "B", "AI", "ALLIN")
        )
        for row in before[:-1]
    )
    is_allin = bool(last.get("allin")) or action.startswith(("AI", "ALLIN"))
    size = last.get("size")
    if size is None and not is_allin:
        match = re.search(r"(\d+(?:\.\d+)?)", action)
        size = match.group(1) if match else None
    if size is not None:
        try:
            size = f"{float(size):g}"
        except (TypeError, ValueError):
            size = str(size)
    return {
        "actor": actor,
        "kind": "raise" if prior_aggression else "bet",
        "allin": is_allin,
        "size": size,
    }


def villain_aggression_marker(spot: dict, hero: str = "") -> str | None:
    """Machine-readable marker shared by current-hand context and audits."""
    semantics = villain_aggression_semantics(spot, hero)
    if not semantics:
        return None
    if semantics["allin"]:
        return f"{semantics['kind']}_allin"
    if semantics["size"] is None:
        return semantics["kind"]
    return f"{semantics['kind']}_to_{semantics['size']}bb"


def villain_aggression_label(spot: dict, question: str = "") -> str | None:
    """Human label for the last villain aggression before Hero acts."""
    semantics = villain_aggression_semantics(spot)
    if not semantics:
        return None
    verb = "加注" if semantics["kind"] == "raise" else "下注"
    if semantics["allin"]:
        return f"{verb} all-in"
    solver_size = semantics["size"]
    if solver_size is None:
        return verb
    question_verb = r"(?:加注|raise)" if semantics["kind"] == "raise" else r"(?:下注|bet)"
    question_match = re.search(
        question_verb + r"[^\d。；\n]{0,16}(\d+(?:\.\d+)?)\s*(?:bb)?",
        question or "",
        re.I,
    )
    if question_match:
        described_size = question_match.group(1)
        try:
            differs = abs(float(described_size) - float(solver_size)) > 0.05
        except (TypeError, ValueError):
            differs = described_size != str(solver_size)
        if differs:
            return (
                f"{verb}至實戰 {described_size}bb"
                f"（solver 近似節點 {solver_size}bb）"
            )
    return f"{verb}至 {solver_size}bb"
