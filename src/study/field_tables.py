"""Plan exact Single Size first-in decisions and matched eight-handed FT tables."""

from dataclasses import dataclass, replace
from math import isclose, isfinite

from src.hands.position_constants import POSITION_ORDER
from src.post_session.solution_search import _visible_modes, mode_stacks_bb
from src.solver.strategy import _player_info
from src.solver.tree_policy import SINGLE_SIZE_GAMETYPE
from src.study.depths import permits_open
from src.study.lines import hu_path
from src.study.nodes import extract
from src.study.showdown import hands

EQUAL = (1, 11, 13, 15, 16, 19, 22, 26, 28, 32, 38, 45, 55, 70, 130, 160, 200)
TREES = {
    SINGLE_SIZE_GAMETYPE: "ChipEV",
    "MTTGeneral_ICM8m1000PTFT": "ICM",
    "MTTGeneral_ICMPKO8m1000PTFT": "PKO",
}
BATCHES = {
    "primary": ("equal", "ft"),
    "all": ("equal", "ft", "extra"),
    "equal": ("equal",),
    "ft": ("ft",),
    "extra": ("extra",),
}
REASONS = {
    "EMPTY",
    "ZERO_RANGE",
    "SUBSTITUTE",
    "WARNING",
    "WRONG_TABLE",
    "LIMP",
    "ZERO_FREQUENCY",
    "BELOW_REACH",
}


@dataclass(frozen=True)
class Table:
    mode_id: int
    tree: str
    stacks: tuple
    depth: float
    raw_stacks: str
    group: str


def _visible(catalog):
    for family in catalog:
        tree = family["name"]
        if tree not in TREES or family.get("players") != 8:
            continue
        info = family["info"]
        if float(info.get("ante", 0.125)) != 0.125:
            continue
        if tree != SINGLE_SIZE_GAMETYPE and (
            info.get("tournament_players") != 1000
            or info.get("players_remaining") != 8
            or info.get("tournament_type")
            != ("pko" if TREES[tree] == "PKO" else "regular")
        ):
            continue
        for entry in _visible_modes(family):
            if not entry.get("stacks"):
                continue
            # At an eight-player final table the entire field is seated here.
            # A field distribution can be sorted separately from seat order.
            if tree != SINGLE_SIZE_GAMETYPE and sorted(
                map(float, entry["info"].get("all_stacks") or ())
            ) != sorted(map(float, entry["stacks"])):
                continue
            stacks = tuple(mode_stacks_bb(family, entry).values())
            depth = float(entry["depth"])
            if depth != stacks[0] + 0.125 or not all(
                isfinite(d) and d > 0 for d in stacks
            ):
                raise ValueError(f"Unexpected native stacks for {entry['id']}")
            equal = len(set(stacks)) == 1
            if equal and (tree != SINGLE_SIZE_GAMETYPE or stacks[0] not in EQUAL):
                continue
            yield Table(
                entry["id"],
                tree,
                stacks,
                depth,
                "-".join(map(str, entry["stacks"])),
                "equal" if equal else "ft",
            )


def configurations(catalog):
    """Keep one row per exact tree. A seat permutation is a new table."""
    slots = {}
    used_ids = set()
    for table in _visible(catalog):
        group = slots.setdefault(table.stacks, {})
        if table.tree in group or table.mode_id in used_ids:
            raise ValueError(f"Ambiguous catalog entry {table.mode_id}")
        group[table.tree] = table
        used_ids.add(table.mode_id)
    tables = []
    for group in slots.values():
        chip = group.get(SINGLE_SIZE_GAMETYPE)
        if not chip:
            continue
        if chip.group == "equal":
            tables.append(chip)
        elif group.keys() == TREES.keys():
            tables.extend(group[name] for name in TREES)
        else:
            tables.append(replace(chip, group="extra"))
    # Group rotations of a stack distribution, keeping all three controls adjacent.
    return sorted(
        tables,
        key=lambda t: (
            BATCHES["all"].index(t.group),
            sum(t.stacks),
            sorted(t.stacks),
            t.stacks,
        ),
    )


@dataclass(frozen=True)
class Decision:
    table: Table
    actor: str
    parent: str | None
    line: str
    id: str

    @property
    def path(self):
        return self.table.tree, self.table.stacks, self.line

    @property
    def params(self):
        return dict(
            gametype=self.table.tree,
            depth=self.table.depth,
            stacks=self.table.raw_stacks,
            preflop_actions=self.line,
        )


def _identity(task, node):
    table = task.table
    mode = TREES[table.tree]
    expected = {
        "gametype": table.tree,
        "stacks": list(table.stacks),
        "positions": POSITION_ORDER,
        "actor": task.actor,
        "depth": table.stacks[POSITION_ORDER.index(task.actor)],
        "mode": mode,
        "stage": "" if mode == "ChipEV" else "FT",
        "unit": "bb" if mode == "ChipEV" else "GTOW EV",
        "street": "preflop",
        "board": "",
        "line": [task.line, "", ""],
        "parent": task.parent,
    }
    if any(k not in node or node[k] != v for k, v in expected.items()):
        return False
    values = node.get("bounties") or []
    if mode != "PKO":
        return values == [None] * 8
    return len(values) == 8 and all(
        isinstance(v, (int, float)) and isfinite(v) and v > 0 for v in values
    )


def _invalid(task, node):
    if not _identity(task, node):
        return "WRONG_TABLE"
    actions = node["actions"]
    if task.actor not in ("SB", "BB") and not permits_open(actions):
        return "LIMP"
    if (
        len(actions) < 2
        or len({a["code"] for a in actions}) != len(actions)
        or not all(0 <= a["freq"] <= 1 for a in actions)
        or not isclose(sum(a["freq"] for a in actions), 1, abs_tol=0.0001)
    ):
        return "ZERO_FREQUENCY"
    if (
        not node["hands"]
        or len(node["grid"]) != 169
        or not node["grid"].strip("-")
        or len(node["mass"]) != 169
        or not any(node["mass"])
    ):
        return "BELOW_REACH"
    return None


def _unavailable(task, raw):
    if not raw:
        return "EMPTY"
    if raw.get("warning"):
        return "ZERO_RANGE" if raw["warning"] == "ZERO_RANGE" else "WARNING"
    game = raw.get("game") or {}
    if game.get("is_hand_spot_substitute") is not False:
        return "SUBSTITUTE"
    if (
        game.get("active_position") != task.actor
        or game.get("board") != ""
        or game.get("gametype", task.table.tree) != task.table.tree
        or len(game.get("players", ())) != 8
        or {p["position"] for p in game["players"]} != set(POSITION_ORDER)
    ):
        return "WRONG_TABLE"
    if not raw.get("action_solutions") or not _player_info(raw, task.actor).get(
        "range"
    ):
        return "EMPTY"
    return None


def _positive(node, code):
    return any(a["code"] == code and a["freq"] > 0 for a in node["actions"])


def _check_opening_details(key, node):
    # combo_mass already applies the same reach cutoff as examples. Older
    # reference tables and BB replies intentionally keep selected examples.
    reachable = {hand for hand, mass in zip(hands(), node["mass"], strict=True) if mass}
    if node["hands"].keys() != reachable or any(
        len(row.get(field, ())) != len(node["actions"])
        for row in node["hands"].values()
        for field in ("freq", "ev")
    ):
        raise ValueError(f"Incomplete opening detail at {key}")


class FieldQueue:
    """Index native routes rather than aliases. Validate checkpoints before fetching."""

    def __init__(self, tables, base, checkpoint=None, rejected=None):
        self.tables = tables
        self.output = dict(checkpoint or {})
        self.rejected = dict(rejected or {})
        self.nodes = {}
        self.routes = {}
        visible = {(t.tree, t.stacks) for t in tables}
        for source in (base, self.output):
            for key, node in source.items():
                table = node["gametype"], tuple(node["stacks"])
                if table in visible and not node["board"]:
                    self._add(key, node)
        seen = set()
        for task in self._tasks("all", True):
            key = self.routes.get(task.path)
            if task.id in self.rejected:
                status = self.rejected[task.id]
                if (
                    key
                    or status["reason"] not in REASONS
                    or status["params"] != task.params
                ):
                    raise ValueError(f"Invalid exclusion {task.id}")
                seen.add(task.id)
            if key:
                if key in self.output and key != task.id:
                    raise ValueError(f"Wrong checkpoint ID {key}")
                # Already published BB nodes can have an intermediate parent
                # (e.g. as20-SB-open). Do not rewrite those histories.
                if key not in self.output and task.actor == "BB":
                    task = replace(task, parent=self.nodes[key]["parent"])
                reason = self._problem(task, self.nodes[key])
                if reason:
                    raise ValueError(f"{key}: {reason}")
                if key in self.output and task.actor != "BB":
                    _check_opening_details(key, self.nodes[key])
                seen.add(key)
        unknown = (self.output.keys() | self.rejected.keys()) - seen
        if unknown:
            raise ValueError(f"Unreachable checkpoint {min(unknown)}")

    def _add(self, key, node):
        path = node["gametype"], tuple(node["stacks"]), node["line"][0]
        if key in self.nodes or path in self.routes:
            raise ValueError(f"Duplicate table decision {key}")
        self.routes[path] = key
        self.nodes[key] = node

    def _reachable(self, task):
        if not task.parent:
            return not task.line
        source = self.nodes.get(task.parent)
        if not source or (source["gametype"], tuple(source["stacks"])) != task.path[:2]:
            return False
        prior = source["line"][0]
        prefix = prior + "-" if prior else ""
        delta = task.line.removeprefix(prefix).split("-")
        return (
            task.line.startswith(prefix)
            and _positive(source, delta[0])
            and all(a == "F" for a in delta[1:])
        )

    def _problem(self, task, node):
        if not self._reachable(task):
            return "WRONG_TABLE"
        if task.parent:
            if node["bounties"] != self.nodes[task.parent]["bounties"]:
                return "WRONG_TABLE"
        return _invalid(task, node)

    def _tasks(self, batch, bb):
        replies = []
        for table in self.tables:
            if table.group not in BATCHES[batch]:
                continue
            parent = None
            stem = f"f{table.mode_id}"
            for i, seat in enumerate(POSITION_ORDER[:-1]):
                task = Decision(
                    table, seat, parent, "-".join(["F"] * i), f"{stem}-{seat}"
                )
                yield task
                if task.id in self.rejected:
                    break
                parent = self.routes.get(task.path, task.id)
                node = self.nodes.get(parent)
                if node is None:
                    continue  # Preview the remaining roots. BB needs a real parent.
                if bb:
                    for a in node["actions"]:
                        code = a["code"]
                        if a["freq"] > 0 and (
                            code.startswith("R") or (seat == "SB" and code == "C")
                        ):
                            path = hu_path(seat, "BB", [code])
                            reply = Decision(
                                table, "BB", parent, path, f"{stem}-BB-{seat}-{code}"
                            )
                            replies.append((a["freq"], reply))
                if not _positive(node, "F"):
                    break
        for _, task in sorted(replies, key=lambda r: -r[0]):
            # Never skip across an intermediate seat which is known not to fold.
            prefix = task.line
            while prefix.endswith("-F"):
                prefix = prefix[:-2]
                key = self.routes.get((task.table.tree, task.table.stacks, prefix))
                if key and not _positive(self.nodes[key], "F"):
                    break
            else:
                yield task

    def pending(self, batch="primary", *, bb=False):
        for task in self._tasks(batch, bb):
            if task.path not in self.routes and task.id not in self.rejected:
                yield task

    def resolve(self, task, raw):
        if (
            task.path in self.routes
            or task.id in self.rejected
            or task.id in self.nodes
            or not self._reachable(task)
        ):
            raise ValueError(f"Duplicate or unreachable request {task.id}")
        reason = _unavailable(task, raw)
        if not reason:
            node = extract(raw, task.params, task.parent, complete_first_in=True)
            reason = self._problem(task, node)
        if reason:
            self.rejected[task.id] = {"reason": reason, "params": task.params}
            return reason
        if task.actor != "BB":
            _check_opening_details(task.id, node)
        self._add(task.id, node)
        self.output[task.id] = node
        return node
