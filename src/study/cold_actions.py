"""Matched SB defences and cold 3bet / squeeze decisions on native MTT tables."""

from dataclasses import dataclass
from math import fsum, isclose, isfinite

from src.gtow.solution_url import _root_solution_url, build_solution_url
from src.hands.position_constants import POSITION_ORDER
from src.hands.preflop import replay_actors
from src.solver.strategy import _CLASS_INDICES, HAND_TO_169, _player_info
from src.solver.tree_policy import SINGLE_SIZE_GAMETYPE
from src.study.branches import EMPTY, SB_FIRST, Branch, _actor, _validate
from src.study.depths import permits_open
from src.study.expand_tables import (
    Table,
    merge_details,
    native_tables,
    prior_numbers,
    published_task,
)
from src.study.field_tables import _check_opening_details
from src.study.lines import raise_code
from src.study.nodes import examples, extract
from src.study.showdown import hands

SOURCES = (
    "nodes",
    "duels",
    "fourbet",
    "blinds",
    "squeeze",
    "depths",
    "continuations",
    "tournament",
    "benchmarks",
    "foundations",
    "knockouts",
    "branches",
    "field-tables",
)
DEFENCES = "open-defences"
TIERS = {"core": 152, "250": 250, "180": 180, "160": 160, "ft": 8}
EQUAL = (30,) * 8
NEAR = (22, 26, 28, 38, 24, 32, 36, 34)
FAR = (45, 50, 35, 25, 40, 20, 10, 15)
# Conditional edge weights and the per-hand display threshold are independent.
_CUTOFF = 0.005
_OPENERS = ("CO", "UTG", "BTN")


def _targets():
    for tier, left in TIERS.items():
        for stacks in (NEAR, FAR, EQUAL):
            if tier == "core":
                yield tier, "ChipEV", None, stacks
            yield tier, "ICM", left, stacks
            if stacks != EQUAL and (
                left in (152, 160, 8) or left == 250 and stacks == NEAR
            ):
                yield tier, "PKO", left, stacks


def tables(catalogue):
    return native_tables(catalogue, _targets())


def _slots(table):
    """Each edge follows one exact parent. A star waits for its 3bet price."""
    previous = None
    for seat in POSITION_ORDER[:-1]:
        yield seat, previous, "F" if previous else ""
        previous = seat
    if table.tier == "core":
        yield "CO-BTN", "CO", "R2"
        yield "cold-SB", "CO-BTN", "*"
        yield "cold-BB", "cold-SB", "F"
        yield "cold-CO", "cold-BB", "F"
        yield "sq-SB", "CO-BTN", "C"
        yield "sq-BB", "sq-SB", "*"
        yield "sq-CO", "sq-BB", "F"
        yield "sq-BTN", "sq-CO", "F"
    for opener in _OPENERS:
        if opener == "CO" and table.tier == "core":
            yield "CO-SB", "CO-BTN", "F"
        else:
            middle = 5 - POSITION_ORDER.index(opener)
            yield opener + "-SB", opener, "R2" + "-F" * middle
        yield opener + "-BB", opener + "-SB", "*"
        yield opener + "-back", opener + "-BB", "F"


def _shove(source):
    # _check_menu checks the exact live cap. A call for all remaining chips
    # is not a raise, and 9.9bb of a 10bb stack is never a shove.
    jams = [a for a in source["actions"] if a["jam"] and a["code"].startswith("R")]
    if len(jams) > 1:
        raise ValueError("Ambiguous all-in raise")
    return jams[0]["code"] if jams else None


def _price(source):
    jam = _shove(source)
    if not any(a["code"] == jam and a["freq"] > 0 for a in source["actions"]):
        jam = None
    # On the dispersed layout the 10bb SB's raise to 4 can be only 0.0004%.
    # Hold the actual investment fixed across ChipEV, ICM and PKO.
    if source["actor"] == "SB" and tuple(source["stacks"]) == FAR:
        return jam if jam in ("R10", "RAI") else None
    return raise_code(source["actions"]) or jam


def _chips(task):
    """Reconstruct live seats and commitments independently of the provider."""
    put = dict.fromkeys(POSITION_ORDER, 0)
    put.update(SB=0.5, BB=1)
    folded = set()
    line = task.line.split("-") if task.line else []
    for seat, code in zip(replay_actors(line, POSITION_ORDER), line, strict=True):
        depth = task.stacks[POSITION_ORDER.index(seat)]
        if code == "F":
            folded.add(seat)
        elif code == "C":
            put[seat] = min(max(put.values()), depth)
        else:
            value = depth if code == "RAI" else float(code[1:])
            if not max(put.values()) < value <= depth:
                raise ValueError(f"Illegal commitment at {task.id}")
            put[seat] = value
    return put, folded


def _check_game(table, task, raw):
    game = raw["game"]
    players = game["players"]
    put, folded = _chips(task)
    if (
        raw["warning"]
        or game.get("is_hand_spot_substitute") is not False
        or game.get("gametype", task.tree) != task.tree
        or game.get("stage", table.stage) != table.stage
        or game.get("preflop_actions", task.line) != task.line
        or game["active_position"] != task.actor
        or game["board"]
        or game["current_street"]["type"].lower() != "preflop"
        or len(players) != 8
        or {p["position"] for p in players} != put.keys()
        or not isclose(float(game["pot"]), 1 + fsum(put.values()))
    ):
        raise ValueError(f"Unexpected preflop game at {task.id}")
    for p in players:
        seat = p["position"]
        depth = task.stacks[POSITION_ORDER.index(seat)]
        if (
            p["is_active"] is not (seat == task.actor)
            or p["is_folded"] is not (seat in folded)
            or float(p["stack"]) != depth + 0.125
            or float(p["chips_on_table"]) != put[seat]
            or not isclose(float(p["current_stack"]), depth - put[seat])
        ):
            raise ValueError(f"Wrong stack or prior action by {seat} at {task.id}")


def _bb_option(actor, line):
    return actor == "BB" and line == SB_FIRST + "-C"


def _conditional_option(node):
    """A normalized BB option needs its incoming range applied at the next action."""
    return _bb_option(node["actor"], node["line"][0]) and all(
        abs(fsum(row["freq"]) - 1) <= len(row["freq"]) * 0.000005 + 1e-7
        for row in node["hands"].values()
    )


def _action_reach(node, code):
    """Per-combo weights after one exact decision, using the native BB convention."""
    index = next(i for i, a in enumerate(node["actions"]) if a["code"] == code)
    absolute = _bb_option(node["actor"], node["line"][0]) and not _conditional_option(
        node
    )
    return {
        hand: row["freq"][index]
        * (1 if absolute else row["reach"] / len(_CLASS_INDICES[hand]))
        for hand, row in node["hands"].items()
    }


def _valid_mix(task, values, weight, *, conditional=False):
    # After a small-blind completion the export gives BB action weights
    # summing to its reported range (e.g. 0.9321 for 32o with 160 left).
    # Preserve those weights rather than silently rescaling the solver rows.
    if _bb_option(task.actor, task.line):
        # Some FT solutions instead give conditional rates for every hand.
        # A single convention must hold across the entire node, including
        # the five-decimal rounding of published hand rows.
        if conditional:
            return isclose(fsum(values), 1, abs_tol=len(values) * 0.000005 + 1e-7)
        return isclose(fsum(values), weight, abs_tol=1e-9)
    return isclose(fsum(values), 1, abs_tol=len(values) * 0.00005 + 1e-9)


def _check_rows(task, raw, *, conditional=False):
    rows = raw["action_solutions"]
    reach = _player_info(raw, task.actor)["range"]
    if len(reach) != 169 or not all(0 <= w <= 1.0002 for w in reach):
        raise ValueError(f"Invalid preflop reach at {task.id}")
    for row in rows:
        action = row["action"]
        if (
            action["position"] != task.actor
            or not isinstance(action["allin"], bool)
            or not 0 <= row["total_frequency"] <= 1
            or len(row["strategy"]) != 169
            or len(row["evs"]) != 169
            or not all(0 <= f <= 1 for f in row["strategy"])
            or not all(map(isfinite, row["evs"]))
        ):
            raise ValueError(f"Invalid action at {task.id}")
    # The source stores class strategies to four decimal places.
    for i, weight in enumerate(reach):
        if weight >= _CUTOFF and not _valid_mix(
            task, [row["strategy"][i] for row in rows], weight, conditional=conditional
        ):
            raise ValueError(f"Invalid class mix at {task.id}")
    return max(reach)


def _check_menu(task, node):
    committed, folded = _chips(task)
    effective = min(
        node["depth"],
        max(
            d
            for s, d in zip(POSITION_ORDER, task.stacks, strict=True)
            if s != task.actor and s not in folded
        ),
    )
    for a in node["actions"]:
        code = a["code"]
        if code == "RAI":
            if a["jam"] is not True or max(committed.values()) >= effective:
                raise ValueError(f"Incorrect shove at {task.id}")
        elif code.startswith("R"):
            value = float(code[1:])
            if not max(committed.values()) < value <= effective or a["jam"] is not (
                value == effective
            ):
                raise ValueError(f"Incorrect raise at {task.id}")
        elif _bb_option(task.actor, task.line):
            if code != "X" or a["jam"]:
                raise ValueError(f"Illegal BB option at {task.id}")
        elif code not in ("C", "F") or code == "F" and a["jam"]:
            raise ValueError(f"Illegal action at {task.id}")
    if _bb_option(task.actor, task.line) and not any(
        a["code"] == "X" for a in node["actions"]
    ):
        raise ValueError(f"Missing BB check at {task.id}")


def _check_details(task, node, *, conditional=False):
    params = task.params
    url = (
        build_solution_url({**params, "history_spot": len(task.line.split("-"))}, "")
        if task.line
        else _root_solution_url(params["depth"], task.tree, params["stacks"])
    )
    if node["url"] != url:
        raise ValueError(f"Wrong solution URL at {task.id}")
    _check_opening_details(task.id, node)
    for i, name in enumerate(hands()):
        cell = node["grid"][i]
        if not node["mass"][i]:
            if cell != "-":
                raise ValueError(f"Unreachable cell at {task.id} {name}")
            continue
        hand = node["hands"][name]
        freq = hand["freq"]
        weight = hand["reach"] / len(_CLASS_INDICES[name])
        if (
            not all(map(isfinite, hand["ev"]))
            or not all(0 <= f <= 1 for f in freq)
            or not _CUTOFF <= weight <= 1.0002
            or not _valid_mix(task, freq, weight, conditional=conditional)
            or not isclose(100 * hand["reach"], node["mass"][i], abs_tol=0.501)
            or not cell.isdigit()
            or int(cell) >= len(freq)
            or freq[int(cell)] < max(freq)
        ):
            raise ValueError(f"Invalid stored hand at {task.id} {name}")


def _check_node(table, task, node, parent, *, full, require_min_open=True):
    _validate(task, node, parent or node)
    if (
        node["gametype"] != table.tree
        or tuple(node["stacks"]) != table.stacks
        or node["mode"] != table.mode
        or node["stage"] != table.stage
        or node["unit"] != ("bb" if table.mode == "ChipEV" else "GTOW EV")
        or not isclose(node["pot"], 1 + fsum(_chips(task)[0].values()))
    ):
        raise ValueError(f"Wrong origin at {task.id}")
    bounty = node["bounties"]
    if len(bounty) != 8 or (
        not all(b and isfinite(b) and b > 0 for b in bounty)
        if table.mode == "PKO"
        else bounty != [None] * 8
    ):
        raise ValueError(f"Wrong bounties at {task.id}")
    _check_menu(task, node)
    if not task.line.strip("F-") and task.actor != "SB":
        if not permits_open(node["actions"]):
            raise ValueError(f"Unexpected non-blind limp at {task.id}")
        if (
            require_min_open
            and task.actor in ("UTG", "CO", "BTN")
            and not any(
                a["code"] == "R2" and not a["jam"] and a["freq"] > 0
                for a in node["actions"]
            )
        ):
            raise ValueError(f"No exact 2bb open at {task.id}")
    if full:
        _check_details(task, node)


@dataclass(frozen=True)
class State:
    table: Table
    id: str
    status: str
    task: Branch | None = None
    note: str = ""
    via: str | None = None


def _path(node):
    return node["gametype"], tuple(node["stacks"]), node["line"][0]


class ColdQueue:
    """Walk the fixed lesson slots, resolving prices only after an exact parent."""

    prefix = "cold"

    def __init__(self, tables, base, checkpoint=None, rejected=None, *, replies=False):
        self.tables = tables
        self.replies = replies
        self.output = dict(checkpoint or {})
        self.rejected = dict(rejected or {})
        self.nodes = {}
        self.index = {}
        active = {(t.tree, t.stacks) for t in tables}
        if base.keys() & self.output.keys() or self.rejected.keys() & (
            base.keys() | self.output.keys()
        ):
            raise ValueError("Duplicate published or excluded cold IDs")
        for key, node in {**base, **self.output}.items():
            if node["board"] or _path(node)[:2] not in active:
                continue
            path = _path(node)
            if path in self.index:
                raise ValueError(f"Duplicate native decision {key}")
            self.nodes[key] = node
            self.index[path] = key

    def _edge(self, table, prior, edge):
        """One open may skip several folds. Check every published prefix."""
        before = prior.task.line
        note = ""
        for code in edge.split("-"):
            key = self.index.get((table.tree, table.stacks, before))
            if key:
                node = self.nodes[key]
                if node["actor"] != _actor(before):
                    raise ValueError(f"Wrong intermediate seat {key}")
                action = next((a for a in node["actions"] if a["code"] == code), None)
                if not action or not action["freq"] > 0:
                    return False, f"{key} {code} has no weight"
                if action["freq"] <= _CUTOFF:
                    bound = "=" if action["freq"] == _CUTOFF else "<"
                    note = f"{key} {code} weight={action['freq']} {bound} 0.005"
            before = "-".join(filter(None, (before, code)))
        return True, note

    def _defence_parent(self, table, key, opener):
        """A shared SB defence may link through a recorded intervening fold."""
        direct = self.nodes[key]["parent"]
        while key != opener:
            node = self.nodes[key]
            parent = self.nodes.get(node["parent"])
            if not parent:
                raise ValueError(f"Detached first defence {key}")
            # Each step must shorten the same line and follow a live action.
            task = published_task(table, key, node, parent)
            _check_node(table, task, node, parent, full=True)
            key = task.parent
        return direct

    def _step(self, table, name, prior, edge):
        opening = name in POSITION_ORDER
        key = f"f{table.id}-{name}" if opening else f"{self.prefix}-{table.id}-{name}"
        if prior and prior.status == "unreachable":
            return State(table, key, "unreachable", note="unreachable parent")
        if prior and (not prior.task or prior.via and prior.via not in self.nodes):
            return State(table, key, "blocked", note=prior.id)
        source = self.nodes.get(prior.id) if prior else None
        before = prior.task.line if prior else ""
        if edge in ("*", "jam"):
            if source is None:
                return State(table, key, "blocked", note=prior.id)
            if edge == "jam":
                edge = _shove(source)
                if not edge:
                    return State(table, key, "unreachable", note="shove not offered")
            else:
                edge = _price(source)
            if not edge:
                return State(
                    table,
                    key,
                    "unreachable",
                    note="no positive frequency for target 3bet",
                )
        line = "-".join(filter(None, (before, edge)))
        path = (table.tree, table.stacks, line)
        old = self.index.get(path)
        if (
            opening
            and not old
            and (table.tree != SINGLE_SIZE_GAMETYPE or table.stacks != EQUAL)
        ):
            raise ValueError(f"Missing previously published opening {table.id} {name}")
        if old and old in self.output and old != key:
            raise ValueError(f"Mismatched checkpoint ID {old}")
        if not old and key in self.nodes:
            raise ValueError(f"Changed path for {key}")
        key = old or key
        note = ""
        if source:
            reachable, note = self._edge(table, prior, edge)
            if not reachable:
                if old:
                    raise ValueError(f"Unreachable published line {old}")
                return State(table, key, "unreachable", note=note)
        parent = prior.id if prior else None
        via = None
        if old and old not in self.output and self.nodes[old]["parent"] != parent:
            # The two existing CO squeeze replies skip BB's fold. Keep their
            # public IDs and surface the insertable BB edge separately.
            if name == "sq-CO" and self.nodes[old]["parent"] == prior.task.parent:
                via = parent
                parent = prior.task.parent
            elif table.tier == "180" and name.endswith("-SB"):
                parent = self._defence_parent(table, old, parent)
            else:
                raise ValueError(f"Different prior line for {old}")
        elif prior and source is None:
            return State(table, key, "blocked", note=prior.id)
        task = Branch(
            table.tier,
            parent,
            table.tree,
            table.stacks,
            line,
            _actor(line),
            key,
            (table.id,),
        )
        if old:
            _check_node(
                table,
                task,
                self.nodes[key],
                self.nodes.get(parent),
                # The new blind prices can be owned by open-defences. They
                # require the same hand-level evidence as a cold checkpoint.
                full=key in self.output or (table.tier == "180" and not opening),
            )
            status = "saved" if key in self.output else "existing"
            if any(
                row["reach"] == _CUTOFF * len(_CLASS_INDICES[hand])
                for hand, row in self.nodes[key]["hands"].items()
            ):
                note = (note + " class reach=0.005").strip()
        elif key in self.rejected:
            entry = self.rejected[key]
            if entry["params"] != task.params or entry["reason"] not in EMPTY:
                raise ValueError(f"Stale cold exclusion {key}")
            if (table.tree, table.stacks, line + "-F") in self.index:
                raise ValueError(f"Exclusion conflicts with a published fold at {key}")
            status, note = "unreachable", entry["reason"]
        else:
            status = "pending"
        return State(table, key, status, task, note, via)

    def _reply_slots(self, table, known):
        for opener in _OPENERS:
            if opener + "-back" not in known:
                continue
            sb, bb, back = (known[f"{opener}-{slot}"] for slot in ("SB", "BB", "back"))
            big, last, catch = (opener + s for s in ("-jam-BB", "-jam-back", "-catch"))
            # Some panels (notably the 10bb SB) already follow the shove.
            # Keep both original IDs and never try a further raise there.
            if bb.task and _shove(self.nodes[sb.id]) == bb.task.line.split("-")[-1]:
                yield big, bb
                yield last, back
                yield catch, State(
                    table,
                    f"cold-{table.id}-{catch}",
                    "unreachable",
                    note="SB already shoved",
                )
            else:
                blind = self._step(table, big, sb, "jam")
                yield big, blind
                yield last, self._step(table, last, blind, "F")
                yield catch, self._step(table, catch, back, "jam")

    def _named_slots(self, table):
        known = {}
        for name, parent, edge in _slots(table):
            state = self._step(table, name, known.get(parent), edge)
            known[name] = state
            yield name, state

    def _walk(self, table, *, check_all=False):
        # The same queue also replays fixed opening and BTN v BB lines.
        # Only tables with the SB three-bet path have the extra branches.
        known = {}
        for name, state in self._named_slots(table):
            known[name] = state
            yield False, name, state
        if self.replies or check_all:
            for name, state in self._reply_slots(table, known):
                yield True, name, state

    def _selected_slots(self, table):
        for reply, name, state in self._walk(table):
            if reply == self.replies:
                yield name, state

    @staticmethod
    def _visible(table, name):
        return name not in POSITION_ORDER or (
            table.tree == SINGLE_SIZE_GAMETYPE and table.stacks == EQUAL
        )

    def panel(self, table):
        for name, state in self._selected_slots(table):
            if self._visible(table, name):
                yield state

    def panels(self, tables):
        """Project verified slots for the reader, including legacy first-in IDs."""
        panels = {}
        for table in tables:
            row = {
                name: state.id
                for name, state in self._selected_slots(table)
                if state.status in ("existing", "saved")
                and (not state.via or state.via in self.nodes)
            }
            if row.keys() - set(POSITION_ORDER):
                panels[str(table.id)] = row
        return panels

    def states(self):
        # Both indexes share one checkpoint. Validate both even when only the
        # original panel (or just the additional replies) is being requested.
        terminal = set()
        states = []
        for table in self.tables:
            for reply, name, state in self._walk(table, check_all=True):
                if state.task and state.status in ("saved", "unreachable"):
                    terminal.add(state.id)
                if reply == self.replies and self._visible(table, name):
                    states.append(state)
        if terminal != self.output.keys() | self.rejected.keys():
            raise ValueError("Unreachable or unrecognised cold checkpoint")
        return states

    def _ranges(self, task, raw):
        # The solver reports only some opponents. For any included seat with
        # a prior decision, check all published class weights against that edge.
        tokens = task.line.split("-") if task.line else []
        last = {seat: i for i, seat in enumerate(replay_actors(tokens, POSITION_ORDER))}
        seen = set()
        for info in raw["players_info"]:
            pos = info["player"]["position"]
            if pos in seen or pos not in POSITION_ORDER or len(info["range"]) != 169:
                raise ValueError(f"Wrong preflop player at {task.id}")
            seen.add(pos)
            if pos not in last:
                continue
            # An opener may have acted twice before SB faces the 4bet.
            # The last decision's incoming reach includes its earlier open.
            i = last[pos]
            parent = self.index.get((task.tree, task.stacks, "-".join(tokens[:i])))
            if not parent:
                continue
            node = self.nodes[parent]
            expected = _action_reach(node, tokens[i])
            for hand, mass in zip(hands(), node["mass"], strict=True):
                weight = info["range"][HAND_TO_169[hand]]
                if hand not in expected:
                    # Older sources omit some examples. Zero mass, however,
                    # means this hand was below the published reach floor.
                    if not mass and weight > _CUTOFF + 0.00021:
                        raise ValueError(f"Inconsistent {pos} reach at {task.id}")
                    continue
                if not isclose(weight, expected[hand], abs_tol=0.00021):
                    raise ValueError(f"Inconsistent {pos} reach at {task.id}")

    def published(self):
        """Replay every published native line, shortest first for range checks."""
        tables = {(t.tree, t.stacks): t for t in self.tables}
        for path in sorted(
            self.index, key=lambda p: len(p[2].split("-")) if p[2] else 0
        ):
            table = tables[path[:2]]
            key = self.index[path]
            node = self.nodes[key]
            parent = self.nodes.get(node["parent"])
            task = published_task(table, key, node, parent)
            full = len(node["hands"]) >= sum(bool(w) for w in node["mass"])
            _check_node(table, task, node, parent, full=full)
            if not full:
                yield task

    def legacy(self):
        """Include existing first-in seats and CO replies that skip BB's fold."""
        for table in self.tables:
            for _, state in self._selected_slots(table):
                if state.status != "existing":
                    continue
                node = self.nodes[state.id]
                if len(node["hands"]) < sum(bool(w) for w in node["mass"]):
                    yield state.task
                else:
                    _check_details(state.task, node)

    def recheck(self, task, old, full):
        """Revalidate staged hands against both the exact table and prior export."""
        table = next(t for t in self.tables if (t.id,) == task.priority)
        node = merge_details(task.id, old, prior_numbers(old, full))
        _check_node(table, task, node, self.nodes.get(task.parent), full=True)
        self.nodes[task.id] = node
        return node

    def _read(self, table, task, raw, *, conditional=False):
        _check_game(table, task, raw)
        weight = _check_rows(task, raw, conditional=conditional)
        node = extract(raw, task.params, task.parent)
        node["hands"] = examples(raw, task.actor, complete=True)
        if weight >= _CUTOFF:
            self._ranges(task, raw)
        return node, weight

    def expand(self, task, old, raw):
        table = next(t for t in self.tables if (t.id,) == task.priority)
        if not raw:
            raise ValueError(f"No exact solution at {task.id}")
        node, weight = self._read(table, task, raw)
        if weight < _CUTOFF:
            raise ValueError(f"Published action no longer reachable at {task.id}")
        return self.recheck(task, old, node)

    def resolve(self, task, raw):
        table = next(t for t in self.tables if (t.id,) == task.priority)
        if not any(s.task == task and s.status == "pending" for s in self.panel(table)):
            raise ValueError(f"Unscheduled cold action {task.id}")
        if not raw:
            raise RuntimeError(f"No exact solution at {task.id}, still pending")
        reason = None
        if raw.get("warning") == "ZERO_RANGE":
            if raw.get("game"):
                _check_game(table, task, {**raw, "warning": None})
            reason = "ZERO_RANGE"
        else:
            try:
                node, weight = self._read(table, task, raw)
                _check_node(table, task, node, self.nodes.get(task.parent), full=True)
                if weight < _CUTOFF:
                    reason = "BELOW_REACH"
            except (
                KeyError,
                IndexError,
                TypeError,
                StopIteration,
                OverflowError,
            ) as exc:
                raise ValueError(f"Malformed cold action at {task.id}") from exc
        if reason:
            if (table.tree, table.stacks, task.line + "-F") in self.index:
                raise ValueError(
                    f"Exclusion conflicts with a published fold at {task.id}"
                )
            self.rejected[task.id] = {"params": task.params, "reason": reason}
            return reason
        self.output[task.id] = self.nodes[task.id] = node
        self.index[task.path] = task.id
        try:
            # A newly inserted BB decision must permit an already published CO reply.
            list(self.panel(table))
        except BaseException:
            del self.output[task.id], self.nodes[task.id], self.index[task.path]
            raise
        return node
