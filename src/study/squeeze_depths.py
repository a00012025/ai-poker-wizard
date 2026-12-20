"""First squeeze opportunities on the published equal-stack Multi Size trees."""

from dataclasses import replace
from itertools import combinations
from math import isfinite

from src.hands.position_constants import POSITION_ORDER
from src.solver.tree_policy import AVAILABLE_DEPTHS, select_mtt_analysis_gametype
from src.study.branches import BranchQueue, _branches
from src.study.bunching import _strategy
from src.study.cold_actions import _check_game, _check_node
from src.study.expand_tables import Table
from src.study.jam_pressure import enrich, task_for
from src.study.lines import hu_path, raise_code
from src.study.nodes import extract
from src.study.squeeze import squeeze_path

DEEP = (35, 40, 50, 60, 80, 100)
SHORT = tuple(d for d in AVAILABLE_DEPTHS if 8 <= d <= 25)


def _table(catalogue, depth):
    stacks = (depth,) * 8
    tree = select_mtt_analysis_gametype("MTTGeneral", depth, first_in_position="UTG")
    matches = [
        row
        for group in catalogue
        if group["gametype"] == tree
        and group["mode"] == "ChipEV"
        and group["size"] == "multi"
        for row in group["solutions"]
        if tuple(row["stacks"]) == stacks and row["shape"] == "SYMMETRIC"
    ]
    if len(matches) != 1:
        raise ValueError(f"Expected one native Multi Size table at {depth}bb")
    return Table(matches[0]["id"], "squeeze", tree, stacks, "ChipEV", "")


class SqueezeDepths:
    """Revisit old IDs and name new ones exactly as the continuation queue would."""

    def __init__(self, base, catalogue, depths):
        self.tables = {d: _table(catalogue, d) for d in depths}
        self.queue = BranchQueue(
            {
                key: node
                for key, node in base.items()
                if node["depth"] in self.tables
                and node["gametype"] == self.tables[node["depth"]].tree
            }
        )
        self.ids = {
            (node["gametype"], tuple(node["stacks"]), node["line"][0]): key
            for key, node in self.queue.nodes.items()
        }

    def _spots(self, table):
        if table.stacks[0] not in SHORT:
            yield from combinations(POSITION_ORDER, 3)
            return
        # Short stacks include opens without any flat. Replay only published
        # first squeezes, never assume that all 56 triples are reachable.
        for (tree, stacks, line), key in self.ids.items():
            if (tree, stacks) != (table.tree, table.stacks):
                continue
            codes = line.split("-")
            played = [c for c in codes if c != "F"]
            if (
                len(codes) < 8
                and len(played) == 2
                and played[1] == "C"
                and played[0].startswith("R")
                and played[0] != "RAI"
            ):
                opener = POSITION_ORDER[codes.index(played[0])]
                caller = POSITION_ORDER[codes.index("C")]
                yield opener, caller, self.queue.nodes[key]["actor"]

    def tasks(self):
        # Each published duel is the caller's first decision. Non-blind
        # limps are excluded by BranchQueue checking the actual open menu.
        for depth, table in self.tables.items():
            for opener, caller, actor in self._spots(table):
                root = f"c{depth}-{opener}"
                key = f"d{depth}-{opener}-{caller}-2"
                opening = self.queue.nodes.get(root)
                parent = self.queue.nodes.get(key)
                price = opening and raise_code(opening["actions"])
                if (
                    not price
                    or opening["actor"] != opener
                    or opening["line"][0].strip("F-")
                    or tuple(opening["stacks"]) != table.stacks
                    or not parent
                    or parent["parent"] != root
                    or parent["actor"] != caller
                    or tuple(parent["stacks"]) != table.stacks
                    or parent["line"][0] != hu_path(opener, caller, [price])
                    or not self.queue._reachable(task_for(key, parent))
                ):
                    raise ValueError(f"Missing or mismatched opening for {key}")
                line = squeeze_path(parent["line"][0], caller, actor)
                task = next((t for t in _branches(key, parent) if t.line == line), None)
                if not task or task.actor != actor or not self.queue._reachable(task):
                    raise ValueError(f"Unreachable squeeze after {key} for {actor}")
                if task.path in self.ids:
                    task = replace(task, id=self.ids[task.path])
                    _check_node(
                        table, task, self.queue.nodes[task.id], parent, full=False
                    )
                elif depth in SHORT or task.id in self.queue.nodes:
                    raise ValueError(f"Conflicting squeeze ID {task.id}")
                yield task

    def replay(self, task, raw):
        table = self.tables[task.stacks[0]]
        if not self.queue._reachable(task):
            raise ValueError(f"Impossible intervening fold at {task.id}")
        try:
            _check_game(table, task, raw)
            seats = [p["player"]["position"] for p in raw["players_info"]]
            if task.actor not in seats or len(set(seats)) != len(seats):
                raise ValueError(f"Missing or ambiguous player range at {task.id}")
            for row in raw["action_solutions"]:
                action = row["action"]
                if (
                    action["position"] != task.actor
                    or not isinstance(action["allin"], bool)
                    or (action["code"] == "C" and action["allin"])
                    or not 0 <= row["total_frequency"] <= 1
                    or not all(0 <= f <= 1 for f in row["strategy"])
                    or not all(map(isfinite, row["evs"]))
                ):
                    raise ValueError(f"Invalid action at {task.id}")
            old = self.queue.nodes.get(task.id) or extract(
                raw, task.params, task.parent
            )
            full = enrich(task.id, old, raw)
            _check_node(table, task, full, self.queue.nodes[task.parent], full=False)
            # Unlike the Single Size checks, this validates all 169 unacted
            # classes while allowing the Multi Size source's rounded weights.
            _strategy(full, max(full["actions"], key=lambda a: a["freq"])["code"])
        except (KeyError, IndexError, TypeError, OverflowError) as exc:
            raise ValueError(f"Malformed squeeze at {task.id}") from exc
        if task.id not in self.queue.nodes:
            self.queue._add(task.id, full)
            self.ids[task.path] = task.id
        return full
