"""Verify exact preflop replays before extending selected public hand examples."""

from math import isfinite

from src.hands.position_constants import POSITION_ORDER
from src.hands.preflop import replay_actors
from src.solver.strategy import _player_info
from src.study.branches import MULTI, BranchQueue
from src.study.cold_actions import ColdQueue, _check_details, _check_game, _check_node
from src.study.expand_tables import Table, merge_details, prior_numbers, published_task
from src.study.final_tables import _conditional
from src.study.jam_pressure import enrich
from src.study.showdown import hands


def missing_hands(key, node):
    """An empty cell is below the reach threshold, not a missing example."""
    grid, mass = node["grid"], node["mass"]
    if (
        len(mass) != 169
        or len(grid) != 169
        or any(
            type(w) is not int or w < 0 or (w == 0) != (code == "-")
            for code, w in zip(grid, mass, strict=True)
        )
    ):
        raise ValueError(f"Inconsistent grid at {key}")
    reachable = {h for h, w in zip(hands(), mass, strict=True) if w}
    if not reachable or not node["hands"].keys() <= reachable:
        raise ValueError(f"Invalid published reach at {key}")
    return len(reachable) - len(node["hands"])


def _tables(catalogue, active):
    tables = {}
    for g in catalogue:
        tree = g["gametype"]
        for row in g["solutions"]:
            signature = (tree, tuple(row["stacks"]))
            if signature not in active:
                continue
            size = "multi" if tree in MULTI else "single"
            if (
                g["size"] != size
                or signature in tables
                or (size == "single" and row.get("limps"))
            ):
                raise ValueError(f"Wrong or duplicate catalogue solution {row['id']}")
            # Catalogue display phases such as BUBBLELATE are shared across
            # fields. Public decisions store the native tree suffix instead.
            stage = tree.partition("PT")[2]
            tables[signature] = Table(
                row["id"], "published", *signature, g["mode"], stage
            )
    if tables.keys() != active:
        raise ValueError("Unmatched published table")
    return tables


def _multi(task, table, old, raw):
    _check_game(table, task, raw)
    seats = [p["player"]["position"] for p in raw["players_info"]]
    if (
        len(set(seats)) != len(seats)
        or set(seats) - set(POSITION_ORDER)
        or task.actor not in seats
    ):
        raise ValueError(f"Ambiguous seat at {task.id}")
    # Multi reports rounded class weights (e.g. 1.005) and conditional
    # strategies, even after SB completes. Never apply a Single Size BB
    # convention or normalize those weights to fit the previous action.
    prior = replay_actors(task.line.split("-") if task.line else [], POSITION_ORDER)
    minimum = 0 if task.actor in prior else 0.99
    if not all(minimum <= x <= 1.01 for x in _player_info(raw, task.actor)["range"]):
        raise ValueError(f"Invalid Multi reach at {task.id}")
    for row in raw["action_solutions"]:
        action = row["action"]
        if (
            action["position"] != task.actor
            or not isinstance(action["allin"], bool)
            or not 0 <= row["total_frequency"] <= 1
            or not all(0 <= f <= 1 for f in row["strategy"])
            or not all(map(isfinite, row["evs"]))
        ):
            raise ValueError(f"Invalid Multi action at {task.id}")
    return enrich(task.id, old, raw)


class PublishedDetails:
    """Use the original table, recorded price, active seat and complete parent path."""

    def __init__(self, base, catalogue):
        self.routes = BranchQueue(base)
        self.nodes = self.routes.nodes
        self.gaps = {key: missing_hands(key, node) for key, node in self.nodes.items()}
        active = {
            (node["gametype"], tuple(node["stacks"]))
            for key, node in self.nodes.items()
            if self.gaps[key]
        }
        self.tables = _tables(catalogue, active)
        self.single = ColdQueue(
            [t for t in self.tables.values() if t.tree not in MULTI], self.nodes
        )

    def pending(self, keys, *, prioritize=()):
        """Visit requested paths in order, then keep the usual shortest-line order."""
        selected = dict.fromkeys(keys)
        ranks = {}
        for rank, target in enumerate(prioritize):
            if target not in self.nodes or target not in selected:
                raise ValueError(f"Unknown or unselected preflop decision {target}")
            key = target
            # A completed child can still have a partial parent. A shared
            # ancestor belongs to the first path that needs it.
            while key is not None and key not in ranks:
                if key not in self.nodes or (self.gaps[key] and key not in selected):
                    raise ValueError(
                        f"Missing or unselected ancestor {key} of {target}"
                    )
                ranks[key] = rank
                key = self.nodes[key]["parent"]

        def order(key):
            # Replaying a parent first can rule out an inconsistent child range.
            return ranks.get(key, float("inf")), len(self.nodes[key]["line"][0])

        partial = (k for k in selected if self.gaps.get(k))
        for key in sorted(partial, key=order):
            node = self.nodes[key]
            table = self.tables[node["gametype"], tuple(node["stacks"])]
            parent = self.nodes.get(node["parent"])
            task = published_task(table, key, node, parent)
            if not self.routes._reachable(task):
                raise ValueError(f"Impossible intervening fold at {key}")
            _check_node(table, task, node, parent, full=False, require_min_open=False)
            yield task

    def replay(self, task, raw):
        key = task.id
        old = self.nodes[key]
        table = self.tables[task.path[:2]]
        if not raw or raw.get("warning"):
            raise ValueError(f"No exact solution at {key}")
        try:
            if task.tree in MULTI:
                full = _multi(task, table, old, raw)
            else:
                rows = [r["strategy"] for r in raw["action_solutions"]]
                conditional = _conditional(task, rows)
                node, _ = self.single._read(table, task, raw, conditional=conditional)
                full = merge_details(key, old, prior_numbers(old, node))
                _check_details(task, full, conditional=conditional)
                self.single.nodes[key] = full
        except (KeyError, IndexError, TypeError, StopIteration, OverflowError) as exc:
            raise ValueError(f"Malformed preflop decision {key}") from exc
        self.nodes[key] = full
        return full
