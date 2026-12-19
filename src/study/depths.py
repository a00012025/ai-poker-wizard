"""No-limp first-in lessons, then first decisions against the open."""

from src.hands.position_constants import POSITION_ORDER
from src.solver.tree_policy import select_mtt_analysis_gametype
from src.study.lines import decision, raise_code
from src.study.nodes import extract


def permits_open(actions):
    return not any(a["code"] == "C" for a in actions)


def schedule(catalog):
    general = next(group for group in catalog if group["name"] == "MTTGeneral")
    return sorted(
        {
            int(float(row["depth"]))
            for row in general["game_modes"]
            if not row["stacks"]
            and row["depth"].endswith(".125")
            and 2 <= float(row["depth"]) < 101
        },
        key=lambda depth: (depth < 10, depth),
    )


def extend(nodes, depths, fetch, roots_only=False):
    for depth in depths:
        parent = None
        for i, pos in enumerate(POSITION_ORDER[:-2]):
            key = f"c{depth}-{pos}"
            if key not in nodes:
                tree = select_mtt_analysis_gametype(
                    "MTTGeneral", depth, first_in_position=pos
                )
                query = {
                    "gametype": tree,
                    "depth": depth + 0.125,
                    "preflop_actions": "-".join(["F"] * i),
                }
                seat = extract(fetch(**query), query, parent)
                if not permits_open(seat["actions"]):
                    yield key, None
                    break
                nodes[key] = seat
                yield key, seat
            parent = key
    if roots_only:
        return
    for depth in depths:
        for i, op in enumerate(POSITION_ORDER[:-2]):
            root = f"c{depth}-{op}"
            if root not in nodes:
                continue
            seat = nodes[root]
            codes = (
                [raise_code(seat["actions"])] if depth not in (20, 30, 50, 80) else []
            )
            codes.insert(
                0,
                next(
                    (a["code"] for a in seat["actions"] if a["jam"] and a["freq"] > 0),
                    None,
                ),
            )
            for code in filter(None, codes):
                for df in reversed(POSITION_ORDER[i + 1 :]):
                    added = {}
                    key, node = decision(
                        depth, op, df, [code], nodes, fetch, added, root
                    )
                    if key not in nodes:
                        nodes.update(added)
                        yield key, node
