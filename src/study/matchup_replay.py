"""Offline replay of paired, preflop-reachable, heads-up aggregate reports."""

from collections import Counter, defaultdict
from math import isfinite

from src.hands.position_constants import POSITION_ORDER
from src.post_session.aggregate_report import _flop_key, valid_selection
from src.study.flops import family, multiplicity
from src.study.lines import flop_pot, hu_path, raise_code
from src.study.matchups import DEPTH_TARGETS, collect, current_tree, order
from src.study.priced_replies import _money, _verify_menu

EXTRA_DEPTHS = (40, 60, 100, 25, 35, 17, 14, 12, 10, 6, 7, 8, 9)
POTS = ("SRP", "3bet", "4bet")


class InvalidReport(ValueError):
    """Only fixed diagnostics and worklist numbers may leave the private cache."""


def _require(condition, field):
    if not condition:
        raise InvalidReport(field)


def _route(line):
    return (line["depth"], line["opener"], line["defender"], line["pot"])


def _depth_callers(nodes):
    """Follow the main nonjam price through published decisions, wherever stored."""
    index = defaultdict(list)
    for node in nodes.values():
        if (
            node["mode"] == "ChipEV"
            and node["street"] == "preflop"
            and not node["board"]
        ):
            index[node["depth"], node["gametype"], node["line"][0]].append(node)
    for (op, df), pot in DEPTH_TARGETS.items():
        for depth in EXTRA_DEPTHS:
            node = nodes.get(f"c{depth}-{op}")
            if not node:
                continue
            raises = []
            for _ in range(POTS.index(pot) + 1):
                code = raise_code(node["actions"])
                if not code or float(code[1:]) >= depth:
                    break
                raises.append(code)
                path = hu_path(op, df, raises)
                matches = index[depth, node["gametype"], path]
                if not matches:
                    break
                _require(len(matches) == 1, "ambiguous preflop decision")
                node = matches[0]
            else:
                yield dict(node, opener=op, defender=df, against=len(raises) + 1)


def _paths(nodes, *, depth_examples=False):
    """Walk the published caller's actual parent chain back through each raise."""
    paths = {}
    callers = _depth_callers(nodes) if depth_examples else nodes.values()
    for caller in callers:
        if "against" not in caller or "RAI" in caller["line"][0]:
            continue
        if not any(
            a["code"] == "C" and a["freq"] > 0 and (not depth_examples or not a["jam"])
            for a in caller["actions"]
        ):
            continue
        op, df = caller["opener"], caller["defender"]
        depth, tree = caller["depth"], caller["gametype"]
        raises = [a for a in caller["line"][0].split("-") if a.startswith("R")]
        _require(
            1 <= len(raises) <= 3
            and caller["against"] == len(raises) + 1
            and POSITION_ORDER.index(op) < POSITION_ORDER.index(df)
            and current_tree(caller),
            "preflop tree",
        )
        path = hu_path(op, df, raises, call=True)
        pot = POTS[len(raises) - 1]
        line = dict(
            depth=depth,
            opener=op,
            defender=df,
            pot=pot,
            line=path,
            potBb=flop_pot(op, df, raises[-1]),
            gametype=tree,
        )
        parts = path.split("-")
        steps = [(i, a) for i, a in enumerate(parts) if a != "F"]
        node = caller
        for j in reversed(range(len(steps))):
            i, code = steps[j]
            _require(
                node
                and node["gametype"] == tree
                and node["mode"] == "ChipEV"
                and node["street"] == "preflop"
                and not node["board"]
                and node["positions"] == POSITION_ORDER
                and node["depth"] == depth
                and node["stacks"] == [depth] * 8
                and node["actor"] == (op, df)[j % 2]
                and node["line"] == ["-".join(parts[:i]), "", ""]
                and (code == "C" or raise_code(node["actions"]) == code),
                "preflop action or parent",
            )
            node = nodes.get(node["parent"])
        key = _route(line)
        _require(key not in paths, "ambiguous public report route")
        paths[key] = line
    return paths


def _schedule(jobs, base, nodes, *, depth_examples=False):
    old = {_route(line): i for i, line in enumerate(base)}
    paths = _paths(nodes, depth_examples=depth_examples)
    _require(len(old) == len(base), "duplicate base route")
    if depth_examples:
        # Independently numbered batch. Never reschedule or repair older reports.
        schedule = []
        for key, line in paths.items():
            if key not in old:
                schedule.append((line, None))
            else:
                _require(
                    all(base[old[key]][k] == v for k, v in line.items()),
                    "different base path",
                )
        return schedule
    new = paths.keys() - old.keys()
    repairs = []
    for i, row in enumerate(base):
        if row["ip"].get("status") != "incomplete":
            continue
        line = paths.get(_route(row))
        oop, ip = order(row["opener"], row["defender"])
        _require(
            line
            and all(row[k] == v for k, v in line.items())
            and row["oop"]["actor"] == oop
            and row["oop"].get("groups")
            and row["ip"] == {"actor": ip, "status": "incomplete"},
            "ineligible IP repair",
        )
        repairs.append((line, i))
    _require(len(jobs) == 2 * len(new) + len(repairs), "incomplete worklist")
    schedule = []
    for i in range(0, 2 * len(new), 2):
        key = _route(jobs[i][0])
        _require(key in new, "unexpected or duplicate worklist route")
        new.remove(key)
        schedule.append((paths[key], None))
    schedule.extend(repairs)
    return schedule


def _jobs(schedule):
    return [
        [line, role]
        for line, index in schedule
        for role in ((0, 1) if index is None else (1,))
    ]


def depth_worklist(base, nodes):
    """Plan a separate set of OOP and IP requests without touching a provider."""
    return _jobs(_schedule([], base, nodes, depth_examples=True))


def _table(raw, line, actor, seats):
    point = raw["game_point"]
    game = point["game"]
    _require(
        raw["custom_tree_id"] is None
        and point["custom_solution_id"] is None
        and point["is_node_locked"] is False
        and point["is_edited"] is False
        and point["forced_fold"] is False
        and point["merged_actions"] == []
        and point["preset_action_code"] == "X",
        "modified tree",
    )
    _require(
        game["active_position"] == actor
        and game["current_street"]["type"] == "FLOP"
        and _money(game["pot"]) == _money(line["potBb"])
        and valid_selection("", [game["board"]])
        and game["pot_odds"] is None,
        "flop, actor or pot",
    )
    roles = dict(zip(seats, ("OOP", "IP")))
    _require(
        len(raw["players"]) == 2
        and {p["position"] for p in raw["players"]} == set(roles)
        and [p["position"] for p in game["players"]] == POSITION_ORDER,
        "player count or positions",
    )
    for p in raw["players"]:
        _require(
            roles[p["position"]] == p["relative_position"]
            and p["is_hero"] is (p["position"] == actor),
            "report positions",
        )
    for p in game["players"]:
        pos = p["position"]
        _require(
            p["is_folded"] is (pos not in roles)
            and p["is_active"] is (pos == actor)
            and p["is_dealer"] is (pos == "BTN")
            and p["relative_postflop_position"] == roles.get(pos)
            and _money(p["stack"]) == _money(line["depth"] + 0.125)
            and p["hand"] is None
            and p["bounty"] is None
            and p["bounty_in_bb"] is None,
            "stack, active or folded seat",
        )
        if pos not in roles:
            paid = {"SB": 0.5, "BB": 1}.get(pos, 0)
            _require(
                _money(p["current_stack"]) == _money(line["depth"] - paid)
                and _money(p["chips_on_table"]) == 0,
                "dead money",
            )
    menu = point["available_actions"]
    node = dict(
        depth=line["depth"],
        street="flop",
        line=[line["line"], "", ""],
        pot=line["potBb"],
        equity=roles,
        actor=actor,
    )
    # Same prices, effective stack, next actor and street rules as per-board solutions.
    _verify_menu(node, dict(game=game, action_solutions=menu))
    codes = {a["action"]["code"] for a in menu}
    _require(
        len(codes) == len(menu)
        and len(codes) > 1
        and all(
            a["next_position"] == a["action"]["next_position"]
            and not a["selected"]
            and not a["is_solution_end"]
            for a in menu
        ),
        "action menu",
    )
    return codes


def _number(value):
    _require(
        type(value) in (float, int) and isfinite(value), "missing or nonfinite value"
    )
    return value


def _rows(raw, seats, codes):
    seen, board_weights = set(), Counter()
    actions, metrics = Counter(), Counter()
    for row in raw["solutions"]:
        board = row["name"]
        _require(valid_selection("", [board]) and row["ratio"] is None, "invalid flop")
        key = _flop_key(board)
        _require(key not in seen, "duplicate flop orbit")
        seen.add(key)
        weight = multiplicity(board)
        board_weights[family(board)] += weight
        frequencies = {
            a["action_code"]: _number(a["frequency"]) for a in row["action_solutions"]
        }
        _require(
            len(frequencies) == len(row["action_solutions"])
            and frequencies.keys() == codes
            and all(0 <= f <= 1 for f in frequencies.values())
            and abs(sum(frequencies.values()) - 1) <= len(codes) * 0.000005 + 1e-8,
            "board frequencies",
        )
        for code, f in frequencies.items():
            actions[code] += weight * f
        players = row["player_solutions"]
        _require(
            len(players) == 2 and {p["position"] for p in players} == set(seats),
            "board seats",
        )
        for p in players:
            for field in ("ev", "eq", "eqr"):
                metrics[p["position"], field] += weight * _number(p[field])
            _require(-1e-6 <= p["eq"] <= 1 + 1e-6, "invalid equity")
    _require(
        len(seen) == 1755
        and raw.get("solved_board_count") in (None, 1755)
        and raw.get("total_board_count") in (None, 1755)
        and len(board_weights) == 13
        and board_weights.total() == 22100,
        "incomplete flop space",
    )
    _require(
        raw["filtered_ratio"] == 1
        and raw["action_totals"] == raw["filtered_action_totals"]
        and raw["player_totals"] == raw["filtered_player_totals"]
        and len(raw["action_totals"]) == len(codes)
        and {a["action_code"] for a in raw["action_totals"]} == codes
        and len(raw["player_totals"]) == 2
        and {p["position"] for p in raw["player_totals"]} == set(seats),
        "filtered or partial report",
    )
    for a in raw["action_totals"]:
        # Body frequencies are rounded to five places, footer to six.
        expected = actions[a["action_code"]] / 22100
        _require(
            a["solved_action_count"] == 1755
            and abs(_number(a["frequency"]) - expected) <= 5.51e-6,
            "weighted action totals",
        )
    for p in raw["player_totals"]:
        for field in ("ev", "eq", "eqr"):
            actual = metrics[p["position"], field] / 22100
            _require(abs(_number(p[field]) - actual) < 1e-8, "weighted player totals")


class _Recording:
    def __init__(self, proof):
        self.proof = proof

    def fetch(self, owner, kind, params):
        _require(
            kind == "aggregated-report"
            and params == self.proof["params"]
            and type(self.proof["params"]["offset"]) is int,
            "request params",
        )
        return self.proof["response"]


def _side(line, checked, proof):
    seats = order(line["opener"], line["defender"])
    actor = seats[checked]
    _require(proof["line"] == line and proof["actor"] == actor, "line or actor")
    summary = collect(_Recording(proof), None, line, checked, actor)
    _require(
        summary == proof["result"] and summary.get("status") != "mismatch",
        "collect mismatch",
    )
    raw = proof["response"]
    if raw and (raw.get("game_point") or raw.get("status") == "done"):
        codes = _table(raw, line, actor, seats)
        if "groups" in summary:
            _rows(raw, seats, codes)
            _require(len(summary["groups"]) == 14, "missing family")
    return dict(actor=actor, **summary)


def replay(worklist, base, nodes, read, *, on_verified=None, depth_examples=False):
    """Verify even orphaned sides. A local callback may consume each verified raw side.

    A later proof can still fail. Persist nothing until replay returns successfully.
    """
    number = 0
    try:
        schedule = _schedule(worklist, base, nodes, depth_examples=depth_examples)
        _require(
            worklist == _jobs(schedule) and all(type(j[1]) is int for j in worklist),
            "worklist line or role",
        )
        result = list(base)
        pending = {}
        for line, existing in schedule:
            pair = dict(line) if existing is None else dict(base[existing])
            for k in ((0, 1) if existing is None else (1,)):
                number += 1
                proof = read(number)
                if proof is None:
                    pending[number] = "missing"
                    continue
                side = _side(line, k, proof)
                if "status" in side:
                    pending[number] = side["status"]
                else:
                    pair[("oop", "ip")[k]] = side
                    if on_verified is not None:
                        on_verified(dict(line), k, proof["response"])
            if existing is not None:
                result[existing] = pair
            elif "oop" in pair and "ip" in pair:
                result.append(pair)
        return result, pending
    except (
        KeyError,
        IndexError,
        TypeError,
        AttributeError,
        ArithmeticError,
        ValueError,
    ) as exc:
        detail = str(exc) if isinstance(exc, InvalidReport) else "invalid report data"
        raise InvalidReport(f"{number:03d} {detail}") from None


def check_previous(base, previous, current):
    """Permit backfilling a missing pair, never replacing any previously accepted values."""
    _require(len(previous) >= len(base), "shorter than the original report list")
    for i, row in enumerate(base):
        _require(previous[i] in (row, current[i]), "previously published value changed")
    additions = previous[len(base) :]
    keys = {_route(row) for row in additions}
    _require(
        additions == [r for r in current[len(base) :] if _route(r) in keys],
        "previous pair changed or no longer reproducible",
    )
