"""Eight-handed final-table actions and exact Single Size regular ChipEV controls."""

from dataclasses import dataclass, replace
from math import fsum, isclose, isfinite

from src.hands.position_constants import POSITION_ORDER
from src.solver.strategy import _CLASS_INDICES
from src.solver.tree_policy import SINGLE_SIZE_GAMETYPE
from src.study.branches import Branch, _actor
from src.study.cold_actions import (
    ColdQueue,
    State,
    _CUTOFF,
    _action_reach,
    _bb_option,
    _check_details,
    _check_game,
    _check_menu,
    _check_node,
    _conditional_option,
)
from src.study.depths import permits_open
from src.study.expand_tables import (
    Table,
    _exact,
    merge_details,
    prior_numbers,
    published_task,
)
from src.study.lines import hu_path
from src.study.open_defences import _full_range

SEATS = POSITION_ORDER[:-1]
KEY = {"UTG", "CO", "BTN", "SB"}
SCOPES = ("open", "key", "defend", "all", "return")


@dataclass(frozen=True)
class Match:
    icm: Table
    chip: Table | None
    shape: str


def _matrix(table):
    for name in ("bf", "rp"):
        values = table[name]
        if len(values) != 64 or any(
            v is not None if i % 9 == 0 else v is None or not isfinite(v)
            for i, v in enumerate(values)
        ):
            raise ValueError(f"Incomplete {name} at {table['id']}")


def pairings(catalogue, pressure):
    """Keep every pressure table. Never infer a control from a rotation or average."""
    by_path, ids = {}, set()
    for group in catalogue:
        for row in group["solutions"]:
            key = group["gametype"], tuple(row["stacks"])
            if key in by_path or row["id"] in ids:
                raise ValueError(f"Ambiguous exact table {row['id']}")
            ids.add(row["id"])
            by_path[key] = group, row
    result = []
    seen = set()
    for source in pressure:
        if source["stage"] != "FT":
            continue
        _matrix(source)
        tid, field, stacks = source["id"], source["field"], tuple(source["stacks"])
        tree = f"MTTGeneral_ICM8m{field}PTFT"
        if (
            tid in seen
            or field not in (200, 1000)
            or source["remaining"] != 8
            or len(stacks) != 8
            or any(not isfinite(d) or d <= 0 for d in stacks)
            or (tree, stacks) not in by_path
        ):
            raise ValueError(f"Invalid pressure source {tid}")
        seen.add(tid)
        group, row = by_path[tree, stacks]
        if (
            f"t{row['id']}" != tid
            or row["shape"] != source["shape"]
            or row.get("limps")
            or group["size"] != "single"
            or group["mode"] != "ICM"
            or group["field"] != field
            or group["remaining"] != 8
        ):
            raise ValueError(f"Wrong final table {tid}")
        icm = Table(row["id"], str(field), tree, stacks, "ICM", "FT")
        control = by_path.get((SINGLE_SIZE_GAMETYPE, stacks))
        chip = None
        if control:
            group, row = control
            if (
                group["mode"] != "ChipEV"
                or group["size"] != "single"
                or group["field"] is not None
                or group["remaining"] is not None
                or row.get("limps")
            ):
                raise ValueError(f"Incorrect control for {tid}")
            chip = Table(row["id"], "chip", SINGLE_SIZE_GAMETYPE, stacks, "ChipEV", "")
        result.append(Match(icm, chip, source["shape"]))
    return result


def select(matches, *, tables=(), fields=(), mode="both", matched=False, shapes=()):
    """Selections use ICM IDs even for a comparison restricted to ChipEV."""
    result = {}
    seen = set()
    for match in matches:
        icm, chip = match.icm, match.chip
        if (
            (tables and icm.id not in tables)
            or (fields and int(icm.tier) not in fields)
            or (shapes and match.shape not in shapes)
            or ((matched or mode == "chip") and not chip)
        ):
            continue
        seen.add(icm.id)
        if mode != "chip":
            result[icm.id] = icm
        if mode != "icm" and chip:
            result[chip.id] = chip
    if not result or set(tables or ()) - seen:
        raise ValueError("No matching final table for this selection")
    return list(result.values())


def _conditional(task, rows):
    # A few older FT solutions report BB's normalized action probabilities
    # after a limp, even for 32o with reach 0.9953. Require the whole source
    # to follow that convention. Never rescale a single hand to make it fit.
    return _bb_option(task.actor, task.line) and all(
        isclose(fsum(column), 1, abs_tol=1e-7) for column in zip(*rows, strict=True)
    )


def _offers(node):
    """Use actual investment to compare prices, native code for each solver route."""
    offers = {}
    for action in node["actions"]:
        code = action["code"]
        if not action["freq"] or code == "F":
            continue
        if code == "C" and node["actor"] == "SB":
            amount = 1
        elif code.startswith("R"):
            # The same 10bb SB shove is R10 in 17636 and RAI in 8026.
            amount = node["depth"] if code == "RAI" else float(code[1:])
        else:
            raise ValueError(f"Invalid first-in option for {node['actor']}")
        key = amount, action["jam"]
        if key in offers:
            raise ValueError(f"Ambiguous first-in price for {node['actor']}")
        offers[key] = code
    return offers


def _supported(node, prefix="R"):
    """Keep the native code, including numeric all-ins and small nonzero mixes."""
    for i, action in enumerate(node["actions"]):
        if (
            action["code"].startswith(prefix)
            and action["freq"]
            and any(row["freq"][i] for row in node["hands"].values())
        ):
            yield action


def _check_return_reach(task, node, prior):
    """Check the actor's last choice, including its incoming conditional range."""
    before = prior["line"][0]
    prefix = before + "-" if before else ""
    if (
        prior["actor"] != task.actor
        or not task.line.startswith(prefix)
        or not node["hands"]
        or node["hands"].keys() - prior["hands"].keys()
    ):
        raise ValueError(f"Invalid prior decision at {task.id}")
    code = task.line[len(prefix) :].split("-", 1)[0]
    for hand, expected in _action_reach(prior, code).items():
        combos = len(_CLASS_INDICES[hand])
        child = node["hands"].get(hand)
        # Same four-decimal rounding allowance as ColdQueue._ranges. A class
        # below the publication floor has neither a hand row nor a grid cell.
        if child is None:
            if expected < _CUTOFF + 0.00021:
                continue
        elif isclose(child["reach"] / combos, expected, abs_tol=0.00021):
            continue
        raise ValueError(f"Wrong prior reach for {hand} at {task.id}")


def _validate(table, task, node, parent, *, complete, prior=None):
    # FT opens include 2.1bb, 2.3bb, a raise just short of all in, or jam only.
    _check_node(table, task, node, parent, full=False, require_min_open=False)
    if complete:
        option = _bb_option(task.actor, task.line)
        if prior is not None:
            _check_return_reach(task, node, prior)
        elif not option:
            _full_range(task, node)
        elif len(node["hands"]) != 169:
            raise ValueError(f"Incomplete BB option at {task.id}")
        _check_details(task, node, conditional=_conditional_option(node))


class FinalQueue(ColdQueue):
    """FT openings, first defences and opt-in opener responses to a blind 3bet."""

    prefix = "ft-"

    def __init__(self, tables, base, *, published=()):
        super().__init__(tables, base)
        self._checked = set()
        self._published = set(published)
        self._original = base.keys() - self._published

    def _slot(self, t, name, line, prior, *, via=None):
        path = t.tree, t.stacks, line
        existing = self.index.get(path)
        route = f"{self.prefix}{t.id}-{name}".replace(".", "p")
        key = existing or route
        if existing in self._published and key != route:
            raise ValueError(f"Moved final-table decision {key}")
        if not existing and (key in self.nodes or key in self._original):
            raise ValueError(f"Conflicting FT identifier {key}")
        note = ""
        parent = None
        if prior:
            if prior.id not in self.nodes:
                return State(t, key, "blocked", note=prior.id)
            edge = line[len(prior.task.line) :].lstrip("-")
            active, note = self._edge(t, prior, edge)
            if not active:
                if existing:
                    raise ValueError(f"Invalid fold before {key}: {note}")
                return State(t, key, "unreachable", note=note)
            parent = prior.id
        if existing:
            node = self.nodes[key]
            if prior and (prior.task.line.strip("F-") or key in self._published):
                parents = {prior.id}
                # A lesson may link the opener back to the SB who raised.
                # _returns has already verified the intervening BB fold.
                # Native exports must keep that explicit BB parent.
                if via and key in self._original and prior.task.actor == "BB" and edge == "F":
                    parents.add(prior.task.parent)
                if node["parent"] not in parents:
                    raise ValueError(f"Wrong return parent at {key}")
            parent = self.nodes.get(node["parent"])
            task = published_task(t, key, node, parent)
            count = sum(bool(w) for w in node["mass"]) if via else 169
            complete = len(node["hands"]) == count
            if key not in self._checked:
                _validate(
                    t,
                    task,
                    node,
                    parent,
                    complete=complete,
                    prior=self.nodes.get(via),
                )
                self._checked.add(key)
            status = (
                "saved"
                if key in self.output
                else ("existing" if complete else "partial")
            )
        else:
            task = Branch(
                t.tier, parent, t.tree, t.stacks, line, _actor(line, t.stacks), key, (t.id,)
            )
            status = "unreachable" if key in self.rejected else "pending"
            note = self.rejected.get(key, note)
        return State(t, key, status, task, note, via)

    def _defend(self, roots, seat, *, key):
        if key and seat not in KEY:
            return
        root = roots[0]
        if root.id not in self.nodes:
            t = root.table
            yield (State(t, f"ft-{t.id}-{seat}-responses", "blocked", note=root.id),)
            return
        menus = [_offers(self.nodes[r.id]) for r in roots]
        for price in menus[0]:
            if any(price not in menu for menu in menus[1:]):
                continue
            for actor in POSITION_ORDER[POSITION_ORDER.index(seat) + 1 :]:
                if key and actor not in ("SB", "BB"):
                    continue
                yield tuple(
                    self._slot(
                        r.table,
                        f"{seat}-{actor}-{menu[price]}",
                        hu_path(seat, actor, [menu[price]]),
                        r,
                    )
                    for r, menu in zip(roots, menus, strict=True)
                )

    def _paired(self, scope, pairs, tables, openers, actors):
        """Yield adjacent decisions at a verified common price, including rare opens."""
        if scope not in ("key", "defend"):
            raise ValueError("Matching a price requires a first defence")
        emitted = set()
        for pair in pairs:
            if not pair.chip or pair.chip.stacks != pair.icm.stacks:
                raise ValueError("No exact ChipEV match")
            a = self.schedule(tables=[pair.icm.id])
            b = self.schedule(tables=[pair.chip.id])
            for seat, left, right in zip(SEATS, a, b, strict=True):
                if openers and seat not in openers:
                    continue
                roots = left, right
                if any(s.status not in ("saved", "existing") for s in roots):
                    continue
                for lines in self._defend(roots, seat, key=scope == "key"):
                    if any(s.status == "unreachable" for s in lines):
                        continue
                    if actors and lines[0].task.actor not in actors:
                        continue
                    for s in lines:
                        if any(row.id in self.rejected for row in lines):
                            break
                        if s.id not in emitted and (not tables or s.table.id in tables):
                            emitted.add(s.id)
                            yield s

    def _returns(self, blind, *, explicit=True):
        """Trace a non-jam opening, a blind raise and any intervening BB fold."""
        task = blind.task
        if (
            not task
            or task.actor not in ("SB", "BB")
            or not task.line.strip("F-")
            or (not explicit and _bb_option(task.actor, task.line))
            or blind.id not in self.nodes
        ):
            return
        t = blind.table
        codes = task.line.split("-")
        i = next(i for i, code in enumerate(codes) if code != "F")
        price = codes[i]
        key = self.index[t.tree, t.stacks, "-".join(codes[:i])]
        opening, defence = self.nodes[key], self.nodes[blind.id]
        if len(opening["hands"]) != 169 or len(defence["hands"]) != 169:
            return
        if not any(
            a["code"] == price and not a["jam"] for a in _supported(opening, price)
        ):
            return
        for action in _supported(defence):
            code = action["code"]
            name = f"{SEATS[i]}-{task.actor}-{price}-{code}"
            line = f"{task.line}-{code}"
            prior = blind
            if task.actor == "SB":
                # The BB's cold decision is a separate, explicit prerequisite.
                # Absence of a response must not be treated as a supported fold.
                prior = self._slot(t, f"{name}-BB", line, blind)
                yield prior
                bb = self.nodes.get(prior.id)
                if not bb or len(bb["hands"]) != 169 or not any(_supported(bb, "F")):
                    continue
                line += "-F"
                name += "-F"
            reply = self._slot(t, name, line, prior, via=key)
            if blind.note and not reply.note:
                reply = replace(reply, note=blind.note)
            yield reply

    def _selected_returns(self, tables, openers, actors, decisions):
        # This scope never fetches its prerequisites. Validate every requested
        # ID before yielding the first one, including exact native prices.
        selected = {}
        for blind in self.schedule(
            scope="defend",
            tables=tables,
            openers=openers,
            actors=["SB", "BB"] if decisions else ["BB"],
        ):
            # Blind isolation after a completion is opt-in, just like an SB
            # reraise. Default return batches keep their original BB 3bet scope.
            for row in self._returns(blind, explicit=bool(decisions)):
                if actors and row.task.actor not in actors:
                    continue
                if decisions:
                    if row.id in decisions:
                        selected[row.id] = row
                elif row.note and row.status in ("pending", "partial"):
                    yield replace(row, status="rare")
                else:
                    yield row
        if decisions:
            missing = set(decisions) - selected.keys()
            if missing:
                raise ValueError(
                    f"Unavailable blind return decisions: {sorted(missing)}"
                )
            for key in dict.fromkeys(decisions):
                yield selected[key]

    def _proofs(self, tables=()):
        """Replay descendants after their parents without widening public 'all'."""
        for state in self.schedule(scope="all", tables=tables):
            yield state
            yield from self._returns(state)

    def schedule(
        self,
        *,
        scope="open",
        tables=(),
        openers=(),
        actors=(),
        pairs=None,
        decisions=(),
    ):
        if scope not in SCOPES or (decisions and scope != "return"):
            raise ValueError("Invalid FT scope or decision filter")
        if pairs is not None:
            yield from self._paired(scope, pairs, tables, openers, actors)
            return
        if scope == "return":
            yield from self._selected_returns(tables, openers, actors, decisions)
            return
        for t in self.tables:
            if tables and t.id not in tables:
                continue
            prior = None
            for i, seat in enumerate(SEATS):
                prior = self._slot(t, seat, "-".join(["F"] * i), prior)
                if openers and seat not in openers:
                    continue
                if scope in ("all", "open") and (not actors or seat in actors):
                    yield prior
                if scope != "open":
                    for (state,) in self._defend((prior,), seat, key=scope == "key"):
                        if not actors or not state.task or state.task.actor in actors:
                            yield state

    def resolve(self, task, raw, *, replay=False):
        (tid,) = task.priority
        # An earlier batch may already be in the public source. Revalidate
        # that same proof on resume, but never request a complete node again.
        allowed = (
            ("partial", "pending", "existing") if replay else ("partial", "pending")
        )
        valid = next(
            (
                s
                for s in self._proofs(tables=[tid])
                if s.task == task and s.status in allowed
            ),
            None,
        )
        if not valid:
            raise ValueError(f"Unscheduled FT decision {task.id}")
        t, key = valid.table, task.id
        old = self.nodes.get(key)
        reason = None
        if not raw:
            raise ValueError(f"No exact solution at {key}")
        if raw.get("warning") == "ZERO_RANGE":
            if raw.get("game"):
                _check_game(t, task, {**raw, "warning": None})
            reason = "ZERO_RANGE"
        else:
            conditional = _conditional(
                task, [s["strategy"] for s in raw["action_solutions"]]
            )
            node, _ = self._read(t, task, raw, conditional=conditional)
            if (
                not task.line.strip("F-")
                and task.actor != "SB"
                and not permits_open(node["actions"])
            ):
                _check_menu(task, node)
                _check_details(task, node)
                reason = "LIMP"
            else:
                if old:
                    node = merge_details(key, old, prior_numbers(old, node))
                _validate(
                    t,
                    task,
                    node,
                    self.nodes.get(task.parent),
                    complete=True,
                    prior=self.nodes.get(valid.via),
                )
        if reason:
            if old:
                raise ValueError(
                    f"Published FT decision unavailable at {key}: {reason}"
                )
            self.rejected[key] = reason
            return reason
        self.nodes[key] = self.output[key] = node
        self.index[task.path] = key
        self._checked.add(key)
        try:
            # A new first defender can rule out a previously recorded fold.
            list(self._proofs(tables=[tid]))
        except Exception:
            self.output.pop(key)
            self._checked.discard(key)
            if old:
                self.nodes[key] = old
            else:
                self.nodes.pop(key)
                self.index.pop(task.path)
            raise
        return node

    def export(self):
        return {
            "new": {k: v for k, v in self.output.items() if k not in self._original},
            "expanded": {k: v for k, v in self.output.items() if k in self._original},
            "excluded": self.rejected,
        }

    def replay(self, records, previous, *, read):
        checked = set()
        published = set()
        for s in self._proofs():
            if s.id in self._published and s.status == "existing":
                published.add(s.id)
            if s.id not in records:
                continue
            record = read(records[s.id])
            if not s.task or s.task.params != record["params"]:
                raise ValueError(f"Stale replay at {s.id}")
            self.resolve(s.task, record["response"], replay=True)
            checked.add(s.id)
        if published != self._published:
            raise ValueError("Unreachable or incomplete published FT decision")
        if checked != records.keys():
            raise ValueError("Unknown or blocked final table replay")
        if previous is not None:
            current = self.export()
            if not isinstance(previous, dict) or previous.keys() != current.keys():
                raise ValueError("Unexpected FT checkpoint format")
            for group, rows in previous.items():
                if not isinstance(rows, dict):
                    raise TypeError("Unexpected FT checkpoint group")
                for key, node in rows.items():
                    if key not in current[group] or _exact(
                        current[group][key]
                    ) != _exact(node):
                        raise ValueError(
                            f"Staged export no longer matches replay at {key}"
                        )
