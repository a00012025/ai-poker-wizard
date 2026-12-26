"""Reachable eight-handed preflop continuations of published study decisions."""

from dataclasses import dataclass
from heapq import heappop, heappush
from itertools import count
from math import isclose

from src.hands.position_constants import POSITION_ORDER
from src.solver.tree_policy import select_mtt_analysis_gametype
from src.study.blinds import continuations
from src.study.continuations import candidates
from src.study.depths import permits_open
from src.study.nodes import extract

TOPICS = ("bvb", "bb", "threebet", "fourbet", "deep", "squeeze", "cold")
MULTI = ("MTTGeneral", "MTTMRonlyGeneral")
EMPTY = {"ZERO_RANGE", "BELOW_REACH"}
SB_FIRST = "F-F-F-F-F-F"


@dataclass(frozen=True)
class PreflopState:
    actors: list[str]
    committed: dict[str, float]
    folded: set[str]
    next_seat: str | None


def preflop_state(line, stacks):
    """A numeric raise or a capped call can put a player all in on a mixed table."""
    depth = dict(zip(POSITION_ORDER, stacks, strict=True))
    put = dict.fromkeys(POSITION_ORDER, 0)
    put.update(SB=0.5, BB=1)
    pending = list(POSITION_ORDER)
    actors, folded = [], set()
    for code in line.split("-") if line else ():
        if not pending:
            raise ValueError(f"No live seat at {line}")
        seat = pending.pop(0)
        actors.append(seat)
        if code == "F":
            folded.add(seat)
            continue
        if code == "C":
            put[seat] = min(max(put.values()), depth[seat])
        elif code.startswith("R"):
            value = depth[seat] if code == "RAI" else float(code[1:])
            if not max(put.values()) < value <= depth[seat]:
                raise ValueError(f"Illegal commitment at {line}")
            put[seat] = value
        elif code != "X" or put[seat] != max(put.values()):
            raise ValueError(f"Illegal action at {line}")
        if put[seat] < depth[seat]:
            pending.append(seat)
    return PreflopState(actors, put, folded, pending[0] if pending else None)


def _actor(line, stacks):
    seat = preflop_state(line, stacks).next_seat
    if seat is None:
        raise ValueError(f"No live seat at {line}")
    return seat


@dataclass(frozen=True)
class Branch:
    topic: str
    parent: str
    tree: str
    stacks: tuple
    line: str
    actor: str
    id: str
    priority: tuple

    @property
    def path(self):
        return self.tree, self.stacks, self.line

    @property
    def params(self):
        query = dict(
            gametype=self.tree,
            depth=self.stacks[0] + 0.125,
            preflop_actions=self.line,
        )
        if self.tree not in MULTI:
            query["stacks"] = "-".join(str(d + 0.125) for d in self.stacks)
        return query


def _routes(node):
    """Choose decision points. Calls closing the betting never start another turn."""
    line = node["line"][0]
    parts = line.split("-") if line else []
    played = [a for a in parts if a != "F"]
    if node["gametype"] not in MULTI:
        # The nonstandard tables already have selected BB responses. Preserve
        # every alternate sizing, even a raise 0.1bb short of the effective jam.
        if not played:
            for a in node["actions"]:
                if not a["freq"]:
                    continue
                if len(parts) == 5 and a["code"] == "F":
                    yield "bb", SB_FIRST, 1
                elif a["code"].startswith("R") or (
                    a["code"] == "C" and len(parts) == 6
                ):
                    target = "-".join([*parts, a["code"], *(["F"] * (6 - len(parts)))])
                    yield "bb", target, 1 if a["freq"] >= 0.001 else 8
        return
    if line == SB_FIRST or line.startswith(SB_FIRST + "-"):
        standard = set(continuations(node))
        for a in node["actions"]:
            code = a["code"]
            if a["freq"] > 0 and (
                code.startswith("R") or (line == SB_FIRST and code == "C")
            ):
                # First complete the roots, then the usual blind syllabus, then
                # the remaining rare actions. No artificial cap at 25bb.
                yield "bvb", line + "-" + code, (
                    0 if line == SB_FIRST else 2 if code in standard else 3
                )
        return
    if not played or played[0] == "RAI":
        return
    shape = "".join(a[0] for a in played)
    if shape == "RCR" and len(parts) == 8:
        # After a squeeze the cold caller can still act if the opener folds.
        if any(a["code"] == "F" and a["freq"] > 0 for a in node["actions"]):
            yield "squeeze", line + "-F", 6
    for target in candidates(node):
        path = target.split("-")
        choice = path[len(parts)]
        if shape == "R":
            if choice == "C":
                yield "squeeze", target, 6
            elif len(path) == 8:
                yield "threebet", target, 4
            else:
                yield "cold", target, 7
        elif shape == "RR" and len(parts) == 8 and choice.startswith("R"):
            yield "fourbet", target, 5
        elif (
            len(played) >= 3
            and shape == "R" * len(played)
            and parts.count("F") == 6
            and choice.startswith("R")
        ):
            yield "deep", target, 5
        elif shape == "RC" and choice.startswith("R") and len(path) == 8:
            yield "squeeze", target, 6
        elif shape == "RCR" and len(parts) == 8:
            yield "squeeze", target, 6


def _branches(parent, node):
    start = node["line"][0]
    freq = {a["code"]: a["freq"] for a in node["actions"]}
    for topic, line, rank in _routes(node):
        suffix = line[len(start) :].lstrip("-")
        code = suffix.split("-", 1)[0]
        key = "br-" + parent.removeprefix("br-") + "-" + suffix
        yield Branch(
            topic,
            parent,
            node["gametype"],
            tuple(node["stacks"]),
            line,
            _actor(line, node["stacks"]),
            key,
            (rank, -freq[code], len(line.split("-"))),
        )


def _validate(task, node, parent):
    expected = {
        "actor": task.actor,
        "parent": task.parent,
        "line": [task.line, "", ""],
        "street": "preflop",
        "board": "",
        "positions": POSITION_ORDER,
        "depth": task.stacks[POSITION_ORDER.index(task.actor)],
        **{k: parent[k] for k in ("gametype", "stacks", "mode", "stage", "bounties")},
    }
    for field, value in expected.items():
        if node.get(field) != value:
            raise ValueError(f"{task.id}: unexpected {field}")
    actions = node["actions"]
    if (
        len(actions) < 2
        or len({a["code"] for a in actions}) != len(actions)
        or not all(0 <= a["freq"] <= 1 for a in actions)
        or not isclose(sum(a["freq"] for a in actions), 1, abs_tol=0.0001)
        or len(node["grid"]) != 169
        or len(node["mass"]) != 169
    ):
        raise ValueError(f"{task.id}: malformed decision")


class BranchQueue:
    """Index by solver path, not display IDs. Add children only after validation."""

    def __init__(self, base, checkpoint=None, rejected=None):
        self.nodes = {}
        self.index = {}
        self.rejected = dict(rejected or {})
        if not set(self.rejected.values()) <= EMPTY:
            raise ValueError("Invalid preflop exclusion")
        for key, node in base.items():
            if node["street"] == "preflop":
                line = node["line"][0]
                if (
                    not line.strip("F-")
                    and node["actor"] != "SB"
                    and not permits_open(node["actions"])
                ):
                    raise ValueError(f"Unexpected non-blind limp at {key}")
                self._add(key, node)
        for key, node in (checkpoint or {}).items():
            self._add(key, node)
        for key, node in (checkpoint or {}).items():
            parent = node["parent"]
            source = self.nodes.get(parent)
            task = (
                next((r for r in _branches(parent, source) if r.id == key), None)
                if source
                else None
            )
            if not task or not node["hands"] or not self._reachable(task):
                raise ValueError(f"Unreachable checkpoint {key}")
            _validate(task, node, source)

    def _add(self, key, node):
        path = node["gametype"], tuple(node["stacks"]), node["line"][0]
        tree, stacks, line = path
        if node["actor"] != _actor(line, stacks):
            raise ValueError(f"Unexpected preflop actor at {key}")
        if tree in MULTI and (
            len(set(stacks)) != 1
            or tree
            != select_mtt_analysis_gametype(
                tree,
                stacks[0],
                preflop_actions=line,
                first_in_position=node["actor"] if not line.strip("F-") else None,
            )
        ):
            raise ValueError(f"Unexpected sizing tree at {key}")
        if key in self.nodes or path in self.index:
            raise ValueError(f"Duplicate preflop decision {key}")
        self.nodes[key] = node
        self.index[path] = node

    def _reachable(self, task):
        # Missing intermediate folds can be checked by requesting the exact
        # full line. Never step through a known zero-frequency fold.
        prefix = task.line
        while prefix.endswith("-F"):
            prefix = prefix[:-2]
            node = self.index.get((task.tree, task.stacks, prefix))
            if node and not any(
                a["code"] == "F" and a["freq"] > 0 for a in node["actions"]
            ):
                return False
        return True

    def pending(self, topics=TOPICS):
        order = count()
        pending = []
        scheduled = set()

        def enqueue(key, node):
            for task in _branches(key, node):
                if (
                    task.topic in topics
                    and task.path not in self.index
                    and task.path not in scheduled
                    and task.path not in self.rejected
                ):
                    scheduled.add(task.path)
                    heappush(pending, (task.priority, next(order), task))

        for key, node in self.nodes.items():
            enqueue(key, node)
        while pending:
            _, _, task = heappop(pending)
            if task.path not in self.index and self._reachable(task):
                yield task
                if task.id in self.nodes:
                    enqueue(task.id, self.nodes[task.id])

    def resolve(self, task, raw):
        if raw is None:
            raise RuntimeError(f"{task.id}: no provider response, retry pending")
        substitute = raw.get("game", {}).get("is_hand_spot_substitute")
        if raw.get("warning") == "ZERO_RANGE" and not substitute:
            self.rejected[task.path] = "ZERO_RANGE"
            return "ZERO_RANGE"
        if substitute is not False:
            raise ValueError(f"{task.id}: expected an exact solver decision")
        node = extract(raw, task.params, task.parent)
        _validate(task, node, self.nodes[task.parent])
        if not node["hands"]:
            self.rejected[task.path] = "BELOW_REACH"
            return "BELOW_REACH"
        self._add(task.id, node)
        return node
