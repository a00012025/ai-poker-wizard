"""Exact replies to published openings and third-player decisions on 15 MTT tables."""

from functools import partial

from src.hands.position_constants import POSITION_ORDER
from src.study.blinds import continuations
from src.study.branches import SB_FIRST
from src.study.cold_actions import FAR, ColdQueue, State, _check_node, _shove
from src.study.expand_tables import _exact, published_task
from src.study.icm import TRACKS
from src.study.lines import hu_path, raise_code
from src.study.open_defences import OPENERS, STAGES, _full_range


class FurtherQueue(ColdQueue):
    """Each slot either follows a verified parent or waits for it to be resolved."""

    prefix = "fu"

    def __init__(self, tables, base, checkpoint=None, rejected=None):
        super().__init__(tables, base, checkpoint, rejected)
        self._anchors = {}

    def _anchor(self, table, line):
        path = (table.tree, table.stacks, line)
        if path not in self._anchors:
            key = self.index.get(path)
            if key is None or key in self.output:
                raise ValueError(f"Missing published source {table.id} {line}")
            node = self.nodes[key]
            parent = self.nodes.get(node["parent"])
            task = published_task(table, key, node, parent)
            if parent:
                before = parent["line"][0]
                prior = self._anchor(table, before)
                live, note = self._edge(table, prior, line[len(before) :].lstrip("-"))
                if not live:
                    raise ValueError(f"Invalid published route {key}: {note}")
            _check_node(table, task, node, parent, full=True)
            self._anchors[path] = State(table, key, "existing", task)
        return self._anchors[path]

    def _prices(self, t, prior, name, *, required=True):
        if prior.id not in self.nodes:
            return
        actions = self.nodes[prior.id]["actions"]
        prices = [a["code"] for a in actions if a["code"].startswith("R")]
        if required and not prices:
            yield name, State(
                t, f"fu-{t.id}-{name}", "unreachable", note=f"{prior.id} has no raise"
            )
        for code in prices:
            slot = name + "-" + code
            yield slot, self._step(t, slot, prior, code)

    def _button_price(self, t):
        button = self._anchor(t, hu_path("CO", "BTN", ["R2"]))
        return button, raise_code(self.nodes[button.id]["actions"])

    def _needs_blinds(self, t):
        _, price = self._button_price(t)
        return (
            not price
            or (t.tree, t.stacks, hu_path("CO", "BTN", ["R2", price])) not in self.index
        )

    def _fourbet(self, t):
        button, code = self._button_price(t)
        yield "CO-BTN", button
        if not code:
            yield "cold-SB", State(
                t,
                f"fu-{t.id}-cold-SB",
                "unreachable",
                note="no positive nonjam BTN 3bet",
            )
            return
        # A new CO price is unknown until BOTH blinds have passed.
        prior = button
        for seat, action in (("SB", code), ("BB", "F"), ("CO", "F")):
            slot = "cold-" + seat
            prior = self._step(t, slot, prior, action)
            yield slot, prior
        yield from self._prices(t, prior, "cold-BTN")

    def _small_blind(self, t, opener, price):
        sb = self._anchor(t, hu_path(opener, "SB", ["R2"]))
        name = opener if price == "*" else opener + "-" + price
        if price == "*":
            yield name + "-SB", sb
        bb = self._step(t, name + "-BB", sb, price)
        yield name + "-BB", bb
        yield name + "-back", self._step(t, name + "-back", bb, "F")

    def _far(self, t):
        if t.stacks != FAR:
            return
        for seat in ("CO", "BTN"):
            opener = self._anchor(t, "-".join(["F"] * POSITION_ORDER.index(seat)))
            node = self.nodes[opener.id]
            shove = _shove(node)
            for a in node["actions"]:
                code = a["code"]
                if code != shove and not (seat == "BTN" and code == "R14.9"):
                    continue
                name = seat + "-" + code
                if seat == "CO":
                    button = self._step(t, name + "-BTN", opener, code)
                    yield name + "-BTN", button
                    yield name + "-SB", self._step(t, name + "-SB", button, "F")
                else:
                    yield name + "-SB", self._step(t, name + "-SB", opener, code)
        # A 9.9bb move leaves 0.1bb. Never substitute the existing 10bb jam.
        for seat in OPENERS:
            small = self._anchor(t, hu_path(seat, "SB", ["R2"]))
            if any(a["code"] == "R9.9" for a in self.nodes[small.id]["actions"]):
                yield from self._small_blind(t, seat, "R9.9")

    def _bvb(self, t):
        sb = self._anchor(t, SB_FIRST)
        for a in self.nodes[sb.id]["actions"]:
            code = a["code"]
            if a["jam"] or not a["freq"] or code == "F":
                continue
            bb = self._anchor(t, SB_FIRST + "-" + code)
            # Include even an uncommon SB limp. Apply the published blind
            # syllabus cutoff to the BB action we are following, not its parent.
            for price in continuations(self.nodes[bb.id]):
                name = "SB-" + code + "-" + price
                yield name, self._step(t, name, bb, price)

    def _vs_bb(self, t, opener):
        bb = self._anchor(t, hu_path(opener, "BB", ["R2"]))
        yield from self._prices(t, bb, f"{opener}-BB")

    def _bb_return(self, t, opener):
        # The opener's actual response determines the legal 4bet sizes. A
        # completed all-in branch only offers call/fold and needs no BB reply.
        for name, prior in self._vs_bb(t, opener):
            yield from self._prices(t, prior, name, required=False)

    def _third(self, t):
        for opener in ("UTG+1", "LJ", "HJ"):
            yield from self._small_blind(t, opener, "*")

    def _named_slots(self, table):
        for _, slot, state in self.schedule(tables=[table.id]):
            yield slot, state

    def schedule(self, *, topics=(), tables=(), tracks=(), stages=()):
        selected = [
            t
            for t in self.tables
            if (not tables or t.id in tables)
            and (not tracks or TRACKS[t.stacks] in tracks)
            and (not stages or STAGES[t.stage] in stages)
        ]
        if not selected or set(tables or ()) - {t.id for t in selected}:
            raise ValueError("No matching table for this selection")
        for topic in dict.fromkeys(topics or TOPICS):
            ordered = (
                sorted(selected, key=self._needs_blinds)
                if topic == "fourbet"
                else selected
            )
            for t in ordered:
                for slot, state in TOPICS[topic](self, t):
                    task = state.task
                    if (
                        task
                        and state.id in self.nodes
                        and len(task.line.split("-")) < 8
                    ):
                        _full_range(task, self.nodes[state.id])
                    yield topic, slot, state

    def replay(self, records, previous):
        """Rebuild in dependency order. A saved response is never its own proof."""
        checked = set()
        for _, _, state in self.schedule():
            key = state.id
            if key not in records:
                continue
            record = records[key]
            task = state.task
            if (
                not task
                or state.status not in ("pending", "saved")
                or record["params"] != task.params
            ):
                raise ValueError(f"Stale staged price at {key}")
            if state.status == "saved":
                self.expand(task, self.nodes[key], record["response"])
            else:
                self.resolve(task, record["response"])
            checked.add(key)
        if checked != records.keys():
            raise ValueError(f"Unknown staged decisions: {records.keys()-checked}")
        self.states()
        for key, old in previous.items():
            if _exact(self.output.get(key)) != _exact(old):
                raise ValueError(f"Staged export no longer matches replay at {key}")


TOPICS = {
    "fourbet": FurtherQueue._fourbet,
    "far": FurtherQueue._far,
    "bvb": FurtherQueue._bvb,
    # BTN has its own multi-raise continuation in ApproachQueue.
    **{
        f"{seat.lower()}-bb": partial(FurtherQueue._vs_bb, opener=seat)
        for seat in OPENERS
        if seat != "BTN"
    },
    **{
        f"{seat.lower()}-bb-return": partial(FurtherQueue._bb_return, opener=seat)
        for seat in OPENERS
        if seat != "BTN"
    },
    "third": FurtherQueue._third,
}
