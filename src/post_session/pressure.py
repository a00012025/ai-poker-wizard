"""ICM pressure for a fixed tournament configuration, independent of betting line."""

from math import isclose, isfinite
from statistics import fmean, median

from src.post_session.solution_search import mode_stacks_bb


def _number(value) -> float | None:
    try:
        number = float(value)
    except (ValueError, TypeError):
        return None
    return number if isfinite(number) else None


def _field(info: dict, stacks: list) -> dict:
    field = {key: info.get(key) for key in (
        "tournament_type", "tournament_phase", "tournament_players", "players_remaining"
    )}
    field["stacks"] = None
    values = [_number(v) for v in stacks]
    if values and len(values) == field["players_remaining"] and None not in values:
        # The field includes this table and uses the same pre-ante units as mode.stacks.
        net = [value - float(info.get("ante", .125)) for value in values]
        field["stacks"] = {
            "count": len(net), "min_bb": min(net), "median_bb": median(net),
            "mean_bb": fmean(net), "max_bb": max(net),
        }
    return field


def icm_pressure(data: dict, family: dict, mode: dict, hero: str | None = None,
                 villain: str | None = None) -> dict:
    """Return both directions for a pair, a hero row, or the whole off-diagonal matrix."""
    info = family.get("info") or {}
    if info.get("format") != "icm" or not mode.get("stacks"):
        return {"status": "invalid_solution"}
    try:
        stacks = mode_stacks_bb(family, mode)
    except (KeyError, TypeError, ValueError):
        return {"status": "invalid_solution"}
    if any(not isfinite(stack) or stack <= 0 for stack in stacks.values()):
        return {"status": "invalid_solution"}
    if ((hero is not None and hero not in stacks)
            or (villain is not None and (not hero or villain not in stacks or hero == villain))):
        return {"status": "invalid_position", "positions": list(stacks)}

    config = mode.get("info") or {}
    bounties = config.get("bounties") or []
    by_seat = {row["position"]: row for row in data.get("players") or [] if row.get("position")}
    players = {}
    for index, (seat, stack) in enumerate(stacks.items()):
        player = by_seat.get(seat, {})
        raw = _number(player.get("stack"))
        if raw is not None and not isclose(raw, float(mode["stacks"][index]), abs_tol=1e-6):
            return {"status": "stack_mismatch"}
        bounty = _number(player.get("bounty"))
        if len(bounties) == len(stacks):
            expected = _number(bounties[index])
            if bounty is None:
                bounty = expected
            elif expected is not None and not isclose(bounty, expected):
                return {"status": "bounty_mismatch"}
        players[seat] = {"stack_bb": stack, "bounty": bounty,
                         "bounty_in_bb": _number(player.get("bounty_in_bb"))}

    lookup = {
        (row.get("position"), item.get("position")): item
        for row in data.get("bubble_factors") or []
        for item in row.get("versus_positions") or []
    }
    if villain:
        pairs = [(hero, villain), (villain, hero)]
    else:
        pairs = [(a, b) for a in stacks if not hero or hero == a for b in stacks if a != b]
    matrix, missing = [], []
    for a, b in pairs:
        entry = lookup.get((a, b), {})
        bf = _number(entry.get("bubble_factor"))
        rp = _number(entry.get("risk_premium"))
        # PKO premiums may be negative. The provider uses -1 as an unavailable sentinel.
        if bf is None or bf < 0 or rp is None or rp == -1:
            missing.append({"hero": a, "villain": b})
            continue
        coverage = "equal" if stacks[a] == stacks[b] else "covers" if stacks[a] > stacks[b] else "covered_by"
        matrix.append({"hero": a, "villain": b, "bubble_factor": bf,
                       "risk_premium": rp, "coverage": coverage})

    return {
        "status": "no_solution" if not matrix else "partial" if missing else "ok",
        "matrix": matrix, "missing_pairs": missing, "players": players,
        "field": _field(info, config.get("all_stacks") or []),
        "bounty_power": _number(data.get("bounty_power")),
    }
