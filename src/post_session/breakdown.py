"""Reach-weighted postflop groups and action composition at one solver node."""

from collections import defaultdict
from math import isfinite
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field, model_validator

from src.coach.ranges import as_float, normalize_category, players

BreakdownGroup = Literal["hand_category", "draw_category", "equity_bucket", "equity_bucket_advanced"]
_FIELDS = {
    "hand_category": "hand_categories",
    "draw_category": "draw_categories",
    "equity_bucket": "equity_buckets",
    "equity_bucket_advanced": "equity_buckets_advanced",
}


class BreakdownFilters(BaseModel):
    """Use returned category names. Match any name per dimension and all dimensions together."""

    model_config = ConfigDict(extra="forbid")
    hand_category: list[str] | None = Field(None, min_length=1, max_length=32)
    draw_category: list[str] | None = Field(None, min_length=1, max_length=32)
    equity_bucket: list[str] | None = Field(None, min_length=1, max_length=16)
    equity_bucket_advanced: list[str] | None = Field(None, min_length=1, max_length=16)
    min_equity: float = Field(0, ge=0, le=1)
    max_equity: float = Field(1, ge=0, le=1)

    @model_validator(mode="after")
    def ordered_bounds(self):
        if self.min_equity > self.max_equity:
            raise ValueError("min_equity exceeds max_equity")
        return self


def _number(value, *, fraction=False):
    value = as_float(value, None)
    if value is None or not isfinite(value):
        return None
    if fraction:
        # Solver float32 equity occasionally rounds just outside [0,1].
        if not -1e-6 <= value <= 1 + 1e-6:
            return None
        return min(1.0, max(0.0, value))
    return value


def _weighted_sum(values, indices, weights, *, fraction):
    if len(values) != 1326:
        return None
    total = 0.0
    for i in indices:
        value = _number(values[i], fraction=fraction)
        if value is None:
            return None
        total += weights[i] * value
    return total


def _metrics(groups, weights, player, pot):
    for name, indices in groups.items():
        combos = sum(weights[i] for i in indices)
        row = {"name": name, "combos": combos}
        for metric in ("eq", "ev"):
            values = player.get(f"hand_{metric}s") or []
            total = _weighted_sum(values, indices, weights, fraction=metric == "eq")
            row[metric] = total / combos if total is not None else None
        row["eqr"] = row["ev"] / (pot * row["eq"]) if pot and row["eq"] and row["ev"] is not None else None
        yield row


def _add_actions(rows, groups, weights, strategies):
    for code, strategy in strategies.items():
        masses = [_weighted_sum(strategy, groups[row["name"]], weights, fraction=True) for row in rows]
        if None in masses:
            return False
        total = sum(masses)
        for row, mass in zip(rows, masses):
            row["actions"][code] = {
                "combos": mass,
                "action_given_group": mass / row["combos"],
                "group_given_action": mass / total if total else None,
            }
    return True


def range_breakdown(solution: dict, position: str | None = None, group_by: BreakdownGroup = "hand_category",
                    action: str | None = None, filters: BreakdownFilters | None = None) -> dict:
    """Keep provider player totals distinct from the selected combo-weighted statistics."""
    game = solution.get("game") or {}
    if not game.get("board"):
        return {"status": "postflop_required"}
    actor = game.get("active_position")
    position = actor if position is None else position
    seats = players(solution)
    if position not in seats:
        return {"status": "invalid_position", "available_positions": list(seats)}
    if position != actor and action is not None:
        return {"status": "not_actor", "active_position": actor}
    if group_by not in _FIELDS:
        return {"status": "invalid_group"}
    player = seats[position]
    totals = [
        {"position": seat, **{k: _number(info.get(f"total_{k}")) for k in ("combos", "ev", "eq", "eqr")}}
        for seat, info in seats.items()
    ]
    result = {"position": position, "active_position": actor, "group_by": group_by, "players": totals,
              "ev_unit": "solver_native"}
    weights = [_number(w, fraction=True) for w in player.get("range") or []]
    if len(weights) != 1326 or None in weights:
        return result | {"status": "missing_data", "field": "range"}
    selected = [i for i, weight in enumerate(weights) if weight > 0]
    filters = filters or BreakdownFilters()
    if filters.min_equity > 0 or filters.max_equity < 1:
        eq = [_number(v, fraction=True) for v in player.get("hand_eqs") or []]
        if len(eq) != 1326 or any(eq[i] is None for i in selected):
            return result | {"status": "missing_data", "field": "hand_eqs"}
        selected = [i for i in selected if filters.min_equity <= eq[i] <= filters.max_equity]

    labels = {}
    for dimension, key in _FIELDS.items():
        requested = getattr(filters, dimension)
        if dimension != group_by and not requested:
            continue
        # Made hands and draws share board indices. Equity is relative to the player's opponents.
        source = player if dimension.startswith("equity") else solution
        categories = source.get(key + "_range") or []
        names = {r["index"]: normalize_category(r["name"]) for r in player.get(key) or []
                 if "index" in r and r.get("name")}
        if len(categories) != 1326 or not names or any(categories[i] not in names for i in selected):
            return result | {"status": "missing_data", "field": key}
        if requested:
            allowed = set(map(normalize_category, requested))
            if not allowed.issubset(names.values()):
                return result | {"status": "invalid_filter", "field": dimension,
                                 "available_names": list(names.values())}
            selected = [i for i in selected if names[categories[i]] in allowed]
        if dimension == group_by:
            labels = {i: names[categories[i]] for i in selected}
    if not selected:
        return result | {"status": "no_matches", "matched_combos": 0}
    groups = defaultdict(list)
    for i in selected:
        groups[labels[i]].append(i)
    rows = list(_metrics(groups, weights, player, _number(game.get("pot"))))
    matched = sum(row["combos"] for row in rows)
    for row in rows:
        row.update(share=row["combos"] / matched, actions={})
    if position == actor:
        strategies = {r["action"]["code"]: r.get("strategy") or [] for r in solution.get("action_solutions") or []
                      if (r.get("action") or {}).get("code")}
        if action is not None:
            if action not in strategies:
                return result | {"status": "invalid_action", "available_actions": list(strategies)}
            strategies = {action: strategies[action]}
        if not strategies or not _add_actions(rows, groups, weights, strategies):
            return result | {"status": "missing_data", "field": "strategy"}
    return result | {"status": "ok", "matched_combos": matched, "rows": rows}
