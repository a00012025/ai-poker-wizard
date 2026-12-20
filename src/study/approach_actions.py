"""Single Size blind defences and exact BTN v BB 4bet prices near the bubble."""

from src.hands.position_constants import POSITION_ORDER
from src.study.branches import _branches
from src.study.cold_actions import ColdQueue, EQUAL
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

    def _raises(self, state):
        node = self.nodes.get(state.id)
        if node:
            for action in node["actions"]:
                if action["code"].startswith("R") and action["freq"] > 0:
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
                for price, _ in self._raises(button):
                    four = f"{three}-{price}"
                    yield four, self._step(table, four, button, price)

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
