"""First decisions after a 2bb open and intervening folds, excluding the BB."""

from src.hands.position_constants import POSITION_ORDER
from src.solver.strategy import _CLASS_INDICES
from src.study.cold_actions import ColdQueue, _check_details
from src.study.icm import TRACKS

STAGES = {
    "": "chip",
    "PCT25": "250",
    "BUBBLE180PT": "180",
    "BUBBLE160PT": "160",
    "BUBBLE152PT": "152",
}
OPENERS = POSITION_ORDER[:-2]
DEFENDERS = POSITION_ORDER[1:-1]


def _full_range(task, node):
    # The defender has made no decision yet, even if several others folded.
    # The source sums class strategies rounded to four decimal places.
    if len(node["hands"]) != 169 or any(
        abs(row["reach"] / len(_CLASS_INDICES[hand]) - 1) > 0.00021
        for hand, row in node["hands"].items()
    ):
        raise ValueError(f"Incomplete first defence at {task.id}")


class DefenceQueue(ColdQueue):
    """New decisions link to the opening, independent of fetch order."""

    prefix = "od"

    def _named_slots(self, table):
        root = None
        for i, opener in enumerate(OPENERS):
            root = self._step(table, opener, root, "F" if root else "")
            if root.status != "existing":
                raise ValueError(f"Missing published {opener} opening at {table.id}")
            prior = {}
            for j, seat in enumerate(DEFENDERS[i:]):
                name = f"{opener}-{seat}"
                edge = "R2" + "-F" * j
                line = "-".join(filter(None, (root.task.line, edge)))
                key = self.index.get((table.tree, table.stacks, line))
                parent = root
                # Some existing CO -> SB pages route through a BTN decision.
                # Preserve those IDs and verify the recorded intermediate fold.
                if key and key not in self.output:
                    parent = prior.get(self.nodes[key]["parent"], root)
                    if parent is not root:
                        edge = line[len(parent.task.line) + 1 :]
                state = self._step(table, name, parent, edge)
                if state.status not in ("existing", "saved", "pending"):
                    raise ValueError(f"Unreachable defence {state.id}: {state.note}")
                if state.status == "existing":
                    _check_details(state.task, self.nodes[state.id])
                if state.status != "pending":
                    _full_range(state.task, self.nodes[state.id])
                    prior[state.id] = state
                yield name, state


def schedule(
    states, order="table", *, tables=(), tracks=(), stages=(), openers=(), actors=()
):
    """Prioritize whole tables, tournament stages, or one seat matchup at a time."""
    plans = []
    for state in states:
        t, task = state.table, state.task
        track = TRACKS[t.stacks]
        stage = STAGES[t.stage]
        opener = OPENERS[task.line.split("-").index("R2")]
        if (
            (tables and t.id not in tables)
            or (tracks and track not in tracks)
            or (stages and stage not in stages)
            or (openers and opener not in openers)
            or (actors and task.actor not in actors)
        ):
            continue
        shape = list(TRACKS).index(t.stacks)
        step = list(STAGES).index(t.stage)
        pair = (OPENERS.index(opener), DEFENDERS.index(task.actor))
        rank = {
            "table": (shape, step, pair),
            "stage": (step, shape, pair),
            "position": (pair, shape, step),
        }[order]
        plans.append((rank, state))
    if not plans or set(tables) - {s.table.id for _, s in plans}:
        raise ValueError("No matching open defence for this selection")
    return [s for _, s in sorted(plans)]
