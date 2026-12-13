"""Broad daily Flop exercises start at the street, before any board-specific action."""
from urllib.parse import urlencode

from src.training.daily_plan import TARGET
from src.training.trainer_url import (
    CAT_POSITIONS, MTT_DEPTHS, _BASE_URL, _format_depth, trainer_params,
)

_FIELD = CAT_POSITIONS["EP"] + CAT_POSITIONS["MP"] + CAT_POSITIONS["LP"]
_BLINDS = ["SB", "BB"]

# Hero, opponent, relative seat, pot filters. GTOW's Flop presets use lowercase
# "3bet" and include "iso" separately from checked-through limped pots.
FLOP_NODES = {
    "ip_blinds": (_FIELD, _BLINDS, "IP", "SRP"),
    "blinds_ip": (_BLINDS, _FIELD, "OOP", "SRP"),
    "oop_field": (_FIELD[:-1], _FIELD[1:], "OOP", "SRP"),
    "ip_field": (_FIELD[1:], _FIELD[:-1], "IP", "SRP"),
    "bvb": (_BLINDS, _BLINDS, None, "SRP,limp,iso"),
    "three_ip": (None, None, "IP", "3bet"),
    "three_oop": (None, None, "OOP", "3bet"),
}


def _seats(positions):
    return "SB/BB" if positions == _BLINDS else f"{positions[0]}–{positions[-1]}"


def flop_link(node: str) -> tuple[str, str]:
    hero, opponent, position, pots = FLOP_NODES[node]
    minimum = 20 if pots == "3bet" else 10
    depths = [_format_depth(d) for d in MTT_DEPTHS if d >= minimum]
    params = trainer_params("MTTGeneral", depths[len(depths) // 2], ",".join(depths))
    params.update(fh_start_spot="flop", fh_actions=pots, fh_trainer_session=str(TARGET))
    seats = "全位置"
    if hero:
        params.update(fh_hero=",".join(hero), fh_opponent=",".join(opponent))
        seats = f"{_seats(hero)} vs {_seats(opponent)}"
    if position:
        params["fh_rel_positions"] = position
        seats += f" · {position}"
    scope = f"{seats} · {minimum}–{MTT_DEPTHS[-1]}bb · With Limp"
    return f"{_BASE_URL}?{urlencode(params)}", scope
