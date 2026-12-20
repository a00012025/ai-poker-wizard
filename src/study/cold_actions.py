"""Matched SB defences and cold 3bet / squeeze decisions on native MTT tables."""

from dataclasses import dataclass
from math import fsum, isclose, isfinite

from src.gtow.solution_url import _root_solution_url, build_solution_url
from src.hands.position_constants import POSITION_ORDER
from src.hands.preflop import replay_actors
from src.solver.strategy import HAND_TO_169, _CLASS_INDICES, _player_info
from src.solver.tree_policy import SINGLE_SIZE_GAMETYPE
from src.study.branches import Branch, EMPTY, _actor, _validate
from src.study.depths import permits_open
from src.study.expand_tables import merge_details, prior_numbers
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
TIERS = ("core", "250", "160", "ft")
EQUAL = (30,) * 8
NEAR = (22, 26, 28, 38, 24, 32, 36, 34)
FAR = (45, 50, 35, 25, 40, 20, 10, 15)
_STAGES = {152: "BUBBLE152PT", 250: "PCT25", 160: "BUBBLE160PT", 8: "FT"}
# Conditional edge weights and the per-hand display threshold are independent.
_CUTOFF = 0.005


@dataclass(frozen=True)
class Table:
    id: int
    tier: str
    tree: str
    stacks: tuple
    mode: str
    stage: str


def tables(catalogue):
    """Join the public catalogue by exact seat order, keeping native Single Size."""
    index = {}
    for group in catalogue:
        for row in group["solutions"]:
            index.setdefault((group["gametype"], tuple(row["stacks"])), []).append(
                (group, row)
            )
    result = []
    for left, tier in zip(_STAGES, TIERS, strict=True):
        for stacks in (NEAR, FAR, EQUAL):
            modes = ["ICM"]
            if tier == "core":
                modes.insert(0, "ChipEV")
            if stacks != EQUAL and not (left == 250 and stacks == FAR):
                modes.append("PKO")
            for mode in modes:
                chip = mode == "ChipEV"
                stage = "" if chip else _STAGES[left]
                tree = (
                    SINGLE_SIZE_GAMETYPE
                    if chip
                    else (
                        "MTTGeneral_ICM"
                        + ("PKO" if mode == "PKO" else "")
                        + "8m1000PT"
                        + stage
                    )
                )
                matches = index.get((tree, stacks), [])
                if len(matches) != 1:
                    raise ValueError(f"Missing or ambiguous {mode} table at {tier}")
                group, row = matches[0]
                if (
                    group["mode"] != mode
                    or group["size"] != "single"
                    or group["field"] != (None if chip else 1000)
                    or group["remaining"] != (None if chip else left)
                    or row.get("limps")
                ):
                    raise ValueError(f"Incorrect catalogue entry {row['id']}")
                result.append(Table(row["id"], tier, tree, stacks, mode, stage))
    if len({t.id for t in result}) != len(result):
        raise ValueError("Duplicate catalogue IDs")
    return result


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
    for opener in ("CO", "UTG", "BTN"):
        if opener == "CO" and table.tier == "core":
            yield "CO-SB", "CO-BTN", "F"
        else:
            middle = 5 - POSITION_ORDER.index(opener)
            yield opener + "-SB", opener, "R2" + "-F" * middle
        yield opener + "-BB", opener + "-SB", "*"
        yield opener + "-back", opener + "-BB", "F"


def _price(source):
    # A near-all-in numeric sizing must retain its own code. A call that commits
    # the caller's entire stack is not an aggressive all-in.
    actions = source["actions"]
    normal = raise_code(actions)
    jams = [
        a for a in actions if a["jam"] and a["code"].startswith("R") and a["freq"] > 0
    ]
    # On the dispersed layout the 10bb SB's raise to 4 can be only 0.0004%.
    # Hold the actual investment fixed across ChipEV, ICM and PKO.
    if source["actor"] == "SB" and tuple(source["stacks"]) == FAR:
        return next((a["code"] for a in jams if a["code"] in ("R10", "RAI")), None)
    if normal:
        return normal
    return max(jams, key=lambda a: a["freq"])["code"] if jams else None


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


def _check_rows(task, raw):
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
        if weight >= _CUTOFF and not isclose(
            fsum(row["strategy"][i] for row in rows),
            1,
            abs_tol=len(rows) * 0.00005 + 1e-9,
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
            if a["jam"] is not True:
                raise ValueError(f"Incorrect shove at {task.id}")
        elif code.startswith("R"):
            value = float(code[1:])
            if not max(committed.values()) < value <= effective or a["jam"] is not (
                value == effective
            ):
                raise ValueError(f"Incorrect raise at {task.id}")
        elif code not in ("C", "F") or code == "F" and a["jam"]:
            raise ValueError(f"Illegal action at {task.id}")


def _check_details(task, node):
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
        if (
            not all(map(isfinite, hand["ev"]))
            or not all(0 <= f <= 1 for f in freq)
            or not isclose(fsum(freq), 1, abs_tol=len(freq) * 0.00005 + 1e-9)
            or not isclose(100 * hand["reach"], node["mass"][i], abs_tol=0.501)
            or not cell.isdigit()
            or int(cell) >= len(freq)
            or freq[int(cell)] < max(freq)
        ):
            raise ValueError(f"Invalid stored hand at {task.id} {name}")


def _check_node(table, task, node, parent, *, full):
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
        if task.actor in ("UTG", "CO", "BTN") and not any(
            a["code"] == "R2" and not a["jam"] and a["freq"] > 0
            for a in node["actions"]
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

    def __init__(self, tables, base, checkpoint=None, rejected=None):
        self.tables = tables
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

    def _step(self, table, name, prior, edge):
        opening = name in POSITION_ORDER
        key = f"f{table.id}-{name}" if opening else f"cold-{table.id}-{name}"
        if prior and prior.status == "unreachable":
            return State(table, key, "unreachable", note="unreachable parent")
        if prior and (not prior.task or prior.via and prior.via not in self.nodes):
            return State(table, key, "blocked", note=prior.id)
        source = self.nodes.get(prior.id) if prior else None
        before = prior.task.line if prior else ""
        if edge == "*":
            if source is None:
                return State(table, key, "blocked", note=prior.id)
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
            if name != "sq-CO" or self.nodes[old]["parent"] != prior.task.parent:
                raise ValueError(f"Different prior line for {old}")
            via = parent
            parent = prior.task.parent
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
                full=key in self.output,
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

    def _named_slots(self, table):
        known = {}
        for name, parent, edge in _slots(table):
            state = self._step(table, name, known.get(parent), edge)
            known[name] = state
            yield name, state

    def panel(self, table):
        for name, state in self._named_slots(table):
            if name not in POSITION_ORDER or (
                table.tree == SINGLE_SIZE_GAMETYPE and table.stacks == EQUAL
            ):
                yield state

    def panels(self, tables):
        """Project verified slots for the reader, including legacy first-in IDs."""
        panels = {}
        for table in tables:
            row = {
                name: state.id
                for name, state in self._named_slots(table)
                if state.status in ("existing", "saved")
                and (not state.via or state.via in self.nodes)
            }
            if row.keys() - set(POSITION_ORDER):
                panels[str(table.id)] = row
        return panels

    def states(self):
        states = [s for table in self.tables for s in self.panel(table)]
        terminal = {
            s.id for s in states if s.task and s.status in ("saved", "unreachable")
        }
        if terminal != self.output.keys() | self.rejected.keys():
            raise ValueError("Unreachable or unrecognised cold checkpoint")
        return states

    def _ranges(self, task, raw):
        # The solver reports only some opponents. For any included seat with
        # a prior decision, check all published class weights against that edge.
        tokens = task.line.split("-") if task.line else []
        actors = replay_actors(tokens, POSITION_ORDER)
        seen = set()
        for info in raw["players_info"]:
            pos = info["player"]["position"]
            if pos in seen or pos not in POSITION_ORDER or len(info["range"]) != 169:
                raise ValueError(f"Wrong preflop player at {task.id}")
            seen.add(pos)
            if pos not in actors:
                continue
            i = actors.index(pos)
            parent = self.index.get((task.tree, task.stacks, "-".join(tokens[:i])))
            if not parent:
                continue
            node = self.nodes[parent]
            index = next(
                j for j, a in enumerate(node["actions"]) if a["code"] == tokens[i]
            )
            for hand, row in node["hands"].items():
                weight = info["range"][HAND_TO_169[hand]]
                # Each selected player has made only one voluntary investment.
                if not isclose(weight, row["freq"][index], abs_tol=0.00021):
                    raise ValueError(f"Inconsistent {pos} reach at {task.id}")

    def legacy(self):
        """Include existing first-in seats and CO replies that skip BB's fold."""
        for table in self.tables:
            for _, state in self._named_slots(table):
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

    def _read(self, table, task, raw):
        _check_game(table, task, raw)
        weight = _check_rows(task, raw)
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
