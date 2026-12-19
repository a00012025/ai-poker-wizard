"""Rotate exact heads-up SRP turn decisions without fixing the practice board."""
from typing import NamedTuple
from urllib.parse import parse_qsl, urlencode, urlsplit

from src.gtow import api
from src.gtow.action_resolver import resolve_actions_for_deviation
from src.training.custom_url import build_custom_spot_url
from src.training.daily_plan import TARGET


class TurnSpot(NamedTuple):
    depth: int
    preflop: str
    seats: tuple[str, str]  # OOP, IP
    flop: str
    turn: str  # actions before hero's decision


_BTN_BB = "F-F-F-F-F-R2-F-C"
_CO_BB = "F-F-F-F-R2-F-F-C"
_UTG_BB = "R2-F-F-F-F-F-F-C"
_UTG_BTN = "R2-F-F-F-F-C-F-F"

TURN_VARIANTS = {
    "turn_xx": (
        TurnSpot(30, _BTN_BB, ("BB", "BTN"), "XX", ""),
        TurnSpot(20, _BTN_BB, ("BB", "BTN"), "XX", "B"),
        TurnSpot(50, _CO_BB, ("BB", "CO"), "XX", "X"),
        TurnSpot(80, _UTG_BB, ("BB", "UTG"), "XX", "XB"),
    ),
    "turn_bc": (
        TurnSpot(30, _BTN_BB, ("BB", "BTN"), "XBC", "X"),
        TurnSpot(20, _BTN_BB, ("BB", "BTN"), "XBC", "XB"),
        TurnSpot(50, _UTG_BTN, ("UTG", "BTN"), "BC", ""),
        TurnSpot(80, _UTG_BTN, ("UTG", "BTN"), "BC", "B"),
    ),
    "turn_xrc": (
        TurnSpot(30, _BTN_BB, ("BB", "BTN"), "XBRC", ""),
        TurnSpot(20, _BTN_BB, ("BB", "BTN"), "XBRC", "B"),
        TurnSpot(50, _CO_BB, ("BB", "CO"), "XBRC", "XB"),
        TurnSpot(80, _CO_BB, ("BB", "CO"), "XBRC", "X"),
    ),
}


def _actions(seats, sequence):
    fractions = {"B": 1 / 3, "R": 1 / 2}
    return [{"position": seats[i % 2], "action": token,
             **({"pot_fraction": fractions[token]} if token in fractions else {})}
            for i, token in enumerate(sequence)]


def _resolve(spot):
    # This board only selects replayable bet/raise codes in the chosen tree.
    hero = spot.seats[len(spot.turn) % 2]
    flop, turn = "As7d2c", "4h"
    hand = dict(hero_position=hero, effective_bb=spot.depth, preflop_actions=spot.preflop,
                streets=[{"board": flop, "actions": _actions(spot.seats, spot.flop)},
                         {"card": turn, "actions": _actions(spot.seats, spot.turn)}])
    index = len(spot.turn) // 2
    resolved = resolve_actions_for_deviation(hand, "turn", index)
    params = {k: resolved[k] for k in ("gametype", "depth", "preflop_actions",
                                       "flop_actions", "turn_actions")}
    target = api.get_next_actions(**params, board=flop + turn)["next_actions"]
    game = target["game"]
    if (not target.get("available_actions") or game["active_position"] != hero
            or game["current_street"]["type"] != "TURN"):
        raise ValueError("GTOW 無法確認指定轉牌行動線")
    url = build_custom_spot_url(hand, "turn", index, "SRP", resolved=resolved)
    return url, f"{hero} vs {resolved['villain_pos']} · {spot.depth}bb"


def turn_link(node: str, cycle: int, *, user_id: int) -> tuple[str, str]:
    variants = TURN_VARIANTS[node]
    spot = variants[(cycle - 1) % len(variants)]
    if api.has_scoped_transport():
        if api.current_identity()[2] != user_id:
            raise ValueError("Mismatched solver identity")
        url, scope = _resolve(spot)
    else:
        from src.gtow.credentials import get_user_credentials
        identity = get_user_credentials(user_id)
        with api.token_scope(identity.access_token, identity.client_id, user_id):
            url, scope = _resolve(spot)
    parts = urlsplit(url)
    params = dict(parse_qsl(parts.query))
    params["fh_trainer_session"] = str(TARGET)
    family = "With Limp" if params["gmff_variant"] == "with_limps" else "No Limp"
    return parts._replace(query=urlencode(params)).geturl(), f"{scope} · {family}"
