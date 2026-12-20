"""Append reach, strategy and EV to legacy final-table openings without drift."""

from dataclasses import replace
import json

from src.study.field_tables import (
    FieldQueue,
    _check_opening_details,
    _invalid,
    _unavailable,
)
from src.study.nodes import extract


def openings(tables, base):
    """Resolve published IDs through the same exact routes as the live planner."""
    queue = FieldQueue([t for t in tables if t.group == "ft"], base)
    if not queue.tables:
        raise ValueError("No exact matched final tables")
    for task in queue._tasks("ft", False):
        key = queue.routes.get(task.path)
        if key is None:
            continue
        node = base[key]
        if len(node["hands"]) >= sum(bool(w) for w in node["mass"]):
            _check_opening_details(key, node)
            continue
        yield replace(task, id=key)


def _exact(value):
    # The source may put mass before costs or vice versa. Ignore map ordering
    # for comparison only. JSON also distinguishes -0.0 from 0.0 and False.
    return json.dumps(value, allow_nan=False, sort_keys=True, separators=(",", ":"))


def verified(task, old, full):
    """Also recheck a saved replay against the current source on every restart."""
    key = task.id
    reason = _invalid(task, full)
    if reason:
        raise ValueError(f"{key}: {reason}")
    _check_opening_details(key, full)
    return merge_details(key, old, full)


def merge_details(key, old, full):
    """Require an identical prior export including the full set of published rows."""
    if old.keys() != full.keys():
        raise ValueError(f"{key}: solver fields changed")
    for name, prior in old.items():
        if name != "hands":
            if _exact(prior) != _exact(full[name]):
                raise ValueError(f"{key}: changed {name}")
            continue
        for hand, row in prior.items():
            if hand not in full["hands"] or _exact(row) != _exact(full["hands"][hand]):
                raise ValueError(f"{key}: changed {hand}")
    # The original values and insertion order survive all the way to disk.
    added = {
        hand: row for hand, row in full["hands"].items() if hand not in old["hands"]
    }
    return {**old, "hands": {**old["hands"], **added}}


def expand(task, old, raw):
    reason = _unavailable(task, raw)
    if reason:
        raise ValueError(f"{task.id}: {reason}")
    full = extract(raw, task.params, task.parent, complete_first_in=True)
    return verified(task, old, full)
