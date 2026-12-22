"""Offline IP study only on flops where the earlier player can check.

This supplement is never a replacement for an unconditional report. All IP
rates, equities and EVs use the returned physical flops, without weighting
by the prior player's check frequency. We publish nothing for a path if any
omitted orbit lacks a certified zero-frequency OOP check.

The group fields ``n`` (orbits) and ``count`` (physical flops) refer only
to returned rows. EQ and betting rates use percent, except ``actions.freq``
which is the original OOP frequency in [0, 1]. EV and wagers use bb.
"""

from decimal import Decimal
from itertools import combinations_with_replacement
from math import fsum, isclose

from src.post_session.aggregate_report import _flop_key, report_view
from src.solver.strategy import _player_info
from src.study.course import postflop_params
from src.study.deals import _point as verify_deal
from src.study.equity import _legal_combos
from src.study.family_points import _point, verify_point
from src.study.flops import RANKS, family, multiplicity
from src.study.matchup_replay import (
    _number,
    _require,
    verified_rows,
    verified_schedule,
    verify_header,
    verify_seats,
)
from src.study.matchups import compact, report_url, summarize_report
from src.study.priced_replies import _verify_menu, _weights


def _orbits():
    """Use the report's suit convention to request each *exact* stored board."""
    catalog = {}
    for a, b, c in combinations_with_replacement(reversed(RANKS), 3):
        if a == c:
            patterns = ("hdc",)
        elif a == b:
            patterns = ("hdh", "dch")
        elif b == c:
            patterns = ("hhd", "hdc")
        else:
            patterns = ("hhh", "hhd", "hdh", "dhh", "hdc")
        for x, y, z in patterns:
            board = a + x + b + y + c + z
            catalog[_flop_key(board)] = board
    _require(
        len(catalog) == 1755 and sum(map(multiplicity, catalog.values())) == 22100,
        "invalid orbit catalogue",
    )
    return catalog


def _bets(raw, actor, board):
    """Use every positive reach, including holdings below the display cutoff."""
    ranges = {}
    for player in raw["players_info"]:
        hands = list(_legal_combos(player, board))
        _require(
            isclose(
                fsum(w for _, _, w, _ in hands),
                _number(player["total_combos"]),
                rel_tol=1e-6,
            ),
            "inconsistent range mass",
        )
        ranges[player["player"]["position"]] = hands
    hands = ranges[actor]
    bets = []
    for row in raw["action_solutions"]:
        _require(row.get("tournament_evs_converter") is None, "non-ChipEV action")
        action = row["action"]
        share, combos = row["total_frequency"], _number(row["total_combos"])
        strategy = row["strategy"]
        if action["code"] == "X":
            _require(
                combos == share == 0 and all(strategy[i] == 0 for i, *_ in hands),
                "positive or uncertain check",
            )
            continue
        mass = fsum(w * strategy[i] for i, _, w, _ in hands)
        # The solver reports floating-point combo totals. A true zero must
        # still match exactly, including on very low-reach actions.
        _require(isclose(mass, combos, rel_tol=1e-6), "inconsistent bet mass")
        if share > 0:
            bets.append(
                {"bb": float(action["betsize"]), "jam": action["allin"], "freq": share}
            )
    _require(bets, "missing wagers")
    return bets


def _excluded(line, seats, board, load):
    actor = seats[0]
    source = {
        "mode": "ChipEV",
        "gametype": line["gametype"],
        "depth": line["depth"],
        "pot": line["potBb"],
        "street": "flop",
        "line": [line["line"], "", ""],
        "parent": None,
        "equity": dict.fromkeys(seats),
    }
    point = _point({}, "first", source, board, False)
    raw = load(**postflop_params(point.node))
    if raw is None:
        raise FileNotFoundError
    _require(
        raw["warning"] is None
        and raw["hands_locked"] is None
        and raw["hand_solve"] is None
        and raw.get("custom_tree_id") is None
        and raw.get("status", "done") == "done",
        "altered or unverified point",
    )
    node = verify_point(point, raw)
    verify_seats(raw["game"], line, actor, seats)
    _verify_menu(node, raw)
    _weights(raw)
    verify_deal(node, raw)
    return {
        "board": board,
        "family": point.family,
        "count": multiplicity(board),
        "eq": round(100 * _player_info(raw, actor)["total_eq"], 2),
        "actions": _bets(raw, actor, board),
        "url": node["url"],
    }


def _diagnostics(rows, seats):
    """Keep reported EQs unchanged. Exactly one percentage point is in bounds."""
    over, worst, largest = [], None, 0
    for row in rows:
        eq = {p["position"]: Decimal(str(p["eq"])) * 100 for p in row["players"]}
        total = sum(eq.values())
        deviation = abs(total - 100)
        if deviation <= largest:
            continue
        result = {
            "board": row["board"],
            "family": family(row["board"]),
            "sum": float(total),
            "oop": float(eq[seats[0]]),
            "ip": float(eq[seats[1]]),
        }
        if deviation > 1:
            over.append(result)
        else:
            worst, largest = result, deviation
    return {"overOne": over, "maxOther": worst}


def _scope(line, proof, load, catalog):
    side, seats, codes = verify_header(line, 1, proof)
    raw = proof["response"]
    _require(
        side.get("status") == "incomplete"
        and raw["status"] == "done"
        and raw.get("warning") is None
        and 0 < len(raw["solutions"]) < 1755,
        "not a completed partial report",
    )
    seen, count = verified_rows(raw, seats, codes)
    _require(seen < catalog.keys(), "unknown flop orbit")
    missing = sorted(catalog[key] for key in catalog.keys() - seen)
    omitted = [_excluded(line, seats, board, load) for board in missing]
    _require(
        count + sum(e["count"] for e in omitted) == 22100,
        "invalid coverage",
    )
    data = report_view(raw, "", None, None, {}, None, None, True, 0, len(seen))
    diagnostics = _diagnostics(data["rows"], seats)
    groups = summarize_report(
        line,
        side["actor"],
        data["rows"],
        exclude_examples={e["board"] for e in diagnostics["overOne"]},
    )
    _require(
        len(groups) == 14
        and groups["all"]["n"] == len(seen)
        and groups["all"]["count"] == count,
        "incomplete board view",
    )
    return {
        "line": line["line"],
        "gametype": line["gametype"],
        "actor": side["actor"],
        "oop": seats[0],
        "url": report_url(proof["params"], True),
        "excluded": omitted,
        "diagnostics": diagnostics,
        "groups": {
            k: dict(n=g["n"], count=g["count"], **compact(g)) for k, g in groups.items()
        },
    }


def supplement(worklist, base, nodes, read, load):
    """Keep original job numbers. Only incomplete 50bb IP repairs are eligible."""
    schedule = verified_schedule(worklist, base, nodes)
    catalog = _orbits()
    rows, pending = {}, {}
    number = 0
    for line, index in schedule:
        number += 2 if index is None else 1
        if index is None or line["depth"] != 50:
            continue
        key = "/".join(("50", line["pot"], line["opener"], line["defender"]))
        try:
            proof = read(number)
            if proof is None:
                raise FileNotFoundError
            rows[key] = _scope(line, proof, load, catalog)
        except FileNotFoundError:
            pending[number] = "missing"
        except (
            AttributeError,
            ArithmeticError,
            KeyError,
            IndexError,
            TypeError,
            ValueError,
        ):
            pending[number] = "unverified"
    _require(rows or pending, "no eligible IP repairs")
    return rows, pending
