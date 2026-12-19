"""Choose the broad Trainer presets or this cycle's exact turn decision."""
from urllib.parse import parse_qsl, urlencode, urlsplit

from src.training.daily_flop import FLOP_NODES, flop_link
from src.training.daily_plan import NAMES, TARGET
from src.training.daily_ranges import DAILY_GROUPS
from src.training.daily_turn import TURN_VARIANTS, turn_link
from src.training.trainer_url import (
    CAT_POSITIONS, DEPTH_BAND_DEPTHS, MTT_DEPTHS, _BASE_URL, _format_depth,
    build_drill_url, trainer_params,
)

_SEATS = [pos for group in CAT_POSITIONS.values() for pos in group]
_FIELD = _SEATS[:-2]
_SHORTCUTS = {
    "rfi": ("RFI", _FIELD, None),
    "short_rfi": ("RFI", _FIELD, None),
    "bb": ("vsOpen", ["BB"], _FIELD),
    "open": ("vsOpen", _SEATS[1:-1], _FIELD),
    "threebet": ("vs3bet", _FIELD, None),
    "squeeze": ("vsRaiseCall", _SEATS[2:], None),
}


def variant_count(node: str) -> int:
    if node not in NAMES:
        raise ValueError("未知訓練主題")
    return len(TURN_VARIANTS[node]) if is_custom(node) else 1


def is_custom(node: str) -> bool:
    return node in TURN_VARIANTS


def preflop_link(node):
    depths = list(MTT_DEPTHS)
    if node == "short_rfi":
        depths = DEPTH_BAND_DEPTHS["short"]
    elif node == "rfi":
        depths = DEPTH_BAND_DEPTHS["medium"] + DEPTH_BAND_DEPTHS["large"]

    if node in _SHORTCUTS:
        action, heroes, opponents = _SHORTCUTS[node]
        url = build_drill_url(action, "preflop", depths[0], heroes,
                              opponent_positions=opponents, depths=depths)
        seats = heroes[0] if len(heroes) == 1 else f"{heroes[0]}–{heroes[-1]}"
        if opponents:
            seats += f" vs {opponents[0]}–{opponents[-1]}"
    elif node == "bvb_preflop":
        # GTOW Blind vs Blind starts at the blind open or BB response. Street
        # mode keeps SB follow-ups without adding cold 3-bets against the field.
        values = [_format_depth(depth) for depth in depths]
        p = trainer_params("MTTGeneral", values[len(values) // 2], ",".join(values))
        p.update(fh_start_spot="preflop", fh_actions="RFI,vsSRP,vsLimp",
                 fh_hero="SB,BB", fh_opponent="BB,SB", fh_alternate="on")
        seats = "SB ↔ BB"
        url = f"{_BASE_URL}?{urlencode(p)}"
    else:
        raise ValueError("未知訓練主題")
    parts = urlsplit(url)
    params = dict(parse_qsl(parts.query))
    params["fh_trainer_session"] = str(TARGET)
    family = "With Limp" if params["gmff_variant"] == "with_limps" else "No Limp"
    scope = f"{seats} · {depths[0]}–{depths[-1]}bb · {family}"
    if groups := DAILY_GROUPS.get(node):
        params["fh_groups"] = ",".join(groups)
        scope += f" · {len(groups)} 種起手牌"
    return parts._replace(query=urlencode(params)).geturl(), scope


def daily_link(node: str, cycle: int, *, user_id: int) -> tuple[str, str]:
    if is_custom(node):
        return turn_link(node, cycle, user_id=user_id)
    if node in FLOP_NODES:
        return flop_link(node)
    return preflop_link(node)
