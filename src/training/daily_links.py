"""Choose the broad Trainer presets or this cycle's exact turn decision."""
from urllib.parse import parse_qsl, urlencode, urlsplit

from src.solver.tree_policy import SINGLE_SIZE_GAMETYPE
from src.training.daily_flop import FLOP_NODES, flop_link, flop_variant_count
from src.training.daily_plan import NAMES, TARGET, preflop_parts
from src.training.daily_ranges import DAILY_GROUPS
from src.training.daily_turn import TURN_VARIANTS, turn_link
from src.training.trainer_url import (
    CAT_POSITIONS, DEPTH_BAND_DEPTHS, MTT_DEPTHS, _BASE_URL, _format_depth,
    build_drill_url, trainer_params,
)

_SEATS = [pos for group in CAT_POSITIONS.values() for pos in group]
_FIELD = _SEATS[:-2]
# Trainer requires one valid initial solution even for a multi-stack filter.
# Near, Far and Big stack are selected together. No stacks_list constraint.
_SEEDS = {20: (50, 18, 22, 24, 16, 12, 14, 4), 30: (15, 20, 50, 35, 40, 25, 10, 45)}
_AVERAGES = {"rfi": (40, 30), "short_rfi": (20,)}
_TREES = {"chip": SINGLE_SIZE_GAMETYPE, "icm": "MTTGeneral_ICM8m1000PTBUBBLE152PT"}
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
    if node in FLOP_NODES:
        return flop_variant_count(node)
    return len(TURN_VARIANTS[node]) if is_custom(node) else 1


def is_custom(node: str) -> bool:
    return node in TURN_VARIANTS


def preflop_link(node):
    mode, spot = preflop_parts(node)
    depths = list(MTT_DEPTHS)
    if spot == "short_rfi":
        depths = DEPTH_BAND_DEPTHS["short"]
    elif spot == "rfi":
        depths = DEPTH_BAND_DEPTHS["medium"] + DEPTH_BAND_DEPTHS["large"]

    if spot in _SHORTCUTS:
        action, heroes, opponents = _SHORTCUTS[spot]
        url = build_drill_url(action, "preflop", depths[0], heroes,
                              opponent_positions=opponents, depths=depths)
        seats = heroes[0] if len(heroes) == 1 else f"{heroes[0]}–{heroes[-1]}"
        if opponents:
            seats += f" vs {opponents[0]}–{opponents[-1]}"
    elif spot == "bvb_preflop":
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
    if mode == "standard":
        family = "With Limp" if params["gmff_variant"] == "with_limps" else "No Limp"
        scope = f"{seats} · {depths[0]}–{depths[-1]}bb · {family}"
    else:
        averages = _AVERAGES.get(spot, (40, 30, 20))
        seed = _SEEDS[averages[-1]]
        params.pop("depth_list")
        params.pop("gmff_variant")
        params.update(
            gametype=_TREES[mode], depth=_format_depth(seed[0]),
            stacks="-".join(map(_format_depth, seed)),
            average_stack=",".join(map(str, averages)), gmff_players="8",
            gmff_stacks_type="ASYMMETRIC_NEAR,ASYMMETRIC_FAR,ASYMMETRIC_BIGSTACK",
        )
        if mode == "icm":
            params["gmff_tournament_phase"] = "BUBBLELATE"
        phase = "千人賽泡沫 15.2% · " if mode == "icm" else ""
        scope = f"{seats} · {phase}均碼 {'/'.join(map(str, averages))}bb · Near／Far／Big stack"
    params["fh_trainer_session"] = str(TARGET)
    if groups := DAILY_GROUPS.get(node):
        params["fh_groups"] = ",".join(groups)
        scope += f" · {len(groups)} 種起手牌"
    return parts._replace(query=urlencode(params, safe=",")).geturl(), scope


def daily_link(node: str, visit: int, *, user_id: int) -> tuple[str, str]:
    if is_custom(node):
        return turn_link(node, visit, user_id=user_id)
    if node in FLOP_NODES:
        return flop_link(node, visit)
    return preflop_link(node)
