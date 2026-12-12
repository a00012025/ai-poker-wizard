#!/usr/bin/env python3
"""ICM game mode discovery and stack matching.

Loads game modes from GTO Wizard API and finds the nearest matching
ICM gametype and stack configuration for a given tournament scenario.
"""
import json
import math
from pathlib import Path

from gto_api import _get_with_retry, API_BASE

# Cache game modes in memory
_game_modes_cache: list[dict] | None = None

# Persist to local file to avoid repeated API calls
_CACHE_FILE = Path(__file__).resolve().parent.parent / ".game_modes_cache.json"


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
    """Find the best matching ICM gametype.

    Args:
        players_at_table: Players at table (2-9), determines FT/T2/T3 modes
        pko: True for PKO (progressive knockout) tournaments
        tournament_size: 1000 or 200
        players_remaining: Approximate players remaining (optional if phase given)
        phase: Direct phase name override (START, PCT75, BUBBLE, FT, etc.)
        players_remaining_percent: Percent of the tournament field remaining.

    Returns:
        Gametype string like 'MTTGeneral_ICM8m1000PTPCT25'
    """
    if players_remaining_percent is not None:
        players_remaining_percent = _validate_remaining_percent(players_remaining_percent)

    modes = _load_game_modes()
    pko_str = "PKO" if pko else ""

    # Filter to relevant ICM modes (MTTGeneral only, skip Test/SimpleTest)
    candidates = []
    for mode in modes:
        name = mode["name"]
        if not name.startswith("MTTGeneral_ICM"):
            continue
        if f"ICM{pko_str}" not in name:
            continue
        if pko and "PKO" not in name:
            continue
        if not pko and "PKO" in name:
            continue

        info = mode.get("info", {})
        mp = mode.get("players", 0)

        # Must have visible configs
        visible = sum(
            1 for gm in mode["game_modes"]
            if not gm.get("info", {}).get("hidden", False)
        )
        if visible == 0:
            continue

        candidates.append({
            "name": name,
            "players": mp,
            "remaining": info.get("players_remaining", 0),
            "phase": info.get("tournament_phase", ""),
            "tournament_players": info.get("tournament_players", 0),
        })

    if not candidates:
        return "MTTGeneral"  # fallback to chip EV

    phase_upper = (phase.strip().upper().replace(" ", "").replace("_", "").replace("-", "")
                   if phase else "")
    explicit_phase_map = {
        "FT": "FT", "FINALTABLE": "FT",
        "FT2": "T2", "FT3": "T3",
        "T2": "T2", "T3": "T3",
    }

    # Final-table phases are different solution families; keep them explicit.
    if phase_upper in explicit_phase_map:
        target_phase = explicit_phase_map[phase_upper]
        phase_matches = [
            c for c in candidates
            if c["phase"] == target_phase
            and c["players"] == players_at_table
            and c["tournament_players"] == tournament_size
        ]
        if not phase_matches:
            phase_matches = [
                c for c in candidates
                if c["phase"] == target_phase
                and c["players"] == players_at_table
            ]
        return phase_matches[0]["name"] if phase_matches else "MTTGeneral"

    if players_remaining_percent is None and phase_upper:
        players_remaining_percent = _percent_from_phase(phase_upper)

    if players_remaining_percent is not None:
        percent_matches = [
            c for c in candidates
            if c["players"] == players_at_table
            and c["tournament_players"] == tournament_size
            and c["phase"] not in {"FT", "T2", "T3"}
            and c["remaining"]
            and c["tournament_players"]
        ]
        if not percent_matches:
            percent_matches = [
                c for c in candidates
                if c["players"] == players_at_table
                and c["phase"] not in {"FT", "T2", "T3"}
                and c["remaining"]
                and c["tournament_players"]
            ]
        if percent_matches:
            return min(
                percent_matches,
                key=lambda c: abs(c["remaining"] / c["tournament_players"] * 100 - players_remaining_percent),
            )["name"]
        return "MTTGeneral"

    # Phase-based matching for non-percent legacy names.
    if phase_upper:
        target_phase = phase_upper
        phase_matches = [
            c for c in candidates
            if c["phase"] == target_phase
            and c["players"] == players_at_table
            and c["tournament_players"] == tournament_size
        ]
        if phase_matches:
            return phase_matches[0]["name"]
        if players_remaining is None:
            return "MTTGeneral"

    # Remaining-based matching: find the mode with closest players_remaining
    if players_remaining is not None:
        # Filter by table size and tournament size
        size_matches = [
            c for c in candidates
            if c["players"] == players_at_table
            and c["tournament_players"] == tournament_size
        ]
        if not size_matches:
            # Try other tournament size
            size_matches = [
                c for c in candidates
                if c["players"] == players_at_table
            ]
        if size_matches:
            best = min(size_matches, key=lambda c: abs(c["remaining"] - players_remaining))
            return best["name"]

    # Default: match by table players only
    table_matches = [
        c for c in candidates
        if c["players"] == players_at_table
        and c["tournament_players"] == tournament_size
    ]
    if table_matches:
        # Default to a middle phase
        for preferred_phase in ["PCT25", "PCT50", "BUBBLEMID", "FT"]:
            for c in table_matches:
                if c["phase"] == preferred_phase:
                    return c["name"]
        return table_matches[0]["name"]

    return "MTTGeneral"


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
    modes = _load_game_modes()

    # Find the mode
    mode = None
    for m in modes:
        if m["name"] == gametype:
            mode = m
            break
    if not mode:
        # Fallback: symmetric stacks at average depth
        known = [s for s in player_stacks if s is not None and s > 0]
        avg = sum(known) / len(known) if known else 20.0
        depth_str = f"{avg:.3f}"
        stacks_str = "-".join(
            f"{(s if s is not None and s > 0 else avg) + 0.125:.3f}"
            for s in player_stacks
        )
        return (depth_str, stacks_str, {}) if return_metadata else (depth_str, stacks_str)

    # Get visible configs
    configs = []
    for gm in mode["game_modes"]:
        info = gm.get("info", {})
        if info.get("hidden", False):
            continue
        stacks = gm.get("stacks")
        if not stacks:
            continue
        if len(stacks) != len(player_stacks):
            continue
        configs.append({
            "depth": gm["depth"],
            "stacks": stacks,
            "stacks_bb": _parse_stacks(stacks),
            "type": info.get("stacks_type", ""),
            "metadata": info,
        })

    if not configs:
        known = [s for s in player_stacks if s is not None and s > 0]
        avg = sum(known) / len(known) if known else 20.0
        depth_str = f"{avg + 0.125:.3f}"
        stacks_str = "-".join(
            f"{(s if s is not None and s > 0 else avg) + 0.125:.3f}"
            for s in player_stacks
        )
        return (depth_str, stacks_str, {}) if return_metadata else (depth_str, stacks_str)

    if target_average_bb is not None and not any(s is not None and s > 0 for s in player_stacks):
        configs = [c for c in configs if c["metadata"].get("avg_stack") is not None] or configs

    # --- Identify folded positions from preflop_actions ---
    # "F-F-F-F-F-RAI" → first 5 positions folded
    folded = set()
    if preflop_actions:
        parts = preflop_actions.split("-")
        for i, p in enumerate(parts):
            if i >= len(player_stacks):
                break
            if p.upper() == "F":
                folded.add(i)
            else:
                break  # first non-fold ends the fold prefix

    active_weight = 3.0
    min_stack_weight = 3.0

    if empty_seats is None:
        empty_seats = set()

    # The shortest REAL folded stack creates ICM pressure regardless
    # of which seat it's in.  Match it position-independently against
    # the shortest non-active stack in the config.
    folded_min_stack: float | None = None
    real_folded = [player_stacks[i] for i in folded
                   if player_stacks[i] is not None
                   and player_stacks[i] > 0 and i not in empty_seats]
    if real_folded:
        folded_min_stack = min(real_folded)

    active_idx = [i for i in range(len(player_stacks))
                  if i not in folded
                  and player_stacks[i] is not None
                  and player_stacks[i] > 0]

    def _rank_mismatches(config_stacks: list[float]) -> int:
        """Cover relationships are a hard priority, including false ties."""
        mismatches = 0
        for ii in range(len(active_idx)):
            for jj in range(ii + 1, len(active_idx)):
                ai, aj = active_idx[ii], active_idx[jj]
                actual_cmp = (player_stacks[ai] > player_stacks[aj]) \
                    - (player_stacks[ai] < player_stacks[aj])
                config_cmp = (config_stacks[ai] > config_stacks[aj]) \
                    - (config_stacks[ai] < config_stacks[aj])
                if actual_cmp != 0 and actual_cmp != config_cmp:
                    mismatches += 1
        return mismatches

    def _icm_distance(config_stacks: list[float]) -> float:
        n = len(player_stacks)

        # --- ① Log-ratio distance (active positions only) ---
        log_dist = 0.0
        for i in range(n):
            a, c = player_stacks[i], config_stacks[i]
            if a is None or a <= 0 or c <= 0:
                continue
            if i in folded or i in empty_seats:
                continue  # folded/empty handled by ③ instead
            log_dist += active_weight * abs(
                math.log(a) - math.log(c))

        # --- ② Short stack penalties (position-independent) ---
        # a) Folded shortest stack: match against the smallest
        #    non-active config stack.  The ICM pressure comes from
        #    *having* a short stack, not which seat it occupies.
        short_penalty = 0.0
        if folded_min_stack is not None:
            non_active_cfg = [config_stacks[i] for i in range(n)
                              if i not in active_idx
                              and config_stacks[i] > 0]
            if non_active_cfg:
                cfg_min = min(non_active_cfg)
                short_penalty = abs(
                    math.log(folded_min_stack) - math.log(cfg_min))

        # b) Active shortest stack: depth drives push/fold ranges.
        min_penalty = 0.0
        if active_idx:
            min_actual = min(player_stacks[i] for i in active_idx)
            min_config = min(config_stacks[i] for i in active_idx)
            if min_actual > 0 and min_config > 0:
                min_penalty = abs(
                    math.log(min_actual) - math.log(min_config))

        return (log_dist
                + min_stack_weight * short_penalty
                + min_stack_weight * min_penalty)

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
        from gto_api import nearest_depth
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


def infer_icm_phase(
    avg_stack_chips: float,
    starting_stack_chips: float,
    players_at_table: int = 8,
    pko: bool = False,
    tournament_size: int = 1000,
) -> dict:
    """Infer ICM params from avg stack at table vs starting stack.

    The ratio avg_stack/starting_stack approximates total_players/players_remaining.
    This lets us estimate the tournament phase without knowing exact players_remaining.

    Args:
        avg_stack_chips: Average chip stack at the table
        starting_stack_chips: Tournament starting stack in chips
        players_at_table: Number of players at the table
        pko: PKO tournament?
        tournament_size: 1000 or 200

    Returns:
        Dict with keys: gametype, depth, stacks, approximation_note, phase_info
    """
    if starting_stack_chips <= 0:
        return {"gametype": "MTTGeneral", "depth": None, "stacks": "",
                "approximation_note": "無效的起始籌碼", "phase_info": "chip_ev"}

    ratio = avg_stack_chips / starting_stack_chips
    estimated_remaining = tournament_size / ratio
    # Can't have fewer remaining than players at the table
    estimated_remaining = max(players_at_table, estimated_remaining)
    estimated_remaining = min(tournament_size, estimated_remaining)

    gametype = find_gametype(
        players_at_table=players_at_table,
        pko=pko,
        tournament_size=tournament_size,
        players_remaining=int(round(estimated_remaining)),
    )

    if gametype == "MTTGeneral":
        from gto_api import nearest_depth
        return {
            "gametype": "MTTGeneral",
            "depth": None,
            "stacks": "",
            "approximation_note": "找不到匹配的 ICM 模式，使用 Chip EV",
            "phase_info": "chip_ev",
        }

    # Extract phase from gametype name for logging
    phase_info = f"ratio={ratio:.1f}x, est_remaining={int(round(estimated_remaining))}"

    return {
        "gametype": gametype,
        "estimated_remaining": int(round(estimated_remaining)),
        "ratio": round(ratio, 2),
        "phase_info": phase_info,
    }


if __name__ == "__main__":
    # Quick test
    import argparse
    parser = argparse.ArgumentParser()
    parser.add_argument("--stacks", help="Comma-separated stacks in bb, e.g., '50,30,45,20,35,25,15,40'")
    parser.add_argument("--pko", action="store_true")
    parser.add_argument("--size", type=int, default=1000)
    parser.add_argument("--remaining", type=int)
    parser.add_argument("--phase", type=str)
    args = parser.parse_args()

    if args.stacks:
        stacks = [float(x) for x in args.stacks.split(",")]
    else:
        stacks = [50, 30, 45, 20, 35, 25, 15, 40]

    result = find_icm_params(
        player_stacks=stacks,
        pko=args.pko,
        tournament_size=args.size,
        players_remaining=args.remaining,
        phase=args.phase,
    )
    print(json.dumps(result, indent=2, ensure_ascii=False))
