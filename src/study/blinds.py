"""Study the blind-vs-blind preflop branches not covered by ordinary opens."""

from src.study.nodes import extract

# Published syllabus. Other depths only compare first-in choices.
FIRST_IN = (2, 3, 4, 5, 6, 7, 8, 9, 12, 14, 17, 25, 35, 40, 60, 100)
TABLES = (
    "c8",
    "c9",
    "c10",
    "c12",
    "c14",
    "c17",
    "c20",
    "c25",
    "c30",
    "c50",
    "c80",
    "i25",
    "i15",
    "ift",
    "p25",
    "i25a",
)


def continuations(node):
    """Omit lines played under 0.1% locally."""
    length = len(node["line"][0].split("-"))
    for action in node["actions"]:
        code = action["code"]
        if action["freq"] >= 0.001 and (
            code.startswith("R") or (length == 6 and code == "C")
        ):
            yield code


def _checked(key, parent, actor, params, stacks, fetch, cache):
    result = cache.get(key)
    if result is None:
        result = extract(fetch(**params), params, parent)
    if (
        result["actor"] != actor
        or result["parent"] != parent
        or result["gametype"] != params["gametype"]
        or result["line"][0] != params["preflop_actions"]
        or result["stacks"] != stacks
    ):
        raise ValueError(key)
    return result


def build_blinds(base, fetch, cache):
    known = {(v["parent"], v["line"][0]): k for k, v in base.items() if not v["board"]}
    roots = {}
    for depth in FIRST_IN:
        table = f"c{depth}"
        key = table + "-SB"
        params = {
            "gametype": "MTTGeneral",
            "depth": depth + 0.125,
            "preflop_actions": "F-F-F-F-F-F",
        }
        roots[table] = _checked(key, None, "SB", params, [depth] * 8, fetch, cache)
        yield key, roots[table]
    for table in TABLES:
        root = table + "-SB"
        seat = roots[table] if table in roots else base[root]
        params = {"gametype": seat["gametype"], "depth": seat["stacks"][0] + 0.125}
        if seat["mode"] != "ChipEV":
            params["stacks"] = "-".join(str(d + 0.125) for d in seat["stacks"])
        queue = [(root, seat)]
        for parent, node in queue:
            # At 25bb stop after the small blind responds to the first raise.
            if table == "c25" and len(node["line"][0].split("-")) >= 8:
                continue
            for action in continuations(node):
                line = node["line"][0] + "-" + action
                path = line.split("-")[6:]
                if (parent, line) in known:
                    upstream = known[parent, line]
                    queue.append((upstream, base[upstream]))
                    continue
                key = "b" + table + "-" + "-".join(path)
                if parent == root and table in roots:
                    if action == "C":
                        key = table + "-BB-limp"
                    elif (action == "RAI") == (seat["depth"] <= 10):
                        key = table + "-BB-SB"
                request = dict(params, preflop_actions=line)
                actor = "BB" if node["actor"] == "SB" else "SB"
                result = _checked(
                    key, parent, actor, request, seat["stacks"], fetch, cache
                )
                yield key, result
                queue.append((key, result))
