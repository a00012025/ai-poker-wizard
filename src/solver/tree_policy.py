"""Resolve MTT ChipEV sizing and stack distributions for post-session review.

Multi follows Trainer. The no-limp family is available at 8–25bb. Deeper and sub-8bb trees use
MTTGeneral; SB first-in retains its limp option at every depth. Cash, HU,
and ICM families keep their own provider configuration.
"""

from __future__ import annotations

from dataclasses import dataclass

from src.training.trainer_url import trainer_gametype_for_spot
from src.hands.position_constants import POSITION_ORDERS

AVAILABLE_DEPTHS = (100, 80, 60, 50, 40, 35, 30, 25, 20, 17, 14, 12, 10, 9, 8, 7, 6, 5, 4, 3, 2, 1)


def nearest_mtt_depth(bb: float) -> int:
    return min(AVAILABLE_DEPTHS, key=lambda depth: abs(depth - bb))


def higher_mtt_depths(bb: float) -> list[int]:
    """Return candidate recovery depths, closest first."""
    return [depth for depth in reversed(AVAILABLE_DEPTHS) if depth > bb]


def select_mtt_analysis_gametype(
    gametype: str,
    effective_bb: float,
    *,
    preflop_actions: str = "",
    first_in_position: str | None = None,
    players_at_table: int = 8,
) -> str:
    """Resolve an MTT spot before replaying its actions in the provider tree."""
    if gametype not in {"MTTGeneral", "MTTMRonlyGeneral"}:
        return gametype
    snapped = nearest_mtt_depth(float(effective_bb))
    if snapped < 8:
        return "MTTGeneral"
    positions = POSITION_ORDERS.get(players_at_table, POSITION_ORDERS[8])
    tokens = preflop_actions.split("-") if preflop_actions else []
    first = next((idx for idx, token in enumerate(tokens) if token and token != "F"), None)
    sb_open = first is not None and first < len(positions) and positions[first] == "SB"
    if first is None and first_in_position == "SB":
        sb_open = True
    if first is None and first_in_position is None and len(tokens) == positions.index("SB"):
        sb_open = True
    return trainer_gametype_for_spot(gametype, [snapped], sb_open=sb_open)


SINGLE_SIZE_GAMETYPE = "MTTGeneral_8m"
CHIPEV_TREES = {"MTTGeneral", "MTTMRonlyGeneral", SINGLE_SIZE_GAMETYPE}


class UnsupportedSolutionSize(ValueError):
    """The requested sizing tree is unavailable for this game."""


def supports_single_size(hand: dict) -> bool:
    players = hand.get("players_at_table") or hand.get("num_players") or len(hand.get("player_stacks") or []) or 8
    return (
        hand.get("gametype", "MTTGeneral") in CHIPEV_TREES
        and hand.get("game_format") != "cash"
        and hand.get("tournament_type") not in {"icm", "pko"}
        and not hand.get("pko")
        and 3 <= int(players) <= 9
    )


def validate_solution_size(hand: dict, solution_size: str) -> None:
    if solution_size not in ("single", "multi"):
        raise UnsupportedSolutionSize("solution_size 必須是 multi 或 single。")
    if solution_size == "single" and not supports_single_size(hand):
        raise UnsupportedSolutionSize("Single Size 目前僅支援非單挑的 MTT ChipEV。")
    if solution_size == "multi" and hand.get("gametype") == SINGLE_SIZE_GAMETYPE:
        raise UnsupportedSolutionSize("MTTGeneral_8m 需指定 solution_size=single。")


@dataclass(frozen=True)
class SolverTree:
    gametype: str
    depth: float
    stacks: str = ""
    note: str = ""


def tree_params(gametype: str, depth: float, stacks: str = "") -> dict:
    """Build provider parameters at a resolved depth, including after a retry."""
    params = {"gametype": gametype, "depth": depth}
    if gametype == SINGLE_SIZE_GAMETYPE:
        params["stacks"] = stacks or "-".join([str(depth)] * 8)
    return params


def resolve_mtt_tree(
    gametype: str, effective_bb: float, solution_size: str = "multi", *,
    preflop_actions: str = "", first_in_position: str | None = None, players_at_table: int = 8,
) -> SolverTree:
    """Use the existing analysis depth grid for both MTT ChipEV trees."""
    if solution_size == "single":
        if gametype not in CHIPEV_TREES or not 3 <= players_at_table <= 9:
            raise UnsupportedSolutionSize("Single Size 目前僅支援非單挑的 MTT ChipEV。")
        game = SINGLE_SIZE_GAMETYPE
    elif solution_size == "multi":
        game = select_mtt_analysis_gametype(
            "MTTGeneral" if gametype == SINGLE_SIZE_GAMETYPE else gametype, effective_bb,
            preflop_actions=preflop_actions, first_in_position=first_in_position,
            players_at_table=players_at_table,
        )
    else:
        raise UnsupportedSolutionSize("solution_size 必須是 multi 或 single。")
    return SolverTree(**tree_params(game, nearest_mtt_depth(effective_bb) + 0.125))


def unequal_stacks(stacks: str) -> bool:
    return bool(stacks) and len(set(stacks.split("-"))) > 1


def _distinct_known_stacks(hand: dict) -> bool:
    return len({float(s) for s in hand.get("player_stacks") or [] if s and float(s) > 0}) > 1


def select_hand_size(hand: dict) -> str:
    """Only text entry points infer sizing. An explicit choice always wins."""
    requested = hand.get("solution_size")
    if requested is not None:
        validate_solution_size(hand, requested)
        return requested
    return "single" if supports_single_size(hand) and _distinct_known_stacks(hand) else "multi"


def match_single_stacks(hand: dict) -> SolverTree | None:
    """Match known physical seats to one catalog distribution for the entire hand."""
    if hand.get("solution_size") != "single" or not _distinct_known_stacks(hand):
        return None
    from src.solver.icm_modes import find_stacks
    from src.gtow.api import get_spot_solution

    values = [float(v) if v else None for v in hand["player_stacks"]]
    n = int(hand.get("players_at_table") or hand.get("num_players") or len(values))
    prefix = hand.get("preflop_actions", "").split("-")
    if len(values) != n or (n == 9 and prefix[0] != "F"):
        raise UnsupportedSolutionSize("無法對齊不等籌碼與座位，請確認桌上人數與位置。")
    seats = POSITION_ORDERS[n]
    hero = seats.index(hand["hero_position"])
    if n == 9 and not hero:
        raise UnsupportedSolutionSize("無法將九人桌 UTG 決策映射到八人桌。")
    offset = 8 - n
    line = (["F"] * offset + prefix[:hero])[max(0, -offset):]
    stacks = ([None] * offset + values)[-8:]
    # A shove followed by a flat can exist in the action list with zero reach.
    # Check these unambiguous prefixes before accepting the closest distribution.
    probe = ("C" in line and any(t.startswith("AI") for t in line)
             and all(t in ("F", "C") or t.startswith("AI") for t in line))
    normalized = "-".join("RAI" if t.startswith("AI") else t for t in line)
    # In a completed two-player line, match the two relevant stacks.
    # A first-orbit Hero fold must not let later action select the opponent.
    orbit = prefix[:n]
    if hero < len(orbit) and orbit[hero] == "F":
        orbit = orbit[:hero]
    opponents = [i for i, token in enumerate(orbit) if i != hero and token != "F"]
    pair = None
    if (len(opponents) == 1 and len(prefix) >= n and values[hero]
            and values[opponents[0]] and values[hero] != values[opponents[0]]):
        pair = (hero, opponents[0])
        stacks = [v if i - offset in pair else None for i, v in enumerate(stacks)]
    rejected = set()
    for _ in range(4):
        try:
            depth, provider_stacks = find_stacks(
                SINGLE_SIZE_GAMETYPE, stacks, "-".join(line),
                unequal_only=True, excluded_stacks=rejected,
            )
        except ValueError as exc:
            raise UnsupportedSolutionSize("找不到保留籌碼大小順序且有解的 Single Size 配置。") from exc
        if probe:
            sol = get_spot_solution(
                gametype=SINGLE_SIZE_GAMETYPE, depth=float(depth), stacks=provider_stacks,
                preflop_actions=normalized,
            )
            if (not sol or sol.get("warning") == "ZERO_RANGE" or not sol.get("action_solutions")
                    or sol.get("game", {}).get("active_position") != POSITION_ORDERS[8][hero + offset]):
                rejected.add(provider_stacks)
                continue
        mapped = [float(v) - 0.125 for v in provider_stacks.split("-")]
        changes = "、".join(
            f"{seats[i]} {v:g}→{mapped[i + offset]:g}bb"
            for i, v in enumerate(values) if v and v > 0 and i + offset >= 0
        )
        note = f"⚠ Single Size 不等籌碼近似（實際→解）{changes}。未提供的座位採用解庫配置，僅供策略參考。"
        if pair:
            note += f"依 {seats[hero]} 與 {seats[pair[1]]} 配對，其他座位的籌碼排序可能不同。"
        if rejected:
            note += "已略過無解或 ZERO_RANGE 的較近配置。"
        return SolverTree(SINGLE_SIZE_GAMETYPE, float(depth), provider_stacks, note)
    raise UnsupportedSolutionSize("鄰近的 Single Size 配置無解或 ZERO_RANGE，無法判定這手。")
