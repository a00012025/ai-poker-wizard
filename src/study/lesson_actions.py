"""Replay an author's exact extra decision, including intervening folds."""

from math import fsum, isclose

from src.solver.strategy import HAND_TO_169, _CLASS_INDICES, _player_info
from src.study.branches import MULTI, BranchQueue
from src.study.cold_actions import ColdQueue, _check_details, _check_node
from src.study.expand_tables import published_task
from src.study.final_tables import _conditional
from src.study.nodes import extract
from src.study.published_details import _multi, _tables, missing_hands


def include_rare_responses(nodes, excerpts):
    """Restore subthreshold hands for matching paths without replacing published rows."""
    joined = nodes.copy()
    for key in nodes.keys() & excerpts.keys():
        node, excerpt = nodes[key], excerpts[key]
        for field in ("parent", "actor", "depth", "line", "pot", "url", "actions", "unit"):
            if excerpt[field] != node[field]:
                raise ValueError(f"{key}: mismatched {field} in low-weight response")
        joined[key] = {**node, "hands": excerpt["hands"] | node["hands"]}
    return joined


class LessonActions:
    """Each new route follows one published action. Missing stages are never inferred."""

    def __init__(self, nodes, catalogue):
        self.routes = BranchQueue(nodes)
        self.catalogue = catalogue
        self.tables = {}

    def quote(self, key, parent, edge, *, excerpt=False):
        source = self.routes.nodes[parent]
        signature = source["gametype"], tuple(source["stacks"])
        if signature not in self.tables:
            self.tables.update(_tables(self.catalogue, {signature}))
        if not edge or not key:
            raise ValueError("Expected a lesson ID and a priced edge")
        line = "-".join(filter(None, (source["line"][0], edge)))
        task = published_task(
            self.tables[signature], key, {"line": [line], "parent": parent}, source
        )
        prior = self.routes.nodes.get(key)
        at_path = self.routes.index.get(task.path)
        if prior is not None or at_path is not None:
            if not (excerpt and prior is at_path and prior["parent"] == parent):
                raise ValueError(f"Duplicate lesson decision {key}")
        if not self.routes._reachable(task):
            raise ValueError(f"Impossible fold before {key}")
        return task

    def _read(self, task, raw):
        table = self.tables[task.path[:2]]
        parent = self.routes.nodes[task.parent]
        if not raw or raw.get("warning"):
            raise ValueError(f"No exact solution at {task.id}")
        if task.tree in MULTI:
            # An excerpt may explain a published grid. Replay against that
            # exact export, including its visible classes and their EVs.
            node = self.routes.nodes.get(task.id) or extract(raw, task.params, task.parent)
            full = _multi(task, table, node, raw)
        else:
            rows = [r["strategy"] for r in raw["action_solutions"]]
            conditional = _conditional(task, rows)
            single = ColdQueue([table], self.routes.nodes)
            full, _ = single._read(table, task, raw, conditional=conditional)
            _check_details(task, full, conditional=conditional)
        _check_node(table, task, full, parent, full=False, require_min_open=False)
        return full

    def accept(self, task, raw):
        full = self._read(task, raw)
        if missing_hands(task.id, full):
            raise ValueError(f"Incomplete hand table for {task.id}")
        self.routes._add(task.id, full)
        return full

    def rare_response(self, task, raw):
        """Keep a fold/call excerpt where the grid omits some or all of the range."""
        node = self._read(task, raw)
        if (
            task.tree not in MULTI
            or (any(node["mass"]) and task.id not in self.routes.nodes)
            or [a["code"] for a in node["actions"]] != ["F", "C"]
        ):
            raise ValueError(f"Expected a subthreshold Multi response at {task.id}")
        actor = _player_info(raw, task.actor)
        actions = raw["action_solutions"]
        hands = {}
        for name, i in HAND_TO_169.items():
            weight = actor["range"][i]
            if not weight:
                continue
            frequencies = [a["strategy"][i] for a in actions]
            if not isclose(fsum(frequencies), 1, abs_tol=1e-6):
                raise ValueError(f"Missing hand strategy at {task.id}")
            hands[name] = {
                "reach": round(weight * len(_CLASS_INDICES[name]), 10),
                "freq": frequencies,
                "ev": [a["evs"][i] for a in actions],
            }
        if not hands.keys() - node["hands"].keys():
            raise ValueError(f"No subthreshold hands at {task.id}")
        total = fsum(h["reach"] for h in hands.values())
        if not total or not isclose(total, actor["total_combos"], abs_tol=1e-9):
            raise ValueError(f"Incorrect combo count at {task.id}")
        for i, a in enumerate(actions):
            share = fsum(h["reach"] * h["freq"][i] for h in hands.values()) / total
            if not isclose(share, a["total_frequency"], abs_tol=1e-6):
                raise ValueError(f"Incorrect response weight at {task.id}")
        keys = ("parent", "actor", "depth", "line", "pot", "url", "actions", "unit")
        return {**{k: node[k] for k in keys}, "hands": hands}
