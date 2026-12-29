"""Symmetric MTT opening decisions at four stages of the same 1,000-player field."""

from src.study.bubble_tables import PressureJob
from src.study.expand_tables import native_tables
from src.study.icm import bubble_fields, configurations
from src.study.final_tables import FinalQueue


DEPTHS = (20, 25, 35, 40, 50)


def control_tables(catalogue):
    return native_tables(
        catalogue, [("chip", "ChipEV", None, (depth,) * 8) for depth in DEPTHS]
    )


def depth_tables(catalogue):
    # The 30bb control already has an owner in the original approach series.
    return native_tables(
        catalogue,
        [
            ("1000", "ICM", left, (depth,) * 8)
            for depth in DEPTHS
            for left in (250, 180, 160, 152)
        ],
    )


def stage_jobs(catalogue, modes):
    """Identify pressure by mode, stack vector, ante, structure and field."""
    tables = {f"t{t.id}": t for t in depth_tables(catalogue)}
    fields = bubble_fields(modes, tables.keys())
    for table, family, mode in configurations(modes, include_ids=tables):
        key = table["id"]
        if key not in tables:
            continue
        t = tables[key]
        if (
            t.tree != family["name"]
            or t.stacks != tuple(table["stacks"])
            or t.stage != table["stage"]
            or float(mode["depth"]) != t.stacks[0] + 0.125
        ):
            raise ValueError(f"Different ICM pressure table {key}")
        outside = fields[key]
        table.update(
            track=f"equal{int(t.stacks[0])}",
            outside=outside["outside"],
            shorter=outside["shorter"][0],
            shortest=outside["shortest"][0],
        )
        yield PressureJob(table, family, mode)


class DepthQueue(FinalQueue):
    """Same exact opening and prior-fold checks as the other native table imports."""

    prefix = "ic-"

    def _used(self, state):
        if not state.task:
            raise ValueError(f"Missing prior decision at {state.id}")
        parent = self.nodes[state.task.parent]
        code = next(part for part in reversed(state.task.line.split("-")) if part != "F")
        action = next(a for a in parent["actions"] if a["code"] == code)
        # Preserve tiny mixes, but require follow-ups only from 0.1% overall.
        return action["freq"] >= 0.001

    def defences(self):
        # Compare the BB closing the action at each depth. The two studies
        # below also need the actual intervening folds to reach this seat.
        for state in self.schedule(scope="defend", actors=("BB",)):
            if self._used(state):
                yield state
        late = [
            t.id for t in self.tables
            if t.stacks[0] == 50
            or t.stacks[0] == 20 and t.stage in ("PCT25", "BUBBLE152PT")
        ]
        if late:
            for state in self.schedule(
                scope="defend", tables=late, openers=("CO", "BTN"), actors=("BTN", "SB")
            ):
                if state.table.stacks[0] == 20 and "R2" not in state.task.line.split("-"):
                    continue
                if self._used(state):
                    yield state

    def opening_returns(self):
        """Check the opener's own range facing BB's actual 3bet and shove."""
        selections = {
            20: (("PCT25", "BUBBLE152PT"), ("UTG", "CO", "BTN")),
            25: (("BUBBLE152PT",), ("UTG", "CO", "BTN")),
            50: (("BUBBLE180PT", "BUBBLE152PT"), ("UTG", "UTG+1", "LJ", "HJ", "CO", "BTN")),
        }
        for depth, (stages, seats) in selections.items():
            tables = [
                t.id for t in self.tables
                if t.mode == "ICM" and t.stacks[0] == depth and t.stage in stages
            ]
            if tables:
                for state in self.schedule(scope="return", tables=tables, openers=seats):
                    if self._used(state):
                        yield state

    def limp_returns(self):
        """Compare the two blind strategies at the same price on adjacent stages."""
        tables = [
            t.id for t in self.tables
            if t.mode == "ICM" and t.stage in ("BUBBLE160PT", "BUBBLE152PT")
            and t.stacks[0] in (25, 50)
        ]
        if not tables:
            return
        for state in self.schedule(
            scope="defend", openers=("SB",), actors=("BB",), tables=tables
        ):
            if state.task.line.endswith("-C"):
                yield from (r for r in self._returns(state) if self._used(r))

    def _blind_continuations(self, state):
        # The BB is acting again. Use its actual 3bet or isolation range.
        if not state.task or state.id not in self.nodes:
            return
        t, parent = state.table, state.task.parent
        if t.mode != "ICM" or self.nodes.get(parent, {}).get("actor") != "BB":
            return
        depth, seat = t.stacks[0], state.task.actor
        late_fourbet = depth == 50 and seat in ("CO", "BTN") and t.stage in (
            "BUBBLE180PT", "BUBBLE152PT"
        )
        blind_reraise = seat == "SB" and "-C-R3" in state.task.line and depth in (25, 50)
        short_shove = depth in (20, 25) and state.task.line.count("R") == 2
        if not (late_fourbet or blind_reraise or short_shove):
            return
        for action in self.nodes[state.id]["actions"]:
            if not action["code"].startswith("R") or action["freq"] < .001:
                continue
            if not action["jam"] and not (late_fourbet or blind_reraise):
                continue
            edge = "-" + action["code"]
            name = state.id.removeprefix(f"{self.prefix}{t.id}-") + edge
            reply = self._slot(t, name, state.task.line + edge, state, via=parent)
            yield reply
            on_bubble = blind_reraise and t.stage == "BUBBLE152PT"
            if not (late_fourbet or on_bubble) or action["jam"] or reply.id not in self.nodes:
                continue
            # BB sometimes leaves 0.1bb behind. CO and BTN may raise that
            # last fraction, so neither response can stand in for the other.
            for move in self.nodes[reply.id]["actions"]:
                if move["code"].startswith("R") and move["freq"] >= .001:
                    suffix = "-" + move["code"]
                    yield self._slot(
                        t, name + suffix, reply.task.line + suffix, reply, via=state.id
                    )

    def blind_replies(self):
        for responses in (self.opening_returns(), self.limp_returns()):
            for state in responses:
                yield from self._blind_continuations(state)

    def _proofs(self, tables=()):
        for state in super()._proofs(tables):
            yield state
            yield from self._blind_continuations(state)


def replay_depths(catalogue, read, published_chip):
    """Reproduce the full comparison from exact local proofs, or fail closed."""
    icm = DepthQueue(depth_tables(catalogue), {})
    controls = DepthQueue(control_tables(catalogue), published_chip)
    for queue, states in (
        (icm, icm.schedule()),
        (icm, icm.defences()),
        (icm, icm.opening_returns()),
        (icm, icm.limp_returns()),
        (icm, icm.blind_replies()),
        (controls, controls.defences()),
    ):
        for state in states:
            if state.status == "existing" and queue is controls:
                continue
            if state.status != "pending":
                raise ValueError(f"Unexpected {state.status} decision {state.id}")
            raw = read(state.task.params)
            if not raw or raw.get("warning"):
                raise ValueError(f"Missing exact solution {state.id}")
            node = queue.resolve(state.task, raw)
            # FinalQueue validates 169 classes for a first action. On a return
            # it checks every reached class against the original raise instead.
            if not isinstance(node, dict):
                raise ValueError(f"Incomplete solution {state.id}")
    return icm.output | controls.output
