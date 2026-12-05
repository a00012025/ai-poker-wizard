"""Internal GTOW provider adapter for the provider-neutral poker solver MCP."""

from __future__ import annotations

import os
import re
from typing import Callable

from pydantic import BaseModel, ConfigDict, Field, model_validator

_USER_ID = re.compile(r"[1-9][0-9]{0,18}")
_LINE = r"^[A-Za-z0-9.%+_-]{0,256}$"


class SpotQuery(BaseModel):
    """A solved node in the existing provider's game-point notation."""

    model_config = ConfigDict(extra="forbid")
    gametype: str = Field(default="MTTGeneral", pattern=r"^[A-Za-z0-9_]{1,64}$")
    effective_bb: float = Field(default=30, gt=0, le=10000, allow_inf_nan=False)
    stacks: str = Field(default="", pattern=r"^[0-9.\-]{0,256}$")
    preflop_actions: str = Field(default="", pattern=_LINE)
    board: str = Field(default="", pattern=r"^(?:[2-9TJQKA][cdhs]){0,5}$")
    flop_actions: str = Field(default="", pattern=_LINE)
    turn_actions: str = Field(default="", pattern=_LINE)
    river_actions: str = Field(default="", pattern=_LINE)

    @model_validator(mode="after")
    def valid_board_and_lines(self):
        cards = re.findall(r"[2-9TJQKA][cdhs]", self.board)
        count = len(cards)
        if count not in (0, 3, 4, 5) or len(set(cards)) != count:
            raise ValueError("board must contain zero or three to five distinct cards")
        if ((count < 3 and self.flop_actions) or (count < 4 and self.turn_actions)
                or (count < 5 and self.river_actions)):
            raise ValueError("action prefix extends beyond the board")
        return self

    def provider_params(self) -> tuple[dict, float]:
        from gto_api import nearest_cash_depth, nearest_depth

        is_cash = self.gametype.startswith("Cash")
        depth = (nearest_cash_depth(self.effective_bb) if is_cash
                 else nearest_depth(self.effective_bb))
        params = self.model_dump(exclude={"effective_bb"})
        params["depth"] = depth
        return params, depth if is_cash else depth - 0.125


class ProviderAccessDenied(Exception):
    pass


def _fetch_for_user(user_id: int, endpoint: str, params: dict) -> dict | None:
    """Use only this authenticated user's synchronized session, without shared cache."""
    process_user = os.environ.get("GTOW_USER_ID")
    if process_user is not None and process_user != str(user_id):
        raise PermissionError("GTOW_USER_ID conflicts with the verified Telegram identity")
    from gto_api import API_BASE, _get_with_retry, clear_user_token, set_user_token
    from gto_credentials import get_synced_credentials

    credentials = get_synced_credentials(user_id)
    set_user_token(credentials.access_token, credentials.client_id, user_id)
    try:
        path = {
            "next-actions": "/v4/game-points/next-actions/",
            "spot-solution": "/v4/solutions/spot-solution/",
        }[endpoint]
        response = _get_with_retry(API_BASE + path, params)
        if response.status_code == 403:
            raise ProviderAccessDenied()
        if response.status_code in (204, 404):
            return None
        response.raise_for_status()
        return response.json()
    finally:
        clear_user_token()


class LiveGTOW:
    def __init__(self, fetch: Callable[[int, str, dict], dict | None] = _fetch_for_user):
        self.fetch = fetch

    @staticmethod
    def _user_id(owner: str) -> int | None:
        return int(owner) if _USER_ID.fullmatch(owner) else None

    def _query(self, owner: str, spot: SpotQuery, endpoint: str) -> dict:
        user_id = self._user_id(owner)
        if user_id is None:
            return {"status": "invalid_identity"}
        params, resolved_depth_bb = spot.provider_params()
        try:
            data = self.fetch(user_id, endpoint, params)
        except ProviderAccessDenied:
            return {"status": "access_denied"}
        if data is None:
            return {"status": "no_solution"}
        return {"status": "ok", "data": data,
                "resolved_depth_bb": resolved_depth_bb,
                "depth_approximation": abs(resolved_depth_bb - spot.effective_bb) > 1e-8}

    def next_actions(self, owner: str, spot: SpotQuery) -> dict:
        result = self._query(owner, spot, "next-actions")
        if result["status"] != "ok":
            return result
        rows = result["data"].get("next_actions", {}).get("available_actions", [])
        actions = [row.get("action", row) for row in rows]
        return {"status": "ok", "spot": spot.model_dump(), "actions": actions,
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
        from gto_formatter import format_action_summary, format_hand_detail, format_range_overview

        data = result["data"]
        position = data["game"]["active_position"]
        response = {"status": "ok", "spot": spot.model_dump(), "position": position,
                    "resolved_depth_bb": result["resolved_depth_bb"],
                    "depth_approximation": result["depth_approximation"],
                    "summary": format_action_summary(data),
                    "actions": [{"code": row["action"]["code"],
                                 "frequency": row.get("total_frequency"),
                                 "combos": row.get("total_combos")}
                                for row in data["action_solutions"]]}
        if hand:
            response["hand_strategy"] = format_hand_detail(data, hand, position)
        else:
            response["range"] = format_range_overview(data, position)
        return response
