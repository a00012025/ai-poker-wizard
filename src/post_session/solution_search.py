"""Browse the verified player's MTT catalogue without changing native tables or trees."""

from __future__ import annotations

import heapq
import math
from collections.abc import Iterable
import re
from typing import Annotated, Literal

from pydantic import BaseModel, ConfigDict, Field, model_validator

from src.hands.position_constants import POSITION_ORDERS

Stack = Annotated[float, Field(gt=0, le=10000, allow_inf_nan=False)]
_FINAL_STAGES = {"FT", "T2", "T3"}


class SolutionSearch(BaseModel):
    """Search subscribed Hold'em MTTs. Stacks, depths and bounties rank the filtered solutions."""

    model_config = ConfigDict(extra="forbid")
    players: int = Field(default=8, ge=2, le=9, description="Actual seats, 2 for heads-up (SB, BB).")
    format: Literal["chipev", "icm", "pko"] = "chipev"
    solution_size: Literal["single", "multi"] | None = None
    limps: bool | None = Field(None, description="Require an explicitly advertised with/without-limps variant.")
    phase: str | None = Field(None, min_length=1, max_length=32, description=(
        "ICM or PKO stage, e.g. near_bubble, 25%, PCT25, FT, T2 or T3. Omit only for exploration."
    ))
    tournament_players: int | None = Field(None, ge=2, description="Starting field size, e.g. 1000 or 200.")
    event: str | None = Field(None, min_length=1, max_length=64,
                              description="Opt into real events by name substring, e.g. WSOP or SCOOP.")
    stack_type: Literal["symmetric", "near", "far", "big_stack", "short"] | None = None
    target_stacks: dict[str, Stack] = Field(default_factory=dict, max_length=9, description=(
        "Known stacks by seat in bb, e.g. CO=30 and BB=45. Omit unknowns. Preserve cover first."
    ))
    target_bounties: dict[str, Annotated[float, Field(gt=0, allow_inf_nan=False)]] = Field(
        default_factory=dict, max_length=9,
        description="PKO only. Known seat bounties in the same units as the selected library, not bb."
    )
    effective_bb: Stack | None = Field(None, description=(
        "Rank by depth for equal stacks or average stack for unequal tables. Use target_stacks for seats."
    ))
    limit: int = Field(5, ge=1, le=20)

    @model_validator(mode="after")
    def check_scope(self):
        if self.format == "chipev" and (self.phase or self.event or self.tournament_players):
            raise ValueError(
                "For chipev omit phase, tournament_players and event. "
                "To filter by these fields use format icm or pko."
            )
        if self.format != "pko" and self.target_bounties:
            raise ValueError("Only PKO solutions have bounties.")
        if (self.target_stacks.keys() | self.target_bounties.keys()) - set(POSITION_ORDERS[self.players]):
            raise ValueError(f"Use only these positions: {POSITION_ORDERS[self.players]}")
        return self


def mode_stacks_bb(family: dict, mode: dict) -> dict[str, float]:
    """Provider table stacks include the ante. Preserve their native order even for HU."""
    seats = POSITION_ORDERS[family["players"]]
    ante = float(family["info"].get("ante", .125))
    stacks = mode.get("stacks") or [mode["depth"]] * len(seats)
    return {seat: float(stack) - ante for seat, stack in zip(seats, stacks, strict=True)}


def _visible_modes(family: dict):
    if (family.get("format") != "MTT" or family.get("variant", "NLHOLDEM") != "NLHOLDEM"
            or family.get("players") not in POSITION_ORDERS or family.get("info", {}).get("hidden")
            or family.get("type") in {"Test", "SimpleTest"}):
        return
    for mode in family.get("game_modes") or []:
        if not mode.get("is_subscribed") or mode.get("info", {}).get("hidden"):
            continue
        if mode.get("stacks") and len(mode["stacks"]) != family["players"]:
            continue
        yield mode


def find_mode(modes: list[dict], mode_id: int) -> tuple[dict, dict] | None:
    """Check an exact id against the same entitlement rules used for search."""
    return next(((family, mode) for family in modes for mode in _visible_modes(family)
                 if mode["id"] == mode_id), None)


def _remaining_percent(info: dict) -> float | None:
    if info.get("players_remaining") and info.get("tournament_players"):
        return 100 * info["players_remaining"] / info["tournament_players"]
    return None


def mode_spot(family: dict, mode: dict) -> dict:
    """A replayable root. Depth identifies a solver tree, not necessarily a player's stack."""
    info = family["info"]
    average = mode["info"].get("avg_stack")
    if average is None:
        average = sum(mode_stacks_bb(family, mode).values()) / family["players"]
    single = bool(mode.get("stacks")) or family["name"] == "MTTHUGeneralSimpleAI"
    spot = {
        "mode_id": mode["id"], "gametype": family["name"], "solver_depth": float(mode["depth"]),
        "effective_bb": float(average), "solution_size": "single" if single else "multi",
        "stacks": "-".join(str(s) for s in mode.get("stacks") or []),
    }
    if info.get("format") == "icm" and info.get("tournament_phase") not in _FINAL_STAGES:
        spot["icm_requested_percent"] = _remaining_percent(info)
    return spot


def _phase_matches(phase: str, info: dict) -> bool:
    key = re.sub(r"[ _-]", "", phase.upper())
    stage = info.get("tournament_phase")
    if stage == key or stage == {"FINALTABLE": "FT", "NEARBUBBLE": "BUBBLELATE"}.get(key, ""):
        return True
    if stage in _FINAL_STAGES:
        return False
    value = re.fullmatch(r"(?:PCT)?(\d+(?:\.\d+)?)%?", key)
    return bool(value and float(value[1]) == _remaining_percent(info))


def _matches_family(family: dict, query: SolutionSearch) -> bool:
    if family.get("players") != query.players:
        return False
    info = family.get("info") or {}
    game = "chipev"
    if info.get("format") == "icm":
        game = "pko" if info.get("tournament_type", "").lower() == "pko" else "icm"
    if query.format != game or (query.phase and not _phase_matches(query.phase, info)):
        return False
    if query.tournament_players and query.tournament_players != info.get("tournament_players"):
        return False
    event = info.get("tournament_name")
    if query.event:
        return bool(event and query.event.casefold() in event.casefold())
    return not event


def _match(family: dict, mode: dict, query: SolutionSearch):
    info, config = family["info"], mode["info"]
    variant = config.get("variant", info.get("variant"))
    if query.limps is not None and variant != ("with_limps" if query.limps else "no_limps"):
        return None
    stacks = mode_stacks_bb(family, mode)
    stack_type = config.get("stacks_type", "").removeprefix("ASYMMETRIC_").lower()
    if stack_type == "bigstack":
        stack_type = "big_stack"
    if not stack_type and len(set(stacks.values())) == 1:
        stack_type = "symmetric"
    if query.stack_type and query.stack_type != stack_type:
        return None
    spot = mode_spot(family, mode)
    if query.solution_size and query.solution_size != spot["solution_size"]:
        return None

    # Preserve strict cover, then minimize proportional error across supplied values.
    values = config.get("bounties") or []
    bounties = dict(zip(stacks, values)) if len(values) == len(stacks) else {}
    if any(not bounties.get(p) for p in query.target_bounties):
        return None
    target = query.target_stacks
    mismatches = [
        [a, b] for a in target for b in target
        if (target[a] > target[b] and stacks[a] <= stacks[b])
        or (target[a] == target[b] and stacks[a] > stacks[b])
    ]
    delta = {p: stacks[p] - bb for p, bb in target.items()}
    errors = [abs(value) for value in delta.values()]
    distance = sum(abs(math.log(stacks[p] / bb)) for p, bb in target.items())
    distance += sum(abs(math.log(bounties[p] / amount)) for p, amount in query.target_bounties.items())
    if query.effective_bb:
        distance += abs(math.log(spot["effective_bb"] / query.effective_bb))
    spread = max(stacks.values()) - min(stacks.values()) if query.effective_bb else 0
    key = (len(mismatches), distance, spread, spot["mode_id"])
    result = {
        "spot": spot, "positions": list(stacks), "stacks_bb": stacks,
        "stack_type": stack_type or None, "variant": variant,
        "stack_delta_bb": delta,
        "stack_fit": {
            "known_seats": len(target),
            "unknown_positions": [p for p in stacks if p not in target],
            "mean_absolute_bb": sum(errors) / len(target) if target else None,
            "max_absolute_bb": max(errors, default=None),
            "mean_absolute_fraction": (sum(abs(delta[p]) / target[p] for p in target) / len(target)
                                       if target else None),
        },
        "depth_delta_bb": spot["effective_bb"] - query.effective_bb if query.effective_bb else None,
        "cover_mismatches": mismatches,
        "coverage": {
            "spots": info.get("spots"),
            "postflop_players": config.get("postflop_players", info.get("postflop_players")),
            "is_limited_postflop": mode.get("is_limited_postflop"),
        },
    }
    if query.format != "chipev":
        result.update(phase=info.get("tournament_phase"), tournament_players=info.get("tournament_players"),
                      players_remaining=info.get("players_remaining"))
        if bounties:
            result["bounties"] = bounties
            result["bounty_delta"] = {p: bounties[p] - amount for p, amount in query.target_bounties.items()}
        if query.event:
            result.update(event=info["tournament_name"], hand_number=config.get("tournament_hand_number"))
    return key, result


def search_solver_solutions(modes: Iterable[dict], query: SolutionSearch) -> dict:
    """Rank subscribed solutions while retaining only the requested top results."""
    count = 0

    def candidates():
        nonlocal count
        for family in modes:
            if _matches_family(family, query):
                for mode in _visible_modes(family):
                    match = _match(family, mode, query)
                    if match:
                        count += 1
                        yield match

    matches = heapq.nsmallest(query.limit, candidates(), key=lambda pair: pair[0])
    return {"status": "ok" if matches else "no_solution", "matched_count": count,
            "solutions": [row for _, row in matches]}
