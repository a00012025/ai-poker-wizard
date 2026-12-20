"""Extend published lesson trees using exact continuations in the local library."""

from src.study.nodes import extract


def candidates(node):
    line = node["line"][0]
    if not line:
        return
    actions = line.split("-")
    active, waiting = 8, 8
    for code in actions:
        if code == "F":
            active -= 1
        waiting = active - 1 if code.startswith("R") else waiting - 1
    for action in node["actions"]:
        code = action["code"]
        if not action["freq"] or code in ("F", "X"):
            continue
        count = active - 1 if code.startswith("R") else waiting - 1
        for i in range(count):
            yield line + "-" + code + "-F" * i


def expand(base, lookup, *, reserved=()):
    seen = set()
    work = []
    for key, node in base.items():
        if node["board"]:
            continue
        table = (node["gametype"], tuple(node["stacks"]))
        seen.add((table, node["line"][0]))
        if key not in reserved:
            work.append((key, table, node))
    for parent, table, node in work:
        if not node["line"][0].strip("F-") and node["actor"] != "SB":
            continue  # First-in responses come from the no-limp syllabus.
        mode, stacks = table
        for line in candidates(node):
            if (table, line) in seen:
                continue
            seen.add((table, line))
            params = {
                "gametype": mode,
                "depth": stacks[0] + 0.125,
                "preflop_actions": line,
            }
            if node["mode"] != "ChipEV":
                params["stacks"] = "-".join(str(d + 0.125) for d in stacks)
            solution = lookup(params)
            if (
                not solution
                or solution["warning"]
                or solution["game"].get("is_hand_spot_substitute") is not False
            ):
                continue
            child = extract(solution, params, parent)
            if (
                tuple(child["stacks"]) != stacks
                or not child["hands"]
                or len(child["actions"]) < 2
            ):
                continue
            key = f"x-{mode}-{stacks[0]}-{line}"
            yield key, child
            work.append((key, table, child))
