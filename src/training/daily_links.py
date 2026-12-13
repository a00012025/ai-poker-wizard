"""Choose the broad Trainer presets or this cycle's exact turn decision."""
from urllib.parse import parse_qsl, urlencode, urlsplit

from src.training.daily_flop import FLOP_NODES, flop_link
from src.training.daily_plan import NAMES, TARGET
from src.training.daily_turn import TURN_VARIANTS, turn_link
from src.training.trainer_url import (
    CAT_POSITIONS, DEPTH_BAND_DEPTHS, MTT_DEPTHS, _BASE_URL, _format_depth,
    build_drill_url, trainer_params,
)

_SEATS = [pos for group in CAT_POSITIONS.values() for pos in group]
_SHORTCUTS = {"rfi": "RFI", "bb": "vsOpen", "open": "vsOpen",
              "threebet": "vs3bet", "squeeze": "vsRaiseCall"}


def variant_count(node: str) -> int:
    if node not in NAMES:
        raise ValueError("未知訓練主題")
    return len(TURN_VARIANTS[node]) if is_custom(node) else 1


def is_custom(node: str) -> bool:
    return node in TURN_VARIANTS


def _preflop(node):
    # RFI intentionally mixes all With Limp depths. The separate short
    # exercise uses the No Limp family and excludes SB first-in.
    short = node == "short_rfi"
    depths = DEPTH_BAND_DEPTHS["short"] if short else list(MTT_DEPTHS)
    if short:
        node = "rfi"
    if node in _SHORTCUTS:
        openers = _SEATS[:-2] if short else _SEATS[:-1]
        heroes = {"rfi": openers, "bb": ["BB"], "open": _SEATS[1:-1],
                  "threebet": openers, "squeeze": _SEATS[2:]}[node]
        url = build_drill_url(_SHORTCUTS[node], "preflop", depths[0], heroes,
                              opponent_positions=openers if node == "bb" else None,
                              depths=depths, gametype="MTTGeneral")
        seats = "BB vs UTG–SB" if node == "bb" else f"{heroes[0]}–{heroes[-1]}"
    elif node == "limp":
        values = [_format_depth(depth) for depth in depths]
        p = trainer_params("MTTGeneral", values[len(values) // 2], ",".join(values))
        p.update(fh_start_spot="preflop", fh_actions="vsLimp", fh_hero="BB", fh_opponent="SB")
        seats = "BB vs SB"
        url = f"{_BASE_URL}?{urlencode(p)}"
    else:
        raise ValueError("未知訓練主題")
    parts = urlsplit(url)
    params = dict(parse_qsl(parts.query))
    params["fh_trainer_session"] = str(TARGET)
    family = "With Limp" if params["gmff_variant"] == "with_limps" else "No Limp"
    scope = f"{seats} · {depths[0]}–{depths[-1]}bb · {family}"
    return parts._replace(query=urlencode(params)).geturl(), scope


def daily_link(node: str, cycle: int, *, user_id: int) -> tuple[str, str]:
    if is_custom(node):
        return turn_link(node, cycle, user_id=user_id)
    if node in FLOP_NODES:
        return flop_link(node)
    return _preflop(node)
