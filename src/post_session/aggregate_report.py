"""Bounded views over a complete solver report. Preserve provider weighting."""

import re
from collections import defaultdict
from typing import Annotated, Literal

from pydantic import BaseModel, ConfigDict, Field

Group = Literal["HIGH_CARD", "MID_CARD", "LOW_CARD", "SUITS", "PAIRING", "CONNECTEDNESS", "CARD_RANKS"]
Rank = Annotated[str, Field(pattern=r"^[2-9TJQKA]$")]


class FlopFilters(BaseModel):
    """Choose any listed values within a dimension. Combine dimensions before grouping."""

    model_config = ConfigDict(extra="forbid")
    flop_high_card: list[Rank] | None = Field(None, min_length=1, max_length=13)
    flop_mid_card: list[Rank] | None = Field(None, min_length=1, max_length=13)
    flop_low_card: list[Rank] | None = Field(None, min_length=1, max_length=13)
    flop_subset: Literal[25, 49, 85, 184] | None = None
    flop_suits: list[Literal["rainbow", "flush_draw", "monotone"]] | None = Field(
        None, min_length=1, max_length=3
    )
    flop_paired: list[Literal["tripled", "paired", "not_paired"]] | None = Field(
        None, min_length=1, max_length=3
    )
    flop_connectedness: list[Literal["disconnected", "oesd_possible", "connected"]] | None = Field(
        None, min_length=1, max_length=3
    )


def _flop_key(cards: str) -> tuple:
    """Suit relabelling preserves the multiset of rank groups sharing a suit."""
    suits = defaultdict(list)
    for rank, suit in zip(cards[::2], cards[1::2]):
        suits[suit].append(rank)
    return tuple(sorted("".join(sorted(ranks)) for ranks in suits.values()))


def valid_selection(board: str, cards: list[str] | None) -> bool:
    for item in cards or ():
        if not re.fullmatch(r"[2-9TJQKA][cdhs]" if board else r"(?:[2-9TJQKA][cdhs]){3}", item):
            return False
        combined = board + item
        if len(set(re.findall("..", combined))) != len(combined) // 2:
            return False
    return True


def _players(players: list, actor: str | None = None) -> list:
    # Combo reports can carry zero-filled or null placeholders for opponents.
    return [
        {key: player[key] for key in ("position", "ev", "eq", "eqr")}
        for player in players
        if actor is None or player["position"] == actor
    ]


def _totals(actions: list) -> list:
    return [
        {key: action[key] for key in ("action_code", "frequency", "solved_action_count")}
        for action in actions
    ]


def report_view(
    data: dict,
    board: str,
    group: Group | None,
    selection: list[str] | None,
    filters: dict,
    hand: str | None,
    sort_action: str | None,
    descending: bool,
    offset: int,
    limit: int,
) -> dict:
    if data.get("status") != "done":
        return {"status": "report_unavailable"}
    solutions = data["solutions"]
    if not solutions:
        return {"status": "no_solution"}

    totals = _totals(data["action_totals"])
    if filters and (not data.get("filtered_action_totals") or data.get("filtered_ratio") is None):
        return {"status": "filters_unavailable"}
    if sort_action and not any(a["action_code"] == sort_action for a in totals):
        return {"status": "invalid_action", "available_actions": [a["action_code"] for a in totals]}

    position = data["game_point"]["game"]["active_position"]
    actor = position if hand else None
    if hand:
        # A range response has 49 turns. Two known hole cards leave at most 47.
        if (
            not actor
            or not totals
            or any(a["solved_action_count"] > 47 for a in totals)
            or (not group and any(row["name"] in (hand[:2], hand[2:]) for row in solutions))
        ):
            return {"status": "hand_unavailable"}

    missing = []
    selected = []
    if selection:
        key = str if board or group else _flop_key
        index = {key(row["name"]): row for row in solutions}
        for requested in selection:
            row = index.get(key(requested))
            if row is None:
                missing.append(requested)
            else:
                selected.append((requested, row))
    else:
        selected = [(None, row) for row in solutions]

    rows = []
    for requested, row in selected:
        frequencies = {a["action_code"]: a["frequency"] for a in row["action_solutions"]}
        if group:
            identity = {"name": row["name"], "ratio": row["ratio"]}
        else:
            identity = {"board": board + row["name"]}
            if requested:
                identity["requested"] = requested
        rows.append(
            {**identity, "frequencies": frequencies, "players": _players(row["player_solutions"], actor)}
        )
    if sort_action:
        # A sizing can be absent on some boards. Missing is never zero frequency.
        available = [r for r in rows if r["frequencies"].get(sort_action) is not None]
        available.sort(key=lambda r: r["frequencies"][sort_action], reverse=descending)
        rows = available + [r for r in rows if r["frequencies"].get(sort_action) is None]

    scope = (
        {"group": group, "group_count": len(solutions), "missing_groups": missing}
        if group
        else {"board_count": len(solutions), "missing_cards": missing}
    )
    if filters:
        scope.update(
            filters=filters,
            filtered_ratio=data["filtered_ratio"],
            filtered_action_totals=_totals(data["filtered_action_totals"]),
            filtered_player_totals=_players(data["filtered_player_totals"]),
        )
    end = offset + limit
    return {
        "status": "ok",
        "street": "turn" if board else "flop",
        "position": position,
        "hand": hand,
        **scope,
        "solved_board_count": data.get("solved_board_count"),
        "total_board_count": data.get("total_board_count"),
        "action_totals": totals,
        "player_totals": _players(data["player_totals"], actor),
        "matched_count": len(rows),
        "rows": rows[offset:end],
        "next_offset": end if end < len(rows) else None,
    }
