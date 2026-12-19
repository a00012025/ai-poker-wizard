"""ICM game mode discovery and stack matching.

Loads game modes from GTO Wizard API and finds the nearest matching
ICM gametype and stack configuration for a given tournament scenario.
"""
import json
import math
import re
from importlib import import_module
from pathlib import Path

from src.gtow.api import _get_with_retry, API_BASE, has_scoped_transport
from src.solver import mode_catalog

# Standard MTT approximation when the payout structure is unknown.
_ITM_CUTOFF_PERCENT = 15

# Cache game modes in memory
_game_modes_cache: list[dict] | None = None

# Persist to local file to avoid repeated API calls
_CACHE_FILE = Path(__file__).resolve().parents[2] / ".game_modes_cache.json"


def _load_game_modes() -> list[dict]:
    """Load game modes from cache or API."""
    global _game_modes_cache
    if _game_modes_cache is not None:
        return _game_modes_cache

    # Try local file cache first
    if _CACHE_FILE.exists():
        with open(_CACHE_FILE) as f:
            _game_modes_cache = json.load(f)
        return _game_modes_cache

    # Fetch from API
    r = _get_with_retry(f"{API_BASE}/v4/game-modes/", params={}, timeout=30)
    r.raise_for_status()
    _game_modes_cache = r.json()

    # Persist
    with open(_CACHE_FILE, "w") as f:
        json.dump(_game_modes_cache, f)

    return _game_modes_cache


def _parse_stacks(stacks: list[str]) -> list[float]:
    """Convert stacks list ['50.125', '30.125'] to bb values [50, 30]."""
    return [float(s) - 0.125 for s in stacks]


def _validate_remaining_percent(percent: float | int) -> float:
    percent = float(percent)
    if not math.isfinite(percent) or percent <= 0 or percent > 100:
        raise ValueError("players_remaining_percent must be finite and > 0 and <= 100")
    return percent


def _percent_from_phase(phase_upper: str) -> float | None:
    if phase_upper in {"START", "EARLY"}:
        return 100.0
    if phase_upper in {
        "BUBBLE", "BUBBLEEARLY", "BUBBLEMID", "BUBBLELATE",
        "NEARBUBBLE", "STONEBUBBLE", "SOFTBUBBLE",
        "泡沫", "泡沫期", "接近泡沫期", "接近錢圈", "接近钱圈",
    }:
        return 15.2
    if phase_upper.startswith("BUBBLE") and phase_upper.endswith("PT"):
        encoded = phase_upper[6:-2]
        if encoded.isdigit():
            return _validate_remaining_percent(int(encoded) / 10)
    if phase_upper.startswith("PCT") and phase_upper[3:]:
        try:
            return _validate_remaining_percent(float(phase_upper[3:]))
        except ValueError:
            if phase_upper[3:].lower() in {"nan", "inf", "+inf", "-inf"} or phase_upper[3:].replace(".", "", 1).lstrip("+-").isdigit():
                raise
            return None
    if phase_upper.endswith("%"):
        return _validate_remaining_percent(float(phase_upper[:-1]))
    return None


def find_gametype(
    players_at_table: int = 8,
    pko: bool = False,
    tournament_size: int = 1000,
    players_remaining: int | None = None,
    phase: str | None = None,
    players_remaining_percent: float | int | None = None,
) -> str:
    """Prefer matching field sizes, falling back across sizes only for known phases or counts."""
    percent = players_remaining_percent
    if percent is not None:
        percent = _validate_remaining_percent(percent)
    candidates = []
    catalog = import_module("src.solver._catalog") if has_scoped_transport() else None
    modes = mode_catalog.decode(catalog.INDEX) if catalog else mode_catalog.visible_modes(_load_game_modes())
    for mode in modes:
        name = mode["name"]
        prefix = "MTTGeneral_ICMPKO" if pko else "MTTGeneral_ICM"
        if not name.startswith(prefix) or ("PKO" in name) != pko:
            continue
        if mode.get("players") != players_at_table:
            continue
        candidates.append({**mode.get("info", {}), "name": name})

    def same_size(modes):
        return [m for m in modes if m.get("tournament_players") == tournament_size]

    fallback = "MTTGeneral"
    key = re.sub(r"[ _-]", "", (phase or "").strip().upper())
    finals = {"FT": "FT", "FINALTABLE": "FT", "FT2": "T2", "FT3": "T3", "T2": "T2", "T3": "T3"}
    if key in finals:
        matches = [m for m in candidates if m.get("tournament_phase") == finals[key]]
        return (same_size(matches) or matches)[0]["name"] if matches else fallback

    if percent is None and key:
        percent = _percent_from_phase(key)
    if percent is not None:
        matches = [
            m for m in candidates if m.get("tournament_phase") not in finals.values()
            and m.get("players_remaining") and m.get("tournament_players")
        ]
        if not matches:
            return fallback
        pool = same_size(matches) or matches

        def remaining_pct(mode):
            return mode["players_remaining"] / mode["tournament_players"] * 100

        if percent < _ITM_CUTOFF_PERCENT:
            itm = [m for m in pool if remaining_pct(m) < _ITM_CUTOFF_PERCENT]
            pool = itm or pool
        return min(pool, key=lambda m: abs(remaining_pct(m) - percent))["name"]

    matches = same_size(candidates)
    if key:
        for mode in matches:
            if mode.get("tournament_phase") == key:
                return mode["name"]
        if players_remaining is None:
            return fallback
    if players_remaining is not None and candidates:
        return min(
            matches or candidates,
            key=lambda m: abs(m.get("players_remaining", 0) - players_remaining),
        )["name"]
    for preferred in ("PCT25", "PCT50", "BUBBLEMID", "FT"):
        for mode in matches:
            if mode.get("tournament_phase") == preferred:
                return mode["name"]
    return matches[0]["name"] if matches else fallback


BUBBLE_MODES = {f"MTTGeneral_ICM8m1000PTBUBBLE{p}PT" for p in (152, 160, 180)}
# Selected with scripts/icm_match_cv.py. Cover differences are finite costs:
# reversing two opponents should not automatically trump Hero's effective stack.
BUBBLE_WEIGHTS = (5, 3, 4, 3, 1, 1, 0.5, 0.5, 0.25)


def uses_bubble_weights(gametype: str, hero: int | None, actions: str) -> bool:
    """Only enable lines with improvement in both strategy and EV error."""
    if gametype not in BUBBLE_MODES or hero not in (2, 3, 4):
        return False
    if hero == 2 and not gametype.endswith("BUBBLE152PT"):
        return False  # LJ was evaluated only on the stone bubble.
    prefix = (actions or "").upper().split("-")
    return (prefix[:-1] == ["F"] * (hero - 1)
            and prefix[-1] in {"R2", "R2.0", "R2.00", "R2.000"})


def bubble_match_features(
    actual: list[float | None], candidate: list[float], hero: int, opener: int,
    average: float | None, candidate_average: float | None,
) -> tuple[float, ...]:
    """Log-depth errors and changes of cover direction at a first-in raise."""
    def gap(a, b):
        return abs(math.log(float(a) / float(b))) if a and b else 0.0

    def cover(i, j):
        def direction(stacks):
            return (stacks[i] > stacks[j]) - (stacks[i] < stacks[j])
        return abs(direction(actual) - direction(candidate)) / 2

    behind = [i for i in range(hero + 1, len(actual)) if actual[i] is not None and actual[i] > 0]
    folded = [i for i in range(opener) if actual[i] is not None and actual[i] > 0]
    n = max(1, len(behind))
    return (
        gap(actual[hero], candidate[hero]),
        gap(actual[opener], candidate[opener]),
        gap(min(actual[hero], actual[opener]), min(candidate[hero], candidate[opener])),
        gap(average, candidate_average),
        sum(gap(actual[i], candidate[i]) for i in behind) / n,
        gap(min(actual[i] for i in folded), min(candidate[i] for i in folded)) if folded else 0.0,
        cover(hero, opener),
        sum(cover(hero, i) for i in behind) / n,
        sum(cover(opener, i) for i in behind) / n,
    )


def find_stacks(
    gametype: str,
    player_stacks: list[float | None],
    preflop_actions: str = "",
    empty_seats: set[int] | None = None,
    target_average_bb: float | None = None,
    return_metadata: bool = False,
    hero_index: int | None = None,
    *, unequal_only: bool = False, excluded_stacks: set[str] | None = None,
) -> tuple[str, str] | tuple[str, str, dict]:
    """Find the nearest stack configuration for an ICM gametype.

    Use decision-specific weights for validated bubble spots. Else preserve
    pairwise cover first, then break ties with depth and short-stack errors.

    Args:
        gametype: e.g., 'MTTGeneral_ICM8m1000PTPCT25'
        player_stacks: Stack sizes in bb ordered [UTG, UTG+1, ..., BB].
            ``None`` means the user did not provide that seat's stack; it is
            excluded from distance scoring rather than fabricated as equal.
        preflop_actions: e.g., 'F-F-F-F-F-RAI' to identify folded positions
        target_average_bb: Explicit tournament average stack. When provided,
            add a soft log-ratio penalty using metadata ``avg_stack``;
            never discard a better known-seat match to force an exact average.
        return_metadata: Include the selected config's GTOW ``info`` metadata
            as a third tuple item.
        hero_index: Zero-based seat in player_stacks, before Hero acts.

    Returns:
        ``(depth_str, stacks_str)`` by default, optionally followed by the
        selected config metadata when ``return_metadata`` is true.
    """
    if target_average_bb is not None and (
        not math.isfinite(target_average_bb) or target_average_bb <= 0
    ):
        raise ValueError("target_average_bb must be finite and positive")
    catalog = import_module("src.solver._catalog") if has_scoped_transport() else None
    if catalog:
        payload = catalog.ROWS.get(gametype)
        mode = mode_catalog.decode(payload) if payload else None
    else:
        mode = next((m for m in _load_game_modes() if m["name"] == gametype), None)
    if not mode and unequal_only:
        raise ValueError("Missing asymmetric stack catalog")
    configs = []
    for gm in mode["game_modes"] if mode else ():
        info = gm.get("info", {})
        if info.get("hidden", False):
            continue
        stacks = gm.get("stacks")
        if not stacks:
            continue
        if len(stacks) != len(player_stacks):
            continue
        if unequal_only and (len(set(stacks)) == 1 or "-".join(stacks) in (excluded_stacks or ())):
            continue
        configs.append({
            "depth": gm["depth"],
            "stacks": stacks,
            "stacks_bb": _parse_stacks(stacks),
            "type": info.get("stacks_type", ""),
            "metadata": info,
        })

    if not configs and unequal_only:
        raise ValueError("No asymmetric stack configuration")
    if not configs:
        known = [s for s in player_stacks if s is not None and s > 0]
        avg = sum(known) / len(known) if known else 20.0
        depth_str = f"{avg + (0.125 if mode else 0):.3f}"
        stacks_str = "-".join(
            f"{(s if s is not None and s > 0 else avg) + 0.125:.3f}"
            for s in player_stacks
        )
        return (depth_str, stacks_str, {}) if return_metadata else (depth_str, stacks_str)

    if target_average_bb is not None and not any(s is not None and s > 0 for s in player_stacks):
        configs = [c for c in configs if c["metadata"].get("avg_stack") is not None] or configs

    # Only folds before the first active player count as folded seats here.
    folded = set()
    for i, action in enumerate((preflop_actions or "").split("-")[:len(player_stacks)]):
        if action.upper() != "F":
            break
        folded.add(i)
    empty_seats = empty_seats or set()
    known = {i: s for i, s in enumerate(player_stacks) if s is not None and s > 0}
    active_idx = [i for i in known if i not in folded]
    covered = [(i, j) for i in active_idx for j in active_idx if known[i] > known[j]]
    shortest_fold = min((known[i] for i in folded - empty_seats if i in known), default=None)
    shortest_active = min((known[i] for i in active_idx), default=None)

    def _rank_mismatches(stacks):
        # Ties violate a strict cover relationship.
        return sum(stacks[i] <= stacks[j] for i, j in covered)

    def error(actual, candidate):
        if not actual or not candidate or candidate <= 0:
            return 0.
        return 3. * abs(math.log(actual) - math.log(candidate))

    def _icm_distance(stacks):
        # A short folded stack creates pressure regardless of seat.
        active_error = sum(error(known[i], stacks[i]) for i in active_idx if i not in empty_seats)
        folded_min = min((s for i, s in enumerate(stacks) if i not in active_idx and s > 0), default=None)
        active_min = min((stacks[i] for i in active_idx), default=None)
        return active_error + error(shortest_fold, folded_min) + error(shortest_active, active_min)

    # The legacy fallback prioritizes cover order, then stack and average errors.
    def _average_distance(config: dict) -> float:
        average = config["metadata"].get("avg_stack")
        if target_average_bb is None or average is None:
            return 0.0
        return abs(math.log(float(average) / target_average_bb))

    # Only transfer weights to the tested tree: immediate response to an
    # unopened 2bb raise, before the blinds. Don't infer missing chip counts.
    if (uses_bubble_weights(gametype, hero_index, preflop_actions)
            and not empty_seats and target_average_bb is not None
            and hero_index in active_idx and hero_index - 1 in active_idx):
        def distance(config):
            features = bubble_match_features(
                player_stacks, config["stacks_bb"], hero_index, hero_index - 1,
                target_average_bb, config["metadata"].get("avg_stack"))
            return sum(w * x for w, x in zip(BUBBLE_WEIGHTS, features, strict=True))

        best = min(configs, key=distance)
    else:
        best = min(configs, key=lambda c: (
            _rank_mismatches(c["stacks_bb"]),
            _icm_distance(c["stacks_bb"]) + _average_distance(c)))

    if unequal_only and _rank_mismatches(best["stacks_bb"]):
        raise ValueError("No matching cover order")
    depth_str = best["depth"]
    stacks_str = "-".join(best["stacks"])

    if return_metadata:
        return depth_str, stacks_str, best["metadata"]
    return depth_str, stacks_str


def find_icm_params(
    player_stacks: list[float | None],
    pko: bool = False,
    tournament_size: int = 1000,
    players_remaining: int | None = None,
    phase: str | None = None,
    players_at_table: int | None = None,
    preflop_actions: str = "",
    average_stack_bb: float | None = None,
    players_remaining_percent: float | int | None = None,
    hero_index: int | None = None,
) -> dict:
    """High-level: find gametype + stacks for an ICM scenario.

    Args:
        player_stacks: Stack sizes in bb ordered [UTG, UTG+1, ..., BB]
        pko: PKO tournament?
        tournament_size: 1000 or 200
        players_remaining: Players remaining in tournament
        phase: Direct phase name
        players_at_table: Override for table size (e.g., 8 for 8-max FT even if
            only 5 players have stacks). Zero-stack positions are filled with
            average of remaining stacks for better solver matching.
        preflop_actions: e.g., 'F-F-F-F-F-RAI' — used to identify folded
            positions for smarter stack matching.
        average_stack_bb: Explicit tournament average stack in bb. Softly
            scores each GTOW config's metadata ``avg_stack`` alongside known seats.
        players_remaining_percent: Percent of the tournament field remaining.
        hero_index: Zero-based seat in player_stacks, before Hero acts.

    Returns:
        Dict with keys: gametype, depth, stacks, approximation_note
    """
    if players_at_table is None:
        players_at_table = len(player_stacks)

    user_player_stacks = list(player_stacks)

    # Track empty seats (zero-stack positions from 8-max padding).
    # These are filled with small values for config length matching but
    # should be ignored in the ICM distance calculation.
    empty_seats = {i for i, s in enumerate(player_stacks) if s == 0}
    non_zero = [s for s in player_stacks if s is not None and s > 0]
    if non_zero and empty_seats:
        fill_value = min(non_zero) * 0.5
        player_stacks = [
            fill_value if s == 0 else s
            for s in player_stacks
        ]

    gametype = find_gametype(
        players_at_table=players_at_table,
        pko=pko,
        tournament_size=tournament_size,
        players_remaining=players_remaining,
        phase=phase,
        players_remaining_percent=players_remaining_percent,
    )

    if gametype == "MTTGeneral":
        # Fallback to chip EV
        from src.gtow.api import nearest_depth
        known = [s for s in player_stacks if s is not None and s > 0]
        avg = sum(known) / len(known) if known else 20.0
        return {
            "gametype": "MTTGeneral",
            "depth": nearest_depth(avg),
            "stacks": "",
            "approximation_note": "找不到匹配的 ICM 模式，使用 Chip EV 替代",
        }

    depth_str, stacks_str, stack_metadata = find_stacks(
        gametype,
        player_stacks,
        preflop_actions=preflop_actions,
        empty_seats=empty_seats,
        target_average_bb=average_stack_bb,
        hero_index=hero_index,
        return_metadata=True,
    )
    actual_stacks = _parse_stacks(stacks_str.split("-"))

    # Build approximation note with clear user stacks vs solver stacks comparison
    notes = []
    notes.append(f"ICM 模式: {gametype}")
    notes.append(
        "用戶籌碼: "
        + " / ".join("?" if s is None else f"{s:.0f}" for s in user_player_stacks)
    )
    notes.append(f"Solver 籌碼: {' / '.join(f'{s:.0f}' for s in actual_stacks)}")
    solver_average = stack_metadata.get("avg_stack")
    if average_stack_bb is not None:
        notes.append(f"用戶全賽事均碼: {average_stack_bb:g}bb")
    if solver_average is not None:
        notes.append(f"Solver metadata 均碼: {float(solver_average):g}bb")
    elif average_stack_bb is not None:
        notes.append("Solver metadata 均碼: 未提供")

    # Show stack differences
    diffs = [abs(a - b) for a, b in zip(player_stacks, actual_stacks)
             if a is not None]
    max_diff = max(diffs) if diffs else 0.0
    if max_diff > 1:
        notes.append(f"最大差異: {max_diff:.0f}bb")

    return {
        "gametype": gametype,
        "depth": depth_str,
        "stacks": stacks_str,
        "approximation_note": "\n".join(notes),
        "user_stacks": user_player_stacks,
        "solver_stacks": actual_stacks,
        "solver_average_bb": float(solver_average) if solver_average is not None else None,
        "stack_metadata": stack_metadata,
    }
