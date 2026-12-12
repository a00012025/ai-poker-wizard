"""Select the same available MTT ChipEV solution family as Trainer drills.

The no-limp family is available at 8–25bb. Deeper and sub-8bb trees use
MTTGeneral; SB first-in retains its limp option at every depth. Cash, HU,
and ICM families keep their own provider configuration.
"""

from __future__ import annotations

from gtow_trainer_url import trainer_gametype_for_spot
from position_constants import POSITION_ORDERS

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
