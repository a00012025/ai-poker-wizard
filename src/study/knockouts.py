"""Export only PKO preflop decisions with an exact regular-ICM counterpart."""

from math import isfinite

from src.hands.position_constants import POSITION_ORDER
from src.hands.preflop import replay_actors
from src.post_session.solution_search import _visible_modes
from src.study.depths import permits_open
from src.study.icm import configuration, tournament_spots

EQUAL_200 = {("START", 200, 100), ("BUBBLEMID", 33, 30), ("BUBBLEMID", 33, 20)}


def _table_key(table):
    return (
        table["field"],
        table["stage"],
        table["remaining"],
        table["track"],
        tuple(table["stacks"]),
    )


def configurations(catalog, regular):
    """Use the native seat order and stage, not stacks sorted by size or an average."""
    matches = {_table_key(row) for row in regular if row["track"]}
    selected = {}
    for family in catalog:
        info = family.get("info", {})
        field = info.get("tournament_players")
        kind = info.get("tournament_type")
        if (field, kind) not in {(1000, "pko"), (200, "pko"), (200, "regular")}:
            continue
        tag = "PKO" if kind == "pko" else ""
        if family["players"] != 8 or not family["name"].startswith(
            f"MTTGeneral_ICM{tag}8m{field}PT"
        ):
            continue
        for mode in _visible_modes(family):
            table = configuration(family, mode)
            if field == 200:
                if (
                    table["shape"] != "SYMMETRIC"
                    or len(set(table["stacks"])) != 1
                    or (table["stage"], table["remaining"], table["stacks"][0])
                    not in EQUAL_200
                ):
                    continue
                table["track"] = "equal"
            elif _table_key(table) not in matches:
                continue
            match = _table_key(table)
            pair = selected.setdefault(match, {})
            if kind in pair:
                raise ValueError(f"Ambiguous {kind} solution for {match}")
            pair[kind] = {
                **table,
                "mode": tag or "ICM",
                "id": "k" + str(mode["id"]) if tag else table["id"],
                "gametype": family["name"],
            }
    # The 1,000-entry controls already live in tournament.json. Collect both
    # formats for the 200-entry study only if both are visible in this catalog.
    return [
        table
        for pair in selected.values()
        for table in pair.values()
        if table["field"] == 1000 or len(pair) == 2
    ]


def _check_parent(key, node, base):
    actions = node["line"][0].split("-") if node["line"][0] else []
    actors = replay_actors([*actions, ""], POSITION_ORDER)
    if len(actors) != len(actions) + 1 or actors[-1] != node["actor"]:
        raise ValueError(f"Wrong PKO actor at {key}")
    if not actions:
        if node["parent"] is not None:
            raise ValueError(f"Unexpected parent for root {key}")
        return
    parent = base.get(node["parent"])
    if (
        not parent
        or parent["gametype"] != node["gametype"]
        or parent["stacks"] != node["stacks"]
    ):
        raise ValueError(f"Wrong PKO parent at {key}")
    prior = parent["line"][0].split("-") if parent["line"][0] else []
    delta = actions[len(prior) :]
    if (
        actions[: len(prior)] != prior
        or not delta
        or (delta[0] == "F" and len(delta) != 1)
        or any(code != "F" for code in delta[1:])
        or not any(a["code"] == delta[0] and a["freq"] > 0 for a in parent["actions"])
    ):
        raise ValueError(f"Unreachable PKO continuation at {key}")


def _check_open(key, line, actor, actions):
    if not line.strip("F-") and actor != "SB" and not permits_open(actions):
        raise ValueError(f"Unexpected {actor} limp tree at {key}")


def _validate(key, node, base, tables, bounties, routes):
    signature = (node["gametype"], tuple(node["stacks"]))
    table = tables.get(signature)
    if (
        not table
        or node["mode"] != table["mode"]
        or node["unit"] != "GTOW EV"
        or node["stage"] != table["stage"]
        or node["positions"] != POSITION_ORDER
        or node["actor"] not in POSITION_ORDER
        or node["depth"] != node["stacks"][POSITION_ORDER.index(node["actor"])]
        or node["board"]
        or node["street"] != "preflop"
        or node["line"][1:] != ["", ""]
        or not node["hands"]
        or len(node["actions"]) < 2
        or len(node["grid"]) != 169
        or len(node["mass"]) != 169
        or (key.startswith(("k", "t")) and not key.startswith(table["id"] + "-"))
    ):
        raise ValueError(f"Wrong PKO table at {key}")
    line = node["line"][0]
    if (signature, line) in routes:
        raise ValueError(f"Duplicate PKO decision at {key}")
    _check_open(key, line, node["actor"], node["actions"])
    _check_parent(key, node, base)
    values = node["bounties"]
    if node["mode"] == "ICM":
        if values != [None] * len(POSITION_ORDER):
            raise ValueError(f"Unexpected ICM bounty at {key}")
    elif (
        len(values) != len(POSITION_ORDER)
        or not all(
            isinstance(v, (int, float)) and isfinite(v) and v > 0 for v in values
        )
        or values != bounties.setdefault(signature, values)
    ):
        raise ValueError(f"Inconsistent bounty_in_bb at {key}")
    routes.add((signature, line))


def _unavailable_reply(base, params):
    # Both live passes returned no playable BB reply to this 0.0004% open.
    # Keep the empty result tied to its observed parent. Even the same action
    # at 500 remaining (0.0046%) has a real response and must be fetched.
    sb = base.get("k11587-SB")
    return (
        sb is not None
        and params["gametype"] == sb["gametype"]
        and params["preflop_actions"] == sb["line"][0] + "-R2"
        and params["stacks"] == "-".join(str(v + 0.125) for v in sb["stacks"])
        and any(a["code"] == "R2" and a["freq"] == 0.000004 for a in sb["actions"])
    )


def knockout_spots(tables, base, fetch):
    """Reuse published PKO nodes by exact gametype, stack sequence and line."""
    by_table = {(t["gametype"], tuple(t["stacks"])): t for t in tables}
    bounties = {}
    routes = set()
    for key, node in base.items():
        if node["mode"] == "PKO" or key.startswith(("k", "t")):
            _validate(key, node, base, by_table, bounties, routes)

    # The shared planner can skip a zero-range, limp or unreachable branch.
    # Our paired export must report that gap before requesting another node.
    pending = None

    def require_complete():
        if pending is not None:
            raise ValueError(f"Missing exact PKO solution at {pending}")

    def exact(**params):
        nonlocal pending
        require_complete()
        if _unavailable_reply(base, params):
            return None
        pending = params
        result = fetch(**params)
        if result and not result["warning"]:
            _check_open(
                params,
                params["preflop_actions"],
                result["game"]["active_position"],
                (row["action"] for row in result["action_solutions"]),
            )
        return result

    # The shared ICM planner aliases near/250 to i25a, a regular-MTT ID.
    # Keep the PKO series separate while retaining existing p25 decisions.
    plans = [{**t, "track": "pko-" + t["track"]} for t in tables]
    for key, node in tournament_spots(plans, base, exact):
        pending = None
        try:
            _validate(key, node, base, by_table, bounties, routes)
        except ValueError:
            del base[key]
            raise
        yield key, node
    require_complete()
