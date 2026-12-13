"""Internal GTOW provider adapter for the provider-neutral poker solver MCP."""

from __future__ import annotations

import os
import re
from typing import Callable, Literal

from pydantic import BaseModel, ConfigDict, Field, model_validator
from src.post_session.aggregate_report import FlopFilters, Group, report_view, valid_selection
from src.post_session.solution_search import SolutionSearch, find_mode, mode_spot, search_solver_solutions
from src.post_session.pressure import icm_pressure
from src.solver.tree_policy import (
    CHIPEV_TREES, SINGLE_SIZE_GAMETYPE, UnsupportedSolutionSize, resolve_mtt_tree,
)

_USER_ID = re.compile(r"[1-9][0-9]{0,18}")
_LINE = r"^[A-Za-z0-9.%+_-]{0,256}$"
_FIRST_IN_POSITIONS = ("UTG", "UTG+1", "LJ", "HJ", "CO", "BTN", "SB")


class SpotQuery(BaseModel):
    """A poker solver node. Use first_in_position for an unopened preflop spot."""

    model_config = ConfigDict(extra="forbid")
    mode_id: int | None = Field(None, gt=0, description=(
        "Exact native configuration from search_solver_solutions. Preserve all returned fields. "
        "Use native preflop_actions, no padding or first_in_position."
    ))
    solution_size: Literal["multi", "single"] = Field(
        default="multi",
        description="MTT chip-EV sizing for this hand. Use single only on request. Replay from preflop when switching, since action codes differ.",
    )
    gametype: str = Field(
        default="MTTGeneral", pattern=r"^[A-Za-z0-9_]{1,64}$",
        description="Solver configuration. The default is an 8-handed tournament chip-EV tree with BB ante; it does not model ICM. Eligible tournament nodes automatically use the depth-appropriate solution family.",
    )
    effective_bb: float = Field(
        default=30, gt=0, le=10000, allow_inf_nan=False,
        description="Effective stack in big blinds, e.g. 20 for a 20bb spot.",
    )
    solver_depth: float | None = Field(
        default=None, gt=0, le=10000, allow_inf_nan=False,
        description="Exact solver depth from a returned spot or resolve_icm_spot. Keep its gametype and ordered stacks together for unequal-stack single size or ICM. Otherwise leave unset for nearest-depth matching.",
    )
    icm_requested_percent: float | None = Field(
        default=None, gt=0, le=100, allow_inf_nan=False,
        description="For a non-final-table ICM node, the user's stated percentage of the field remaining. Copy this from parse_hand_text or resolve_icm_spot; near bubble means 15.2 unless a specific percent was stated. The server verifies the gametype is the closest available stage before querying.",
    )
    first_in_position: Literal["UTG", "UTG+1", "LJ", "HJ", "CO", "BTN", "SB"] | None = Field(
        default=None,
        description="For an unopened preflop decision, name the acting position. Earlier seats are treated as folded. Example: BTN 20bb first-in uses effective_bb=20 and first_in_position=BTN. Do not combine with preflop_actions or a board.",
    )
    stacks: str = Field(default="", pattern=r"^[0-9.\-]{0,256}$",
                        description="Optional solver-specific stack configuration; leave empty for MTTGeneral chip EV.")
    preflop_actions: str = Field(
        default="", pattern=_LINE,
        description="Action history before the acting player's decision. In the 8-handed MTT tree, order is UTG, UTG+1, LJ, HJ, CO, BTN, SB, BB. Codes: F=fold, C=call, R2=raise to 2bb, RAI=all-in. Use first_in_position instead for unopened first-in spots.",
    )
    board: str = Field(default="", pattern=r"^(?:[2-9TJQKA][cdhs]){0,5}$",
                       description="Postflop board cards as rank plus suit, e.g. AsKd2h. Leave empty for preflop.")
    flop_actions: str = Field(default="", pattern=_LINE,
                              description="Flop action history using the same dash-separated action codes; leave empty preflop.")
    turn_actions: str = Field(default="", pattern=_LINE,
                              description="Turn action history; leave empty before the turn.")
    river_actions: str = Field(default="", pattern=_LINE,
                               description="River action history; leave empty before the river.")

    @model_validator(mode="after")
    def valid_board_and_lines(self):
        if self.gametype == SINGLE_SIZE_GAMETYPE and "solution_size" not in self.model_fields_set:
            self.solution_size = "single"
        if ("_ICM" in self.gametype
                and not re.search(r"(?:FT|T2|T3)$", self.gametype)
                and self.icm_requested_percent is None):
            raise ValueError("icm_requested_percent is required for non-final-table ICM nodes; call resolve_icm_spot first")
        if self.first_in_position is not None:
            if self.mode_id or self.gametype not in CHIPEV_TREES or self.preflop_actions or self.board:
                raise ValueError("first_in_position requires a tournament chip-EV preflop node with no action history or board")
        cards = re.findall(r"[2-9TJQKA][cdhs]", self.board)
        count = len(cards)
        if count not in (0, 3, 4, 5) or len(set(cards)) != count:
            raise ValueError("board must contain zero or three to five distinct cards")
        self._validate_street(count)
        return self

    def _validate_street(self, count: int) -> None:
        if ((count < 3 and self.flop_actions) or (count < 4 and self.turn_actions)
                or (count < 5 and self.river_actions)):
            raise ValueError("action prefix extends beyond the board")

    def navigation_spot(self, params: dict | None = None) -> dict:
        """Report the destination tree after padding seats or advancing a branch."""
        spot = self.model_dump()
        if self.mode_id is None and self.gametype in CHIPEV_TREES:
            if params is None:
                params, _ = self.provider_params()
            spot["gametype"] = params["gametype"]
            if self.solution_size == "single":
                spot.update(stacks=params["stacks"], solver_depth=params["depth"])
        return spot

    def provider_params(self) -> tuple[dict, float]:
        from src.gtow.api import nearest_cash_depth, nearest_depth
        from src.solver.tree_policy import select_mtt_analysis_gametype

        params = self.model_dump(exclude={"effective_bb", "solver_depth", "first_in_position",
                                          "icm_requested_percent", "solution_size", "mode_id"})
        if self.mode_id is not None:
            # The verified catalogue binds this exact depth, sizing, family and seat order.
            params["depth"] = self.solver_depth
            return params, self.effective_bb
        if self.first_in_position is not None:
            params["preflop_actions"] = "-".join("F" for _ in range(_FIRST_IN_POSITIONS.index(self.first_in_position)))
        if self.solution_size == "single":
            if self.icm_requested_percent is not None:
                raise UnsupportedSolutionSize("Single size is unavailable for ICM.")
            bb = self.solver_depth - 0.125 if self.solver_depth else self.effective_bb
            tree = resolve_mtt_tree(self.gametype, bb, "single")
            if self.stacks and self.solver_depth is not None:
                # An unequal-stack tree's depth can lie outside the symmetric grid.
                stacks = self.stacks.split("-")
                if len(stacks) != 8 or not all(
                    re.fullmatch(r"[0-9]+(?:\.[0-9]+)?", stack) and float(stack) > 0
                    for stack in stacks
                ):
                    raise UnsupportedSolutionSize("Expected eight positive ordered stacks.")
                params.update(gametype=tree.gametype, depth=self.solver_depth)
                return params, bb
            if ((self.stacks and self.stacks != tree.stacks)
                    or (self.solver_depth and self.solver_depth != tree.depth)):
                raise UnsupportedSolutionSize("Copy solver_depth and stacks together from the resolved spot.")
            params.update(gametype=tree.gametype, stacks=tree.stacks, depth=tree.depth)
            return params, tree.depth - 0.125
        if self.gametype == SINGLE_SIZE_GAMETYPE:
            raise UnsupportedSolutionSize("Replay the hand from preflop to switch to multi.")

        if "_ICM" in self.gametype and self.icm_requested_percent is not None:
            from src.solver.icm_modes import find_gametype
            match = re.search(r"ICM(PKO)?(\d+)m(\d+)PT", self.gametype)
            if not match:
                raise ValueError("ICM configuration lacks table and field size metadata")
            expected = find_gametype(
                players_at_table=int(match.group(2)), pko=bool(match.group(1)),
                tournament_size=int(match.group(3)),
                players_remaining_percent=self.icm_requested_percent,
            )
            if expected != self.gametype:
                raise ValueError("ICM stage mismatch: resolve_icm_spot for the stated tournament phase")

        is_cash = self.gametype.startswith("Cash")
        depth = (self.solver_depth if self.solver_depth is not None else
                 nearest_cash_depth(self.effective_bb) if is_cash else
                 nearest_depth(self.effective_bb))
        params["gametype"] = select_mtt_analysis_gametype(
            self.gametype,
            depth - 0.125 if not is_cash else depth,
            preflop_actions=params["preflop_actions"],
            first_in_position=self.first_in_position,
            players_at_table=8,
        )
        params["depth"] = depth
        return params, depth if is_cash else depth - 0.125


class ReportSpot(SpotQuery):
    """A decision across all flops (empty board) or all turns (fixed flop)."""

    preflop_actions: str = Field(min_length=1, pattern=_LINE, description="Complete solver preflop line.")
    board: str = Field(default="", pattern=r"^(?:[2-9TJQKA][cdhs]){0,3}$",
                       description="Omit for all flops. Supply only the fixed flop for all turns.")

    def _validate_street(self, count: int) -> None:
        if count not in (0, 3) or self.river_actions or (not count and self.turn_actions):
            raise ValueError("Only flop or turn reports are supported")
        if count and not self.flop_actions:
            raise ValueError("A turn report requires the completed flop line")


class ProviderAccessDenied(Exception):
    pass


def owner_session(owner: str):
    from src.gtow.api import token_scope
    from src.gtow.credentials import get_synced_credentials

    if not _USER_ID.fullmatch(owner) or os.getenv("GTOW_USER_ID", owner) != owner:
        raise PermissionError("verified identity missing or conflicts with GTOW_USER_ID")
    user_id = int(owner)
    credentials = get_synced_credentials(user_id)
    return token_scope(credentials.access_token, credentials.client_id, user_id)


def _fetch_for_user(user_id: int, endpoint: str, params: dict) -> dict | list[dict] | None:
    """Bypass shared cache for direct queries on the verified user's session."""
    from src.gtow.api import API_BASE, _get_with_retry

    path = {"game-modes": "/v4/game-modes/",
            "bubble-factors": "/v4/bubble-factors/",
            "aggregated-report": "/v4/aggregated-report/",
            "next-actions": "/v4/game-points/next-actions/",
            "spot-solution": "/v4/solutions/spot-solution/"}[endpoint]
    with owner_session(str(user_id)):
        if endpoint == "aggregated-report":
            response = _get_with_retry(API_BASE + path, params, post_json=True)
        else:
            response = _get_with_retry(API_BASE + path, params)
        if response.status_code == 403:
            raise ProviderAccessDenied()
        if response.status_code in (204, 404):
            return None
        response.raise_for_status()
        return response.json()


def _solver_actions(solution: dict) -> list[dict]:
    """Expose advertised sizes and aggregate frequencies without prose parsing."""
    actions = []
    for row in solution.get("action_solutions") or []:
        action = row.get("action") or {}
        try:
            betsize = float(action["betsize"]) if action.get("betsize") is not None else None
            fraction = (float(action["betsize_by_pot"])
                        if action.get("betsize_by_pot") is not None else None)
        except (TypeError, ValueError):
            betsize, fraction = None, None
        actions.append({"code": action.get("code"), "betsize_bb": betsize,
                        "pot_fraction": fraction,
                        "display_name": action.get("display_name"),
                        "frequency": row.get("total_frequency"),
                        "combos": row.get("total_combos")})
    return actions


def _format_solution(solution: dict, position: str, hand: str | None) -> dict:
    from src.solver.gto_formatter import format_action_summary, format_hand_detail, format_range_by_action

    answer = {"summary": format_action_summary(solution),
              "range": format_range_by_action(solution, position),
              "actions": _solver_actions(solution)}
    if hand:
        answer["hand_strategy"] = format_hand_detail(solution, hand, position)
    return answer


def _hand_outside_solver_range(solution: dict, position: str, hand: str) -> bool:
    """Check exact combo occupancy before presenting a node as hand evidence."""
    from src.solver.strategy import (combo_index_for_hand, normalize_hand_name,
                               _combo_idx_in_player_range)

    player = next((item for item in solution.get("players_info", [])
                   if item.get("player", {}).get("position") == position), None)
    if not player:
        return False
    range_weights = player.get("range") or []
    combo_index = combo_index_for_hand(hand)
    if len(range_weights) == 1326 and combo_index is not None:
        return not _combo_idx_in_player_range(solution, position, combo_index)
    if len(range_weights) == 169:
        hand_row = (player.get("simple_hand_counters") or {}).get(
            normalize_hand_name(hand))
        if hand_row is not None:
            return float(hand_row.get("total_frequency") or 0) < 1e-12
    return False


class LiveGTOW:
    def __init__(self, fetch: Callable[[int, str, dict], dict | list[dict] | None] = _fetch_for_user):
        self.fetch = fetch

    @staticmethod
    def _user_id(owner: str) -> int | None:
        return int(owner) if _USER_ID.fullmatch(owner) else None

    def _catalog(self, user_id: int, gametype: str | None = None) -> list[dict]:
        params = {"variant_in": "NLHOLDEM"}
        params.update({"name_in": gametype} if gametype else {"format_in": "MTT"})
        return self.fetch(user_id, "game-modes", params) or []

    def search(self, owner: str, query: SolutionSearch) -> dict:
        user_id = self._user_id(owner)
        if not user_id:
            return {"status": "invalid_identity"}
        try:
            return search_solver_solutions(self._catalog(user_id), query)
        except ProviderAccessDenied:
            return {"status": "access_denied"}

    def _mode(self, user_id: int, spot: SpotQuery):
        catalog = self._catalog(user_id, spot.gametype)
        if spot.mode_id is not None:
            match = find_mode(catalog, spot.mode_id)
            if match:
                expected = mode_spot(*match)
                if all(getattr(spot, key) == value for key, value in expected.items()):
                    return match
        else:
            # resolve_icm_spot returns an ordered configuration without a catalogue id.
            for family in catalog:
                if family["name"] != spot.gametype:
                    continue
                for mode in family["game_modes"]:
                    if (float(mode["depth"]) == spot.solver_depth
                            and "-".join(mode.get("stacks") or []) == spot.stacks):
                        return find_mode([family], mode["id"])
        return None

    def pressure(self, owner: str, spot: SpotQuery, hero: str | None, villain: str | None) -> dict:
        user_id = self._user_id(owner)
        if not user_id:
            return {"status": "invalid_identity"}
        if "_ICM" not in spot.gametype or not spot.stacks or not spot.solver_depth:
            return {"status": "invalid_solution", "reason": "Use a resolved ICM or PKO spot."}
        try:
            params, _ = spot.provider_params()
            match = self._mode(user_id, spot)
            if not match:
                return {"status": "mode_mismatch"}
            data = self.fetch(user_id, "bubble-factors",
                              {key: params[key] for key in ("gametype", "depth", "stacks")})
        except ProviderAccessDenied:
            return {"status": "access_denied"}
        except ValueError:
            return {"status": "invalid_solution"}
        if not data:
            return {"status": "no_solution"}
        return {"spot": spot.model_dump(), **icm_pressure(data, *match, hero, villain)}

    def study(self, owner: str, spot: SpotQuery, analyze: Callable, **options) -> dict:
        result = self._query(owner, spot, "spot-solution")
        if result["status"] != "ok":
            return result
        data = result.pop("data")
        return result | analyze(data, **options)

    def _query(self, owner: str, spot: SpotQuery, endpoint: str,
               report_params: dict | None = None) -> dict:
        user_id = self._user_id(owner)
        if user_id is None:
            return {"status": "invalid_identity"}
        try:
            params, resolved_depth_bb = spot.provider_params()
        except UnsupportedSolutionSize as exc:
            return {"status": "unsupported_solution", "reason": str(exc)}
        except ValueError as exc:
            return {"status": "invalid_icm_stage", "reason": str(exc)}
        resolved_spot = spot.navigation_spot(params)
        if endpoint == "aggregated-report":
            params.update(limit=99999, offset=0, **(report_params or {}))
            if not spot.board:
                params.pop("board")
        try:
            if spot.mode_id is not None:
                match = self._mode(user_id, spot)
                if not match:
                    return {"status": "mode_mismatch", "spot": resolved_spot}
                if spot.board and match[0]["info"].get("spots") == "preflop_only":
                    return {"status": "unsupported_solution", "reason": "preflop_only", "spot": resolved_spot}
            data = self.fetch(user_id, endpoint, params)
        except ProviderAccessDenied:
            return {"status": "access_denied", "spot": resolved_spot}
        if data is None:
            return {"status": "no_solution", "spot": resolved_spot,
                    "resolved_depth_bb": resolved_depth_bb}
        if (spot.mode_id or spot.solution_size == "single") and data.get("warning") == "ZERO_RANGE":
            return {"status": "no_solution", "reason": "ZERO_RANGE", "spot": resolved_spot,
                    "resolved_depth_bb": resolved_depth_bb}
        return {"status": "ok", "data": data, "spot": resolved_spot,
                "resolved_depth_bb": resolved_depth_bb,
                "depth_approximation": abs(resolved_depth_bb - spot.effective_bb) > 1e-8}

    def aggregate_report(self, owner: str, spot: ReportSpot, *, hand: str | None = None,
                         group: Group | None = None, filters: FlopFilters | None = None,
                         cards: list[str] | None = None, group_values: list[str] | None = None,
                         sort_action: str | None = None, descending: bool = True,
                         offset: int = 0, limit: int = 50) -> dict:
        if group and ((group == "CARD_RANKS" and not spot.board)
                      or (spot.board and group not in ("SUITS", "PAIRING", "CARD_RANKS"))):
            return {"status": "invalid_group"}
        if (group and cards) or (group_values and not group):
            return {"status": "invalid_selection"}
        applied = filters.model_dump(exclude_none=True) if filters else {}
        if spot.board and applied:
            return {"status": "invalid_filters"}
        if hand is not None:
            if (not spot.board or not re.fullmatch(r"(?:[2-9TJQKA][cdhs]){2}", hand)
                    or hand[:2] == hand[2:] or hand[:2] in spot.board or hand[2:] in spot.board):
                return {"status": "invalid_hand"}
        if not valid_selection(spot.board + (hand or ""), cards):
            return {"status": "invalid_cards"}
        params = applied | ({"group": group} if group else {})
        if hand:
            params["hand"] = hand
        result = self._query(owner, spot, "aggregated-report", params)
        if result["status"] != "ok":
            return result
        data = result.pop("data")
        try:
            return result | report_view(data, spot.board, group, group_values or cards,
                                        applied, hand, sort_action, descending, offset, limit)
        except (KeyError, TypeError, AttributeError):
            return result | {"status": "invalid_report"}

    def next_actions(self, owner: str, spot: SpotQuery) -> dict:
        result = self._query(owner, spot, "next-actions")
        if result["status"] != "ok":
            return result
        rows = result["data"].get("next_actions", {}).get("available_actions", [])
        actions = [row.get("action", row) for row in rows]
        return {"status": "ok", "spot": result["spot"], "actions": actions,
                "resolved_depth_bb": result["resolved_depth_bb"],
                "depth_approximation": result["depth_approximation"]}

    def strategy(self, owner: str, spot: SpotQuery, hand: str | None = None) -> dict:
        if hand is not None:
            exact = re.fullmatch(r"(?:[2-9TJQKA][cdhs]){2}", hand)
            klass = re.fullmatch(r"[2-9TJQKA]{2}[so]?", hand)
            if not exact and not klass:
                return {"status": "invalid_hand"}
            if exact and (hand[:2] == hand[2:] or hand[:2] in spot.board or hand[2:] in spot.board):
                return {"status": "invalid_hand"}
            if klass and ((hand[0] == hand[1]) != (len(hand) == 2)):
                return {"status": "invalid_hand"}
        result = self._query(owner, spot, "spot-solution")
        if result["status"] != "ok":
            return result
        data = result["data"]
        position = data["game"]["active_position"]
        offrange = hand and _hand_outside_solver_range(data, position, hand)
        response = {"status": "offrange" if offrange else "ok", "spot": result["spot"],
                    "position": position, "resolved_depth_bb": result["resolved_depth_bb"],
                    "depth_approximation": result["depth_approximation"],
                    **_format_solution(data, position, None if offrange else hand)}
        if offrange:
            response["reason"] = "exact_hand_outside_node_range"
        player_info = next((pi for pi in data["players_info"]
                            if pi["player"]["position"] == position), None)
        action_ranges: dict[str, list[dict]] = {}
        if player_info:
            for hand_name, hand_data in player_info.get("simple_hand_counters", {}).items():
                for code, frequency in hand_data.get("actions_total_frequencies", {}).items():
                    if frequency < 0.001:
                        continue
                    action_ranges.setdefault(code, []).append({
                        "hand": hand_name,
                        "frequency": frequency,
                        "combos": hand_data.get("actions_total_combos", {}).get(code, 0),
                    })
        for hands in action_ranges.values():
            hands.sort(key=lambda item: (-item["frequency"], item["hand"]))
        response["action_ranges"] = action_ranges
        return response

    def range_chart(self, owner: str, spot: SpotQuery) -> dict:
        """Render the same 13x13 solver range grid used by the Telegram bot."""
        result = self._query(owner, spot, "spot-solution")
        if result["status"] != "ok":
            return result
        from src.solver.range_image import generate_range_grid

        data = result["data"]
        position = data["game"]["active_position"]
        street = data["game"].get("current_street", {}).get("type", "")
        title = f"{position} {result['resolved_depth_bb']:g}bb {street}"
        png = generate_range_grid(data, position, title=title)
        return {
            "status": "ok", "spot": result["spot"], "position": position, "street": street,
            "resolved_depth_bb": result["resolved_depth_bb"],
            "depth_approximation": result["depth_approximation"],
            "note": ("Postflop cells aggregate suit-specific combos; query_spot_solution "
                     "with an exact four-card hand for combo-level strategy."
                     if street.lower() != "preflop" else "Preflop 169-hand-class range."),
            "png": png,
        }
