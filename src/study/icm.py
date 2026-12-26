"""Final table configurations and matched pressure paths through a regular MTT."""

from math import isfinite

from src.hands.position_constants import POSITION_ORDER
from src.post_session.pressure import icm_pressure
from src.post_session.solution_search import mode_stacks_bb

TRACKS = {
    (30,) * 8: "equal",
    (22, 26, 28, 38, 24, 32, 36, 34): "near",
    (45, 50, 35, 25, 40, 20, 10, 15): "far",
}


def configuration(family, mode):
    info = family["info"]
    stacks = list(mode_stacks_bb(family, mode).values())
    return {
        "id": "t" + str(mode["id"]),
        "stage": family["name"].split("PT", 1)[1],
        "field": info["tournament_players"],
        "remaining": info["players_remaining"],
        "shape": mode["info"]["stacks_type"],
        "stacks": stacks,
        "track": TRACKS.get(tuple(stacks))
        if info["tournament_players"] == 1000
        else None,
        "bf": [None] * 64,
        "rp": [None] * 64,
        "lines": {},
    }


def configurations(catalog, *, include_ids=()):
    chosen = []
    for family in catalog:
        name = family["name"]
        if not (
            name.startswith("MTTGeneral_ICM8m1000PT")
            or name == "MTTGeneral_ICM8m200PTFT"
        ):
            continue
        for mode in family["game_modes"]:
            if not mode.get("is_subscribed") or mode["info"].get("hidden"):
                continue
            table = configuration(family, mode)
            if table["stage"] == "FT" or table["track"] or table["id"] in include_ids:
                chosen.append((table, family, mode))
    return sorted(
        chosen,
        key=lambda row: (not row[0]["track"], row[0]["remaining"], -row[0]["field"]),
    )


def outside_stacks(table, mode):
    """Remove each seated player once from the pre-ante field."""
    seats = list(map(float, mode["stacks"]))
    outside = list(map(float, mode["info"]["all_stacks"]))
    if (
        len(outside) != table["remaining"] or len(outside) <= len(seats)
        or not all(isfinite(s) and s > 0 for s in outside)
    ):
        raise ValueError(f"Missing field count or stacks at {table['id']}")
    for stack in seats:
        if stack not in outside:
            raise ValueError(f"Seat missing from field at {table['id']}")
        outside.remove(stack)
    return outside


def bubble_fields(catalog, ids):
    """Compare the other tables without silently treating tied stacks as shorter.

    all_stacks includes our eight seats before antes. A 4bb stack on our
    diagrams starts with 4.125bb and folds its big blind with 3bb remaining.
    """
    result = {}
    schedules = set()
    for table, family, mode in configurations(catalog, include_ids=ids):
        key = table["id"]
        if key not in ids:
            continue
        info = family["info"]
        schedule = info["tournament_data"]["tournament_structure"]["id"]
        ante = float(info["ante"])
        if not schedule or key in result or table["field"] != 1000 or ante != .125:
            raise ValueError(f"Unexpected tournament structure at {key}")
        schedules.add(schedule)
        seats = list(map(float, mode["stacks"]))
        outside = outside_stacks(table, mode)
        result[key] = {
            "stacks": table["stacks"],
            "outside": len(outside),
            "shortest": sorted(outside)[:5],
            "shorter": [sum(s < stack for s in outside) for stack in seats],
            "underThree": sum(s < 3 for s in outside),
        }
    if len(schedules) != 1 or result.keys() != set(ids):
        raise ValueError("Missing table or mixed payout schedules")
    return result


def table_summary(table, data, family, mode):
    summary = icm_pressure(data, family, mode)
    if summary["status"] not in ("ok", "partial"):
        raise ValueError((table["id"], summary["status"]))
    bf, rp = [None] * 64, [None] * 64
    for item in summary["matrix"]:
        i = 8 * POSITION_ORDER.index(item["hero"]) + POSITION_ORDER.index(
            item["villain"]
        )
        bf[i] = round(item["bubble_factor"], 5)
        rp[i] = round(item["risk_premium"], 6)
    return {**table, "bf": bf, "rp": rp}


def prefix(table):
    return {
        ("equal", 8): "ift",
        ("equal", 152): "i15",
        ("equal", 250): "i25",
        ("near", 250): "i25a",
    }.get((table["track"], table["remaining"]), table["id"])


def openings(node):
    from src.study.lines import raise_code

    code = raise_code(node["actions"])
    if code:
        yield "", code
    for action in node["actions"]:
        if action["jam"] and action["freq"] >= 0.001 and action["code"].startswith("R"):
            yield "-jam", action["code"]


def strategy_tables(tables):
    def priority(t):
        return (
            t["stage"] != "FT",
            t["remaining"] not in (152, 160, 180),
            not t["track"],
            t["remaining"],
        )

    for t in sorted(tables, key=priority):
        if (
            t["track"]
            or t["stage"] == "FT"
            and t["field"] == 1000
            and (t["shape"] == "SYMMETRIC" or t["stacks"][5] == 20)
        ):
            yield t


def tournament_spots(tables, base, fetch):
    from src.study.depths import permits_open
    from src.study.lines import hu_path
    from src.study.nodes import extract

    seen = {
        (v["gametype"], tuple(v["stacks"]), v["line"][0]): k
        for k, v in base.items()
        if not v["board"]
    }
    for t in strategy_tables(tables):
        stacks = t["stacks"]
        tree = {
            "gametype": t.get(
                "gametype", f"MTTGeneral_ICM8m{t['field']}PT{t['stage']}"
            ),
            "depth": stacks[0] + 0.125,
            "stacks": "-".join(str(v + 0.125) for v in stacks),
        }

        def add(
            label, line, parent, actor, *, first=False, t=t, tree=tree, stacks=stacks
        ):
            key = prefix(t) + "-" + label
            index = (tree["gametype"], tuple(stacks), line)
            if index in seen:
                return seen[index]
            params = {**tree, "preflop_actions": line}
            solution = fetch(**params)
            if not solution or solution["warning"] == "ZERO_RANGE":
                return None
            n = extract(solution, params, parent)
            if n["actor"] != actor or n["stacks"] != stacks or key in base:
                raise ValueError((key, line))
            if first and actor != "SB" and not permits_open(n["actions"]):
                return None
            if not n["hands"]:
                return None
            seen[index] = key
            base[key] = n
            yield key, n
            return key

        previous = None
        for i, seat in enumerate(POSITION_ORDER[:-1]):
            line = "-".join(["F"] * i)
            root = yield from add(seat, line, previous, seat, first=True)
            previous = root
            if not root:
                continue
            for suffix, code in openings(base[root]):
                path = hu_path(seat, "BB", [code])
                response = yield from add("BB-" + seat + suffix, path, root, "BB")
                if not response or suffix or seat != "BTN":
                    continue
                for variant, raise_size in openings(base[response]):
                    path3 = hu_path(seat, "BB", [code, raise_size])
                    facing = yield from add("BTN-BB3" + variant, path3, response, seat)
                    if not facing or variant or t["stage"] != "FT":
                        continue
                    for tag, size in openings(base[facing]):
                        yield from add(
                            "BB-BTN4" + tag, path3 + "-" + size, facing, "BB"
                        )
            if seat == "SB" and any(
                a["code"] == "C" and a["freq"] for a in base[root]["actions"]
            ):
                yield from add("BB-limp", line + "-C", root, "BB")


def benchmarks(tables, catalog):
    family = next(g for g in catalog if g["name"] == "MTTGeneral_8m")
    exact = {
        tuple(mode_stacks_bb(family, m).values())
        for m in family["game_modes"]
        if m.get("is_subscribed") and not m["info"].get("hidden")
    }
    for t in strategy_tables(tables):
        if (
            t["stage"] == "FT"
            and tuple(t["stacks"]) in exact
            and t["shape"] != "SYMMETRIC"
        ):
            yield {**t, "gametype": family["name"], "id": "s" + t["id"][1:]}
