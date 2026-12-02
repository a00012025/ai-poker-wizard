"""Read-only MCP for already-completed, privately archived solver reviews."""
from __future__ import annotations

import json
import math
import os
import re
from datetime import datetime, timezone
from pathlib import Path
from functools import lru_cache
from typing import Annotated, Any, Literal
from urllib.parse import urlsplit

import anyio
import jwt
from mcp.server.auth.middleware.auth_context import get_access_token
from mcp.server.auth.provider import AccessToken, TokenVerifier
from mcp.server.auth.settings import AuthSettings
from mcp.server.fastmcp import FastMCP
from mcp.server.transport_security import TransportSecuritySettings
from mcp.types import ToolAnnotations
from pydantic import AwareDatetime, BaseModel, ConfigDict, Field, ValidationError, model_validator

SCOPE = "review:read"
SPOT = re.compile(r"[A-Za-z0-9_-]{1,64}")
USER = re.compile(r"[1-9][0-9]{0,18}")
CARD = re.compile(r"[2-9TJQKA][cdhs]")
MAX_FILE_BYTES = 4_194_304
Fraction = Annotated[float, Field(ge=0, le=1, allow_inf_nan=False)]
Finite = Annotated[float, Field(allow_inf_nan=False)]
Short = Annotated[str, Field(min_length=1, max_length=120)]


def _combo_key(combo: str) -> tuple[str, str]:
    a, b = combo[:2], combo[2:]
    if not CARD.fullmatch(a) or not CARD.fullmatch(b) or a == b:
        raise ValueError("expected two different rank+suit cards, e.g. QcJd")
    return tuple(sorted((a, b)))


class StrictModel(BaseModel):
    model_config = ConfigDict(extra="forbid")


Street = Literal["preflop", "flop", "turn", "river"]
Position = Literal["UTG", "UTG+1", "UTG+2", "LJ", "HJ", "CO", "BTN", "SB", "BB"]
Board = Annotated[str, Field(pattern=r"^(?:[2-9TJQKA][cdhs]){0,5}$")]
Line = Annotated[str, Field(pattern=r"^(?:[A-Z0-9.%+-]{1,256})?$")]
Code = Annotated[str, Field(pattern=r"^[A-Za-z0-9_.%+-]{1,32}$")]
Positive = Annotated[float, Field(gt=0, le=10000, allow_inf_nan=False)]
Nonnegative = Annotated[float, Field(ge=0, le=10000, allow_inf_nan=False)]
Model = Literal["chip_ev", "icm", "other"]


def _board_key(board: str) -> str:
    cards = CARD.findall(board)
    return "".join(sorted(cards[:3]) + cards[3:])


class NodeKey(StrictModel):
    tree: Code
    model: Model
    players: Annotated[int, Field(ge=2, le=9)]
    effective_bb: Positive
    actor: Position
    board: Board = ""
    preflop: Line = ""
    flop: Line = ""
    turn: Line = ""
    river: Line = ""
    sb_bb: Positive = .5
    ante_total_bb: Nonnegative = 0
    icm_phase: Short | None = None
    stacks_bb: Annotated[list[Positive], Field(min_length=2, max_length=9)] | None = None

    @model_validator(mode="after")
    def validate_key(self):
        count = len(self.board) // 2
        if count not in (0, 3, 4, 5) or len(set(CARD.findall(self.board))) != count:
            raise ValueError("invalid board")
        if (count < 3 and self.flop) or (count < 4 and self.turn) or (count < 5 and self.river):
            raise ValueError("action line goes beyond the board")
        if self.model == "icm" and (not self.icm_phase or not self.stacks_bb):
            raise ValueError("ICM requires phase and position-ordered stacks")
        if self.stacks_bb and len(self.stacks_bb) != self.players:
            raise ValueError("stack count must match table size")
        return self

    @property
    def street(self) -> Street:
        return {0: "preflop", 6: "flop", 8: "turn", 10: "river"}[len(self.board)]

    def identity(self):
        return self.model_copy(update={"board": _board_key(self.board)}).model_dump()


class TreeAction(StrictModel):
    code: Code
    kind: Literal["check", "call", "fold", "bet", "raise", "all_in"]
    size_to_bb: Nonnegative | None = None
    pot_fraction: Nonnegative | None = None
    child_node_ref: Annotated[str, Field(pattern=r"^[A-Za-z0-9_-]{1,64}$")] | None = None


class Target(StrictModel):
    kind: Literal["check", "call", "fold", "bet", "raise", "all_in"]
    value: Nonnegative | None = None
    unit: Literal["bb", "pot_fraction", "pot_percent"] = "bb"

    @model_validator(mode="after")
    def size_required(self):
        if self.kind in ("bet", "raise") and (self.value is None or self.value <= 0):
            raise ValueError("provide size for bet/raise")
        if self.kind not in ("bet", "raise") and self.value is not None:
            raise ValueError("do not attach a numeric size to this action kind")
        return self


class HandRequest(StrictModel):
    hand_text: Annotated[str, Field(min_length=1, max_length=6000)] | None = None
    hand_json: dict | None = None
    hand_id: Annotated[str, Field(pattern=r"^[A-Za-z0-9_:-]{1,64}$")] | None = None
    thought_process: Annotated[str, Field(min_length=1, max_length=2000)]
    model: Model = "chip_ev"
    tree: Code = "mtt"
    ante_total_bb: Nonnegative | None = None

    @model_validator(mode="after")
    def validate_source(self):
        if sum(v is not None for v in (self.hand_text, self.hand_json, self.hand_id)) != 1:
            raise ValueError("provide exactly one hand_text, hand_json or hand_id")
        if not self.thought_process.strip():
            raise ValueError("share your reasoning before retrieving a review")
        return self


class Action(StrictModel):
    action: Short
    frequency: Fraction
    ev: Finite | None = None


class Combo(StrictModel):
    combo: Annotated[str, Field(min_length=4, max_length=4)]
    weight: Fraction
    equity: Fraction | None = None
    percentile: Fraction | None = None
    actions: Annotated[list[Action], Field(max_length=24)]

    @model_validator(mode="after")
    def validate_strategy(self):
        _combo_key(self.combo)
        if len({a.action for a in self.actions}) != len(self.actions):
            raise ValueError("duplicate action")
        if self.actions and abs(sum(a.frequency for a in self.actions) - 1) > 0.001:
            raise ValueError("per-combo frequencies must sum to 1")
        return self


class Spot(StrictModel):
    spot_id: Annotated[str, Field(pattern=r"^[A-Za-z0-9_-]{1,64}$")]
    format: Short
    model: Literal["chip_ev", "icm", "other"]
    street: Literal["preflop", "flop", "turn", "river"]
    effective_stack_bb: Annotated[float, Field(gt=0, allow_inf_nan=False)]
    board: Annotated[str, Field(max_length=10)]
    action_line: Annotated[str, Field(min_length=1, max_length=500)]
    source: Literal["local_solver", "authorized_export"]
    solver: Short
    match: Literal["exact", "approximate"]
    limitations: Annotated[list[Short], Field(max_length=12)]
    confidence: Literal["high", "medium", "low"]
    completed_at: AwareDatetime
    ev_unit: Literal["bb", "chips", "payout_equity", "other"]
    action_range_supported: bool
    key: NodeKey | None = None
    solver_key: NodeKey | None = None
    strategy_link: Annotated[str, Field(pattern=r"^https://[^\s@]+$", max_length=2000)] | None = None

    @model_validator(mode="after")
    def validate_board(self):
        cards = CARD.findall(self.board)
        count = {"preflop": 0, "flop": 3, "turn": 4, "river": 5}[self.street]
        if "".join(cards) != self.board or len(set(cards)) != count or len(cards) != count:
            raise ValueError("board must match street with unique cards")
        if self.key and (self.key.street != self.street
                         or _board_key(self.key.board) != _board_key(self.board)):
            raise ValueError("lookup key must have the same board and street as the solver output")
        actual_key = self.solver_key or self.key
        if actual_key and (actual_key.street != self.street or actual_key.model != self.model
                           or _board_key(actual_key.board) != _board_key(self.board)):
            raise ValueError("solver key disagrees with solver metadata")
        if self.solver_key and self.solver_key.effective_bb != self.effective_stack_bb:
            raise ValueError("actual solver key depth must match solver output depth")
        if self.match == "exact" and self.key and (
            self.key.effective_bb != self.effective_stack_bb or
            (self.solver_key and self.solver_key.identity() != self.key.identity())
        ):
            raise ValueError("exact node cannot substitute a different solver key")
        if self.match != "exact" and not self.limitations:
            raise ValueError("approximation needs an explanation")
        return self


class ArchiveNode(Spot):
    actions: Annotated[list[TreeAction], Field(max_length=24)] = Field(default_factory=list)
    combos: Annotated[list[Combo], Field(max_length=1326)]
    position_ranges: dict[Position, Annotated[list[Combo], Field(max_length=1326)]] = Field(default_factory=dict)

    @model_validator(mode="after")
    def validate_combos(self):
        board = set(CARD.findall(self.board))
        keys = [_combo_key(c.combo) for c in self.combos]
        if len(set(keys)) != len(keys) or any(board.intersection(k) for k in keys):
            raise ValueError("duplicate combo or board blocker")
        if self.position_ranges and (not self.key or self.key.actor in self.position_ranges):
            raise ValueError("position_ranges are only for non-acting seats on keyed nodes")
        for rows in self.position_ranges.values():
            position_keys = [_combo_key(c.combo) for c in rows]
            if (len(set(position_keys)) != len(position_keys)
                    or any(board.intersection(k) for k in position_keys)
                    or any(c.actions for c in rows)):
                raise ValueError("non-acting reach ranges cannot have strategies or blocked combos")
        action_codes = {a.code for a in self.actions}
        if len(action_codes) != len(self.actions) or (
            self.actions and any(
                a.action not in action_codes for c in self.combos for a in c.actions
            )
        ):
            raise ValueError("action codes must agree with the action list")
        if self.action_range_supported and (
            not self.combos or any(c.weight > 0 and not c.actions for c in self.combos)
            or not any(c.weight > 0 for c in self.combos)
        ):
            raise ValueError("full range needs weighted strategy rows")
        return self

    def summary(self) -> Spot:
        return Spot.model_validate(self.model_dump(exclude={"combos", "actions", "position_ranges"}))


class SpotList(StrictModel):
    spots: list[Spot]
    next_offset: int | None = None


class Review(StrictModel):
    status: Literal["ok", "no_match", "invalid_input", "reason_required", "range_unavailable"]
    spot: Spot | None = None
    combos: list[Combo] = Field(default_factory=list)
    action_frequency: Fraction | None = None
    next_offset: int | None = None


def _played_target(decision: dict) -> Target | None:
    code = decision["taken"]
    if code in ("X", "C", "F"):
        return Target(kind={"X": "check", "C": "call", "F": "fold"}[code])
    if code.startswith("AI"):
        return Target(kind="all_in")
    match = re.fullmatch(r"[RB]([0-9]+(?:\.[0-9]+)?)(%)?", code)
    if not match:
        return None
    kind = "raise" if decision["outstanding_bb"] else "bet"
    return Target(kind=kind, value=float(match.group(1)), unit="pot_percent" if match.group(2) else "bb")


@lru_cache(maxsize=4096)
def _class(combo: str) -> str:
    _combo_key(combo)
    rank = "23456789TJQKA"
    a, b = sorted((combo[:2], combo[2:]), key=lambda c: -rank.index(c[0]))
    return a[0] + b[0] + ("" if a[0] == b[0] else "s" if a[1] == b[1] else "o")


def _normalize_class(hand: str) -> str:
    if not re.fullmatch(r"[2-9TJQKA]{2}[so]?", hand):
        raise ValueError("invalid hand class")
    if (hand[0] == hand[1]) != (len(hand) == 2):
        raise ValueError("specify suitedness for non-pairs only")
    rank = "23456789TJQKA"
    return "".join(sorted(hand[:2], key=lambda c: -rank.index(c))) + hand[2:]


@lru_cache(maxsize=10000)
def _evaluate(hand: str, board: str) -> dict[str, Any]:
    from scripts.hand_eval import evaluate
    return evaluate(hand, board)


def _combo_payload(row: Combo, board: str) -> dict[str, Any]:
    return {**row.model_dump(), "hand_class": _class(row.combo), **_evaluate(row.combo, board)}


def _action_frequency(row: Combo, action: str) -> float:
    return next((item.frequency for item in row.actions if item.action == action), 0)


def _strategy_summary(rows: list[Combo], include_ev: bool = True) -> dict[str, Any]:
    total = sum(row.weight for row in rows)
    actions = sorted({item.action for row in rows for item in row.actions})
    def full_weighted(fn):
        pairs = [(fn(row), row.weight) for row in rows]
        return (sum(value * weight for value, weight in pairs) / total
                if total > 0 and all(value is not None for value, _ in pairs) else None)
    return {
        "reach_mass": total, "combo_count": len(rows),
        "frequency_by_action": {code: full_weighted(
            lambda row: _action_frequency(row, code) if row.actions else None) for code in actions},
        **({"ev_by_action": {code: full_weighted(
            lambda row: next((a.ev for a in row.actions if a.action == code), None))
            for code in actions},
            "equity": full_weighted(lambda row: row.equity),
            "percentile": full_weighted(lambda row: row.percentile)} if include_ev else {}),
    }


class Archive:
    """Operator supplied files; no upstream HTTP or application DB connection."""

    def __init__(self, root: Path):
        self.root = root.resolve()

    def _folder(self, owner: str) -> Path | None:
        if not USER.fullmatch(owner):
            return None
        folder = self.root / owner
        return folder if not folder.is_symlink() and folder.is_dir() else None

    def _get(self, owner: str, spot_id: str) -> ArchiveNode | None:
        folder = self._folder(owner)
        if folder is None or not SPOT.fullmatch(spot_id):
            return None
        path = folder / f"{spot_id}.json"
        if path.is_symlink() or not path.is_file():
            return None
        try:
            with path.open("rb") as file:
                raw = file.read(MAX_FILE_BYTES + 1)
            if len(raw) > MAX_FILE_BYTES:
                return None
            node = ArchiveNode.model_validate_json(raw)
        except (OSError, ValidationError):
            return None
        if node.spot_id != spot_id or node.completed_at >= datetime.now(timezone.utc):
            return None
        return node

    def list_spots(self, owner: str, offset: int = 0, limit: int = 10) -> SpotList:
        folder = self._folder(owner)
        if folder is None:
            return SpotList(spots=[])
        spots = []
        skip = offset
        for path in sorted(folder.glob("*.json")):
            if node := self._get(owner, path.stem):
                if skip:
                    skip -= 1
                    continue
                if len(spots) == limit:
                    return SpotList(spots=spots, next_offset=offset + limit)
                spots.append(node.summary())
        return SpotList(spots=spots)

    def review(
        self, owner: str, spot_id: str, thought_process: str, combo: str | None = None,
        action: str | None = None, offset: int = 0, limit: int = 20,
    ) -> Review:
        if not thought_process.strip():
            return Review(status="reason_required")
        if not SPOT.fullmatch(spot_id) or (combo is not None and action is not None):
            return Review(status="invalid_input")
        try:
            key = _combo_key(combo) if combo is not None else None
        except ValueError:
            return Review(status="invalid_input")
        node = self._get(owner, spot_id)
        if not node:
            return Review(status="no_match")
        spot = node.summary()
        if key is not None:
            combos = [row for row in node.combos if _combo_key(row.combo) == key]
            return Review(status="ok" if combos else "no_match", spot=spot, combos=combos)
        if not node.action_range_supported:
            return Review(status="range_unavailable", spot=spot)
        combos = node.combos
        share = None
        if action is not None:
            if not any(item.action == action for row in combos for item in row.actions):
                return Review(status="no_match", spot=spot)
            weighted = [(row, row.weight * next(
                (item.frequency for item in row.actions if item.action == action), 0
            )) for row in combos]
            total = sum(row.weight for row in combos)
            share = min(1.0, sum(weight for _, weight in weighted) / total)
            combos = [row for row, weight in weighted if weight > 0]
        return Review(status="ok", spot=spot, combos=combos[offset:offset + limit],
                      action_frequency=share,
                      next_offset=offset + limit if len(combos) > offset + limit else None)


    def _candidate_paths(self, owner: str) -> list[Path]:
        folder = self._folder(owner)
        if folder is None:
            return []
        return sorted(folder.glob("*.json"))

    def _resolve(self, owner: str, ref: str | None, key: NodeKey | None):
        if (ref is None) == (key is None):
            return "invalid_input", None
        if ref is not None:
            node = self._get(owner, ref)
            return ("ok", node) if node else ("no_match", None)
        paths = self._candidate_paths(owner)
        if len(paths) > 1000:
            return "archive_limit", None
        matched = []
        identity = key.identity()
        for path in paths:
            node = self._get(owner, path.stem)
            if node and node.key and node.key.identity() == identity:
                matched.append(node)
                if len(matched) > 1:
                    return "ambiguous_match", None
        return ("ok", matched[0]) if matched else ("no_match", None)

    def next_actions(self, owner: str, ref: str | None, key: NodeKey | None,
                     target: Target | None = None, select: str = "nearest",
                     actual_pot_bb: float | None = None, to_call_bb: float = 0,
                     outstanding_bb: float = 0) -> dict[str, Any]:
        status, node = self._resolve(owner, ref, key)
        if node is None:
            return {"status": status}
        actions = [a.model_dump() for a in node.actions]
        for a in actions:
            if a["child_node_ref"] and self._get(owner, a["child_node_ref"]) is None:
                a["child_node_ref"] = None
        out = {"status": "ok" if actions else "actions_unavailable",
               "node_ref": node.spot_id, "actions": actions, "spot": node.summary().model_dump(mode="json")}
        if target is None or not actions:
            return out
        candidates = [a for a in actions if a["kind"] == target.kind]
        if not candidates:
            return {**out, "status": "off_tree_action"}
        if target.kind not in ("bet", "raise"):
            if len(candidates) != 1:
                return {**out, "status": "ambiguous_action"}
            return {**out, "match": {"selected": candidates[0], "exact": True}}
        target_number = target.value
        unit = target.unit
        if unit == "pot_percent":
            unit, target_number = "pot_fraction", target_number / 100
        elif unit == "bb" and node.street != "preflop" and actual_pot_bb:
            unit = "pot_fraction"
            if target.kind == "raise":
                if target_number <= outstanding_bb or not outstanding_bb:
                    return {**out, "status": "invalid_raise_context"}
                target_number = (target_number - outstanding_bb) / (actual_pot_bb + to_call_bb)
            else:
                target_number = target_number / actual_pot_bb
        field = {"bb": "size_to_bb", "pot_fraction": "pot_fraction"}[unit]
        sized = [a for a in candidates if a[field] is not None]
        if not sized:
            return {**out, "status": "sizing_unavailable"}
        sized.sort(key=lambda a: (a[field], a["code"]))
        selected = min(sized, key=lambda a: (round(abs(a[field] - target_number), 10), -a[field], a["code"]))
        delta = selected[field] - target_number
        exact = abs(delta) < 1e-8
        if select == "exact_only" and not exact:
            return {**out, "status": "no_exact_action"}
        return {**out, "match": {"selected": selected, "exact": exact,
            "comparison_unit": unit, "target": target_number, "delta": delta,
            "lower": next((a for a in reversed(sized) if a[field] < target_number), None),
            "upper": next((a for a in sized if a[field] > target_number), None)}}

    def strategy(self, owner: str, ref: str | None, key: NodeKey | None,
                 hand: str | None = None, position: str | None = None, action: str | None = None,
                 include_range: bool = False, grid: bool = False, offset: int = 0, limit: int = 20,
                 category: str | None = None, draw: str | None = None) -> dict[str, Any]:
        status, node = self._resolve(owner, ref, key)
        if node is None:
            return {"status": status}
        out = {"status": "ok", "node_ref": node.spot_id, "spot": node.summary().model_dump(mode="json")}
        other_position = position is not None and (not node.key or position != node.key.actor)
        if other_position and position not in node.position_ranges:
            return {**out, "status": "position_unavailable"}
        if other_position and action is not None:
            return {**out, "status": "position_strategy_unavailable"}
        out["scope"] = "position_reach" if other_position else (
            "actor_action_range" if action else "actor_reach")
        out["position"] = position or (node.key.actor if node.key else None)
        population = node.position_ranges[position] if other_position else node.combos
        rows = [row for row in population if row.weight > 0]
        if hand is not None:
            try:
                if len(hand) == 4:
                    requested = _combo_key(hand)
                    matching = [row for row in rows if _combo_key(row.combo) == requested]
                else:
                    requested_class = _normalize_class(hand)
                    matching = [row for row in rows if _class(row.combo) == requested_class]
            except ValueError:
                return {**out, "status": "invalid_hand"}
            wants_range = bool(include_range or action or grid or category or draw)
            if not matching:
                out["hand_status"] = "combo_unreachable_or_unavailable"
                if not wants_range:
                    return {**out, "status": out["hand_status"]}
            else:
                out["hand_status"] = "ok"
                out["hand_summary"] = _strategy_summary(matching)
                out["hand_combos"] = [_combo_payload(row, node.board) for row in matching]
                if not wants_range:
                    return out
        if not other_position and not node.action_range_supported:
            return {**out, "status": "range_unavailable"}
        if action is not None and not any(a.action == action for r in rows for a in r.actions) and (
            not any(a.code == action for a in node.actions)
        ):
            return {**out, "status": "action_unavailable"}
        out["range_summary"] = _strategy_summary(rows)
        filtered = []
        for row in rows:
            mass = row.weight if action is None else row.weight * _action_frequency(row, action)
            if mass <= 0:
                continue
            metrics = _evaluate(row.combo, node.board) if category or draw else {}
            if category and metrics["made_hand"] != category or draw and draw not in metrics["draws"]:
                continue
            filtered.append((row, mass))
        out["filtered_range_mass"] = sum(mass for _, mass in filtered)
        if grid:
            cells = {}
            for row, mass in filtered:
                cells.setdefault(_class(row.combo), []).append((row, mass))
            out["range_grid"] = {
                name: {**_strategy_summary([row for row, _ in here], include_ev=False),
                       "filtered_mass": sum(m for _, m in here)}
                for name, here in sorted(cells.items())
            }
        out["combos"] = [{**_combo_payload(row, node.board), "filtered_mass": m}
                         for row, m in filtered[offset:offset + limit]]
        out["next_offset"] = offset + limit if offset + limit < len(filtered) else None
        return out

    def aggregate(self, owner: str, ref: str | None, group_by: str,
                  action: str, key: NodeKey | None = None) -> dict[str, Any]:
        status, node = self._resolve(owner, ref, key)
        if node is None:
            return {"status": status}
        if not node.action_range_supported:
            return {"status": "range_unavailable", "node_ref": node.spot_id}
        if not any(a.action == action for r in node.combos for a in r.actions) and (
            not any(a.code == action for a in node.actions)
        ):
            return {"status": "action_unavailable", "node_ref": node.spot_id}
        rows = [row for row in node.combos if row.weight > 0]
        groups: dict[str, list[float]] = {}
        for row in rows:
            eval_ = _evaluate(row.combo, node.board) if group_by in ("made_hand", "draw") else {}
            if group_by == "made_hand":
                label = eval_["made_hand"] or "unclassified_preflop"
            elif group_by == "draw":
                label = "+".join(sorted(eval_["draws"])) or "none"
            elif group_by == "equity_bucket":
                label = "unknown" if row.equity is None else str(min(90, int(row.equity * 10) * 10))
            else:
                label = _class(row.combo)
            group = groups.setdefault(label, [0.0, 0.0, 0])
            group[0] += row.weight
            group[1] += row.weight * _action_frequency(row, action)
            group[2] += 1
        total = sum(g[0] for g in groups.values())
        activity = sum(g[1] for g in groups.values())
        unknown = sum(g[0] for name, g in groups.items() if name == "unknown")
        return {"status": "ok", "node_ref": node.spot_id, "spot": node.summary().model_dump(mode="json"),
                "range_mass": total, "action_mass": activity, "action_frequency": activity / total,
                "unknown_mass": unknown, "combo_count": len(rows), "group_by": group_by,
                "groups": [{"group": name, "combo_count": g[2], "reach_mass": g[0],
                            "frequency_within_group": g[1] / g[0],
                            "share_of_action": g[1] / activity if activity else None}
                           for name, g in sorted(groups.items())]}


    def _load_hand(self, owner: str, hand_id: str):
        folder = self._folder(owner)
        if folder is None or not re.fullmatch(r"[A-Za-z0-9_:-]{1,64}", hand_id):
            return None
        hands = folder / "hands"
        path = hands / f"{hand_id}.json"
        if hands.is_symlink() or path.is_symlink() or not path.is_file():
            return None
        try:
            with path.open("rb") as file:
                raw = file.read(32769)
            data = json.loads(raw) if len(raw) <= 32768 else None
            return data if isinstance(data, dict) else None
        except (OSError, ValueError):
            return None

    def analyze(self, owner: str, request: HandRequest) -> dict[str, Any]:
        from src.mcp_hand_replay import parse_standard, replay_decisions

        try:
            if request.hand_text is not None:
                hand = parse_standard(request.hand_text)
            elif request.hand_id is not None:
                hand = self._load_hand(owner, request.hand_id)
                if hand is None:
                    return {"status": "hand_not_found"}
            else:
                hand = dict(request.hand_json)
                hand.pop("_parse_trace", None)  # trust exact explicit events, not a forged trace
            if hand.get("_refused"):
                return {"status": "needs_clarification", "issues": hand["_refused"]}
            players = hand["players_at_table"]
            if not isinstance(players, int) or not 2 <= players <= 9:
                raise ValueError("specify 2–9 seated players")
            ante = request.ante_total_bb
            assumed_ante = ante is None and hand.get("ante_total_bb") is None
            if ante is None:
                ante = hand.get("ante_total_bb", 0 if request.tree.lower().startswith("cash") else .125 * players)
            blind = float(hand.get("sb_bb", .5))
            if not math.isfinite(ante) or not math.isfinite(blind) or not 0 <= ante <= 10000 or not 0 < blind <= 1:
                raise ValueError("invalid ante or blind")
            requested_model = "icm" if hand.get("tournament_type") == "icm" else request.model
            decisions, issues, preflop = replay_decisions(hand, ante, blind)
        except (KeyError, TypeError, ValueError, AttributeError, IndexError, OverflowError) as exc:
            return {"status": "needs_clarification", "issues": [str(exc)[:300]]}
        if any(issue["severity"] == "hard" for issue in issues):
            return {"status": "needs_clarification", "issues": issues}

        if assumed_ante:
            issues.append({"code": "ante_assumption", "severity": "soft", "value_bb": ante})
        paths = self._candidate_paths(owner)
        # Index once per hand; duplicate canonical keys must not quietly pick a solver result.
        index = {}
        if len(paths) <= 1000:
            for p in paths:
                record = self._get(owner, p.stem)
                if record and record.key:
                    fingerprint = json.dumps(record.key.identity(), sort_keys=True)
                    index[fingerprint] = record if fingerprint not in index else None
        for d in decisions:
            try:
                phase = hand.get("phase") or hand.get("icm_phase")
                if phase is None and hand.get("players_remaining_percent") is not None:
                    phase = f"{hand['players_remaining_percent']:g}%"
                key = NodeKey(tree=request.tree, model=requested_model, players=players,
                              effective_bb=hand["effective_bb"], actor=d["actor"], board=d["board"],
                              sb_bb=blind, ante_total_bb=ante, **d["action_prefixes"],
                              icm_phase=phase if requested_model == "icm" else None,
                              stacks_bb=hand.get("player_stacks") if requested_model == "icm" else None)
            except (TypeError, ValueError, ValidationError):
                d["solution_status"] = "insufficient_node_context"
                continue
            d["requested_spot"] = key.model_dump()
            fingerprint = json.dumps(key.identity(), sort_keys=True)
            node = index.get(fingerprint)
            if not node:
                d["solution_status"] = ("archive_limit" if len(paths) > 1000 else
                    "ambiguous_match" if fingerprint in index else "no_match")
                continue
            strategy = self.strategy(owner, node.spot_id, None, hand.get("hero_hand"))
            d.update(solution_status=strategy["status"], node_ref=node.spot_id, solver_output=strategy)
            if strategy["status"] != "ok":
                continue
            summary = strategy["hand_summary"]
            taken = d["taken"]
            code = next((a.code for a in node.actions if a.code == taken), None)
            if code is None and node.actions:
                target = _played_target(d)
                if target is not None:
                    mapped = self.next_actions(owner, node.spot_id, None, target,
                        actual_pot_bb=d["pot_before_bb"], to_call_bb=d["to_call_bb"] or 0,
                        outstanding_bb=d["outstanding_bb"] or 0)
                    d["sizing_match"] = mapped.get("match")
                    code = ((mapped.get("match") or {}).get("selected") or {}).get("code")
            d["taken_solver_code"] = code
            d["taken_frequency"] = summary["frequency_by_action"].get(code)
            evs = summary["ev_by_action"]
            numeric = [(action, ev) for action, ev in evs.items() if ev is not None]
            expected = {a.code for a in node.actions} or set(summary["frequency_by_action"])
            if numeric and expected == {action for action, _ in numeric}:
                best_code, best_ev = max(numeric, key=lambda x: x[1])
                d.update(best_code=best_code, best_ev=best_ev,
                         ev_loss=best_ev - evs[code] if code in evs and evs[code] is not None else None)
        retained = ("effective_bb", "hero_position", "hero_hand", "players_at_table", "streets",
                    "tournament_type", "phase", "player_stacks", "players_remaining_percent")
        return {"status": "ok", "hand": {**{k: hand[k] for k in retained if k in hand},
                                         "preflop_actions": preflop, "ante_total_bb": ante,
                                         "preflop_events": [{"position": row["actor"], "action": row["action"]}
                                                            for row in hand.get("_parse_trace", [])
                                                            if row["street"] == "preflop"] or hand.get("preflop_events")},
                "requested_model": requested_model, "issues": issues,
                "repairs": hand.get("_repairs", []), "parse_flags": hand.get("_parse_flags", []),
                "decisions": decisions}


class BrokerVerifier(TokenVerifier):
    """Trust the configured broker's Telegram-bound access tokens, not ID tokens."""

    def __init__(self, issuer: str, jwks_url: str, resource: str, telegram_claim: str,
                 client_ids: frozenset[str], allowed_telegram_id: str):
        for url in (issuer, jwks_url, resource):
            _https_url(url)
        self.issuer = issuer
        self.keys = jwt.PyJWKClient(jwks_url, lifespan=300, timeout=5)
        self.resource = resource
        self.telegram_claim = telegram_claim
        self.client_ids = client_ids
        if not USER.fullmatch(allowed_telegram_id):
            raise ValueError("provide exactly one allowed Telegram numeric ID")
        self.allowed_telegram_id = allowed_telegram_id

    def _verify(self, token: str) -> AccessToken | None:
        if len(token) > 8192 or token.count(".") != 2:
            return None
        try:
            header = jwt.get_unverified_header(token)
            if header.get("alg") != "RS256" or header.get("typ") not in ("at+jwt", "application/at+jwt"):
                return None
            if not isinstance(header.get("kid"), str) or not header["kid"]:
                return None
            key = self.keys.get_signing_key_from_jwt(token)
            claims = jwt.decode(token, key.key, algorithms=["RS256"],
                                audience=self.resource, issuer=self.issuer,
                                options={"require": ["exp", "iat", "sub", "client_id", "scope"]})
            actor = claims.get(self.telegram_claim)
            client = claims["client_id"]
            scope = claims["scope"]
            if (not isinstance(actor, str) or actor != self.allowed_telegram_id
                    or not isinstance(client, str) or client not in self.client_ids
                    or not isinstance(scope, str) or SCOPE not in scope.split()):
                return None
            return AccessToken(token=token, client_id=client, scopes=[SCOPE],
                               expires_at=int(claims["exp"]), resource=self.resource, subject=actor)
        except (jwt.PyJWTError, ValueError, TypeError, OSError, OverflowError):
            return None

    async def verify_token(self, token: str) -> AccessToken | None:
        return await anyio.to_thread.run_sync(self._verify, token)


def _https_url(url: str):
    parsed = urlsplit(url)
    if (parsed.scheme != "https" or not parsed.hostname or parsed.username is not None
            or parsed.query or parsed.fragment):
        raise ValueError("OAuth URLs must be fixed HTTPS URLs without credentials, query, or fragment")
    return parsed


def _owner() -> str:
    token = get_access_token()
    if not token or not token.subject or not USER.fullmatch(token.subject):
        raise PermissionError("Telegram identity missing")
    return token.subject


def build_server(archive: Archive, verifier: TokenVerifier, issuer: str, resource: str,
                 host: str = "127.0.0.1", port: int = 8000) -> FastMCP:
    parsed = _https_url(resource)
    _https_url(issuer)
    if parsed.path != "/mcp":
        raise ValueError("resource path must be /mcp")
    server = FastMCP(
        "AI Poker Wizard Post-session Review",
        instructions=("Use only for completed-hand study. Ask what the player thought before "
                      "looking up a review; do not infer missing solver data or use during a game."),
        host=host, port=port, stateless_http=True, json_response=True,
        max_request_body_size=32768, streamable_http_path="/mcp", token_verifier=verifier,
        auth=AuthSettings(issuer_url=issuer, resource_server_url=resource, required_scopes=[SCOPE], validate_token_resource=True),
        transport_security=TransportSecuritySettings(
            allowed_hosts=[parsed.netloc], allowed_origins=[f"https://{parsed.netloc}"],
        ),
    )
    read_only = ToolAnnotations(readOnlyHint=True, destructiveHint=False,
                                idempotentHint=True, openWorldHint=False)

    @server.tool(annotations=read_only, structured_output=True)
    async def list_completed_spots(
        offset: Annotated[int, Field(ge=0, le=10000)] = 0,
        limit: Annotated[int, Field(ge=1, le=25)] = 10,
    ) -> SpotList:
        """Select a spot from this player's private archive of completed hands."""
        return await anyio.to_thread.run_sync(archive.list_spots, _owner(), offset, limit)

    @server.tool(annotations=read_only, structured_output=True)
    async def review_completed_spot(
        spot_id: Annotated[str, Field(min_length=1, max_length=64)],
        thought_process: Annotated[str, Field(max_length=2000)],
        combo: Annotated[str, Field(min_length=4, max_length=4)] | None = None,
        action: Short | None = None,
        offset: Annotated[int, Field(ge=0, le=1326)] = 0,
        limit: Annotated[int, Field(ge=1, le=30)] = 20,
    ) -> Review:
        """After the player explains their reasoning, retrieve the archived strategy.
        Select one exact combo or page through the weighted range for a specific action.
        """
        return await anyio.to_thread.run_sync(
            archive.review, _owner(), spot_id, thought_process, combo, action, offset, limit,
        )

    @server.tool(annotations=read_only, structured_output=True)
    async def analyze_hand(request: HandRequest) -> dict[str, Any]:
        """Review a completed, Hero-specific hand. Return parsed decisions and any matching solver output."""
        return await anyio.to_thread.run_sync(archive.analyze, _owner(), request)

    @server.tool(annotations=read_only, structured_output=True)
    async def query_next_actions(
        node_ref: Annotated[str, Field(min_length=1, max_length=64)] | None = None,
        spot: NodeKey | None = None,
        target_action: Target | None = None,
        select: Literal["nearest", "exact_only"] = "nearest",
        actual_pot_bb: Positive | None = None,
        to_call_bb: Nonnegative = 0,
        outstanding_bb: Nonnegative = 0,
    ) -> dict[str, Any]:
        """List legal tree actions and match a bet/raise in bb or fraction of pot.
        When passing a postflop raise in bb, also supply real pot, to-call and current outstanding wager.
        """
        return await anyio.to_thread.run_sync(archive.next_actions, _owner(), node_ref, spot,
            target_action, select, actual_pot_bb, to_call_bb, outstanding_bb)

    @server.tool(annotations=read_only, structured_output=True)
    async def query_spot_solution(
        node_ref: Annotated[str, Field(min_length=1, max_length=64)] | None = None,
        spot: NodeKey | None = None,
        position: Position | None = None,
        hand: Annotated[str, Field(min_length=2, max_length=4)] | None = None,
        action: Code | None = None,
        include_range: bool = False,
        grid: bool = False,
        category: Short | None = None,
        draw: Short | None = None,
        offset: Annotated[int, Field(ge=0, le=1326)] = 0,
        limit: Annotated[int, Field(ge=1, le=30)] = 20,
    ) -> dict[str, Any]:
        """Retrieve solver output for a node without needing a Hero hand. Omit hand for reach range.
        Set action to condition the actor's range on that action. Provide an exact combo or class
        for strategy and EV, and include_range to receive range evidence alongside it.
        """
        return await anyio.to_thread.run_sync(archive.strategy, _owner(), node_ref, spot,
            hand, position, action, include_range, grid, offset, limit, category, draw)

    @server.tool(annotations=read_only, structured_output=True)
    def evaluate_hand(
        hand: Annotated[str, Field(min_length=2, max_length=4)],
        board: Board = "",
    ) -> dict[str, Any]:
        """Classify the made hand and draws from cards. Does not estimate equity or use a solver."""
        _owner()
        try:
            board_cards = CARD.findall(board)
            if len(board_cards) not in (0, 3, 4, 5) or len(set(board_cards)) != len(board_cards):
                raise ValueError("invalid board")
            if len(hand) == 4:
                if set(_combo_key(hand)).intersection(board_cards):
                    raise ValueError("hand overlaps board")
            else:
                _normalize_class(hand)
                if board:
                    return {"status": "exact_suits_required"}
            return {"status": "ok", **_evaluate(hand, board)}
        except ValueError as exc:
            return {"status": "invalid_cards", "reason": str(exc)}

    @server.tool(annotations=read_only, structured_output=True)
    async def aggregate_strategy(
        action: Code,
        group_by: Literal["hand_class", "made_hand", "draw", "equity_bucket"],
        node_ref: Annotated[str, Field(min_length=1, max_length=64)] | None = None,
        spot: NodeKey | None = None,
    ) -> dict[str, Any]:
        """Aggregate one node's solver output by reach mass. Distinguishes within-group action
        frequency from that group's share of the entire action range.
        """
        return await anyio.to_thread.run_sync(archive.aggregate, _owner(), node_ref, group_by, action, spot)

    return server


def main() -> None:
    issuer = os.environ["APW_OAUTH_ISSUER"]
    resource = os.environ["APW_MCP_RESOURCE"]
    verifier = BrokerVerifier(
        issuer, os.environ["APW_OAUTH_JWKS_URL"], resource,
        os.environ["APW_TELEGRAM_ID_CLAIM"],
        frozenset(c.strip() for c in os.environ["APW_OAUTH_CLIENT_IDS"].split(",") if c.strip()),
        allowed_telegram_id=os.environ["APW_ALLOWED_TELEGRAM_ID"],
    )
    if not verifier.client_ids:
        raise ValueError("allow at least one OAuth client")
    server = build_server(Archive(Path(os.environ["APW_REVIEW_ARCHIVE"])), verifier,
                          issuer, resource, host=os.environ.get("APW_MCP_HOST", "127.0.0.1"))
    server.run(transport="streamable-http")


if __name__ == "__main__":
    main()
