"""Single Size blind defences and exact BTN v BB prices through a 5bet jam."""

from src.hands.position_constants import POSITION_ORDER
from src.solver.strategy import _CLASS_INDICES
from src.study.branches import _branches
from src.study.cold_actions import ColdQueue, EQUAL, State, _CUTOFF
from src.study.expand_tables import approach_tables


def reply_tables(catalogue):
    return [
        t
        for t in approach_tables(catalogue)
        if t.stage in ("", "PCT25", "BUBBLE180PT", "BUBBLE160PT", "BUBBLE152PT")
    ]


def equal_chip(table):
    return table.mode == "ChipEV" and table.stacks == EQUAL


class ApproachQueue(ColdQueue):
    """Follow positive raises, retaining the published IDs on every other table."""

    prefix = "ap"

    def targets(self, table, scope):
        """Validate the full tree but request only the chosen round of action."""
        for name, state in self._named_slots(table):
            if scope != "five" or name.startswith("five:"):
                yield state

    def _raises(self, state, *, include_unused_small=False):
        node = self.nodes.get(state.id)
        if node:
            for action in node["actions"]:
                if action["code"].startswith("R") and (
                    action["freq"] > 0 or include_unused_small and not action["jam"]
                ):
                    yield action["code"], action["jam"]

    def _button(self, table, name, blind):
        full = equal_chip(table)
        if not full and blind.status != "existing":
            raise ValueError(f"Missing native BB response at {table.id}")
        for code, jam in self._raises(blind):
            if jam and not full:
                continue
            three = f"{name}-{code}"
            button = self._step(table, three, blind, code)
            if not full and button.status != "existing":
                raise ValueError(f"Missing native BTN response at {table.id}")
            yield three, button
            if not jam:
                for price, all_in in self._raises(button, include_unused_small=True):
                    four = f"{three}-{price}"
                    response = self._step(table, four, button, price)
                    yield four, response
                    if not all_in:
                        reply = self._five(table, four, button, price, response)
                        if reply:
                            yield "five:" + four, reply

    def _five(self, table, name, button, price, response):
        """Only an actual BB jam after BTN's small 4bet reopens this decision."""
        blind = self.nodes.get(response.id)
        if not blind:
            blocked = response.id + "-5bet"
            if response.status == "unreachable":
                return State(table, blocked, "unreachable", note=response.note)
            return State(table, blocked, "blocked", note="missing BB decision")
        # RAI and a numeric effective all-in name the same price. Keep the
        # exact code offered by BB and never continue a call that uses its stack.
        jams = [
            a["code"]
            for a in blind["actions"]
            if a["jam"] and a["code"].startswith("R")
        ]
        if not jams:
            return None
        if len(jams) != 1:
            raise ValueError(f"Ambiguous BB shove at {response.id}")
        code = jams[0]
        reply = self._step(table, name + "-" + code, response, code)
        if reply.status != "pending":
            return reply
        # The aggregate 4bet frequency is not a hand-reach threshold. On the
        # 32bb ChipEV button it is only 0.0526%, yet AKs reaches 1.99%.
        parent = self.nodes[button.id]
        i = next(i for i, a in enumerate(parent["actions"]) if a["code"] == price)
        rows = parent["hands"]
        if len(rows) == sum(bool(m) for m in parent["mass"]) and not any(
            r["reach"] / len(_CLASS_INDICES[h]) * r["freq"][i] >= _CUTOFF
            for h, r in rows.items()
        ):
            return State(table, reply.id, "unreachable", note="BELOW_REACH")
        return reply

    def _named_slots(self, table):
        prior = None
        full = equal_chip(table)
        for seat in POSITION_ORDER[:-1]:
            prior = self._step(table, seat, prior, "F" if prior else "")
            if prior.status != "existing":
                raise ValueError(f"Missing published {seat} opening at {table.id}")
            if not full and seat != "BTN":
                continue
            for target in _branches(prior.id, self.nodes[prior.id]):
                if target.actor != "BB":
                    continue
                edge = target.line[len(prior.task.line) :].lstrip("-")
                regular = seat == "BTN" and edge == "R2-F"
                if not full and not regular:
                    continue
                name = f"{seat}-BB-{edge.split('-')[0]}"
                blind = self._step(table, name, prior, edge)
                yield name, blind
                if regular:
                    yield from self._button(table, name, blind)
