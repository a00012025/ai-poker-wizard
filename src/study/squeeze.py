"""Three-player preflop paths with a cold caller and one squeeze candidate."""

from itertools import combinations

from src.hands.position_constants import POSITION_ORDER
from src.study.branches import MULTI
from src.study.jam_pressure import enrich, task_for
from src.study.lines import hu_path, raise_code
from src.study.nodes import extract

SPOTS = [
    ("LJ", "HJ", "BTN"),
    ("CO", "BTN", "SB"),
    ("CO", "BTN", "BB"),
    ("BTN", "SB", "BB"),
    ("UTG+1", "CO", "BB"),
]


def squeeze_path(start, caller, actor, code=None):
    i, j = POSITION_ORDER.index(caller), POSITION_ORDER.index(actor)
    path = [start, "C"] + ["F"] * (j - i - 1)
    if code:
        path += [code] + ["F"] * (7 - j)
    return "-".join(path)


def _line(nodes, fetch, tree, prefix, parent, initial, spot, *, expanded):
    opener, caller, actor = spot

    def add(key, line, seat, previous):
        params = dict(tree, preflop_actions=line)
        result = fetch(**params)
        if key in expanded:
            prior = expanded[key]
            if prior["parent"] != previous or task_for(key, prior).params != params:
                raise ValueError(f"Changed squeeze path at {key}")
            node = enrich(key, prior, result)
        else:
            node = extract(result, params, previous)
        if node["actor"] != seat:
            raise ValueError(f"Wrong actor at {key}")
        nodes[key] = node
        return node

    if not any(a["code"] == "C" and a["freq"] > 0 for a in initial["actions"]):
        return
    start = initial["line"][0]
    key = "-".join([prefix, *spot])
    root = add(key, squeeze_path(start, caller, actor), actor, parent)
    if spot not in SPOTS:
        return
    for action in root["actions"]:
        code = action["code"]
        if not code.startswith("R") or action["freq"] < 0.0005:
            continue
        label = key + ("-jam" if action["jam"] else "-raise")
        if not action["jam"] and code != raise_code(root["actions"]):
            continue
        line = squeeze_path(start, caller, actor, code)
        response = add(label, line, opener, key)
        if any(a["code"] == "F" and a["freq"] > 0 for a in response["actions"]):
            add(label + "-F", line + "-F", caller, label)


def expanded_multi(previous):
    """Legacy collectors must not truncate verified Multi Size hand details."""
    return {
        key: node
        for key, node in (previous or {}).items()
        if node["gametype"] in MULTI
        and len(node["hands"]) == sum(bool(w) for w in node["mass"])
    }


def build_squeeze(fetch, base, duels, *, previous=None):
    nodes = {}
    expanded = expanded_multi(previous)
    for depth in (30, 20, 50):
        spots = combinations(POSITION_ORDER, 3) if depth == 30 else SPOTS
        for spot in spots:
            parent = f"d{depth}-{spot[0]}-{spot[1]}-2"
            tree = {"gametype": duels[parent]["gametype"], "depth": depth + 0.125}
            _line(
                nodes,
                fetch,
                tree,
                f"sq{depth}",
                parent,
                duels[parent],
                spot,
                expanded=expanded,
            )
    for prefix in ("i25a", "p25"):
        spot = ("BTN", "SB", "BB")
        opener = prefix + "-BTN"
        root = base[opener]
        stacks = [str(n + 0.125) for n in root["stacks"]]
        tree = {
            "gametype": root["gametype"],
            "depth": stacks[0],
            "stacks": "-".join(stacks),
        }
        params = dict(
            tree, preflop_actions=hu_path(*spot[:2], [raise_code(root["actions"])])
        )
        parent = f"sq{prefix}-BTN-SB"
        nodes[parent] = extract(fetch(**params), params, opener)
        _line(
            nodes,
            fetch,
            tree,
            f"sq{prefix}",
            parent,
            nodes[parent],
            spot,
            expanded=expanded,
        )
    if missing := expanded.keys() - nodes.keys():
        raise ValueError(f"Missing expanded squeeze decisions: {sorted(missing)}")
    return nodes
