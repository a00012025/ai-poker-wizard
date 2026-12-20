"""Pair an uncalled 3bet jam with the opener's final decision, with no flats."""

from math import fsum, isfinite

from src.hands.position_constants import POSITION_ORDER
from src.study.branches import Branch, MULTI
from src.study.expand_tables import merge_details
from src.study.nodes import extract, examples


def pairs(base):
    for target, call in base.items():
        if (
            call["board"] or call["gametype"] not in MULTI
            or call["mode"] != "ChipEV" or len(set(call["stacks"])) != 1
            or [a["code"] for a in call["actions"]] != ["F", "C"]
        ):
            continue
        source = call["parent"]
        defense = base.get(source)
        if (
            not defense or defense["board"]
            or defense["gametype"] != call["gametype"]
            or defense["stacks"] != call["stacks"]
        ):
            continue
        # In the first round every intervening seat must have folded.
        line = defense["line"][0].split("-")
        opener = POSITION_ORDER.index(call["actor"])
        responder = POSITION_ORDER.index(defense["actor"])
        if len(line) != responder or opener >= responder:
            continue
        price = line[opener]
        if (
            not price.startswith("R") or price == "RAI"
            or float(price[1:]) >= call["depth"]
            or any(c != "F" for i, c in enumerate(line) if i != opener)
        ):
            continue
        for a in defense["actions"]:
            if not (a["jam"] and a["code"].startswith("R") and a["freq"] > 0):
                continue
            rest = ["F"] * (len(POSITION_ORDER) - responder - 1)
            if call["line"] == ["-".join([*line, a["code"], *rest]), "", ""]:
                yield source, target


def task_for(key, node):
    return Branch(
        "threebet", node["parent"], node["gametype"], tuple(node["stacks"]),
        node["line"][0], node["actor"], key, (),
    )


def cold_blinds(queue):
    """The AJo exercise needs both blinds still behind the BTN and BB behind SB."""
    for task in queue.pending(["cold"]):
        parent = queue.nodes[task.parent]
        if (
            task.stacks == (30,) * 8 and task.tree == "MTTGeneral"
            and parent["actor"] in ("BTN", "SB")
            and task.actor in ("SB", "BB")
            and parent["line"][0].split("-")[4:5] == ["R2.1"]
            and [a for a in task.line.split("-") if a != "F"] == ["R2.1", "RAI"]
        ):
            yield task


def _prior_numbers(old, current):
    """Use the published representation of equal numbers, never boolean flags."""
    if type(old) is int and type(current) is float and old == current:
        return old
    if isinstance(old, dict) and isinstance(current, dict):
        return {k: _prior_numbers(old.get(k), v) for k, v in current.items()}
    if isinstance(old, list) and isinstance(current, list) and len(old) == len(current):
        return [_prior_numbers(a, b) for a, b in zip(old, current, strict=True)]
    return current


def enrich(key, old, raw):
    if (
        old["board"] or old["gametype"] not in MULTI or len(set(old["stacks"])) != 1
        or raw.get("warning") or raw["game"]["is_hand_spot_substitute"] is not False
    ):
        raise ValueError(f"Inexact preflop source at {key}")
    try:
        full = extract(raw, task_for(key, old).params, old["parent"])
        full["hands"] = examples(raw, full["actor"], complete=True)
    except (KeyError, TypeError, IndexError, OverflowError) as exc:
        raise ValueError(f"Invalid preflop response at {key}") from exc
    for hand, row in full["hands"].items():
        values = row["freq"]
        if (
            not all(0 <= f <= 1 for f in values)
            or abs(fsum(values) - 1) > len(values) * 0.000005 + 1e-9
            or not all(map(isfinite, row["ev"]))
        ):
            raise ValueError(f"Invalid preflop data at {key} {hand}")
    if len(full["hands"]) != sum(bool(weight) for weight in full["mass"]):
        raise ValueError(f"Missing preflop rows at {key}")
    # Earlier exports stored exact whole blinds as integers and attached
    # presentation fields. Preserve both without normalizing changed numbers.
    full = _prior_numbers(old, full)
    for name in ("opener", "defender", "against"):
        if name in old:
            full[name] = old[name]
    return merge_details(key, old, full)
