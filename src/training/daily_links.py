"""Turn a daily theme into one compatible MTT ChipEV Trainer session."""
from urllib.parse import parse_qsl, urlencode, urlsplit

from src.gtow import api, credentials
from src.gtow.action_resolver import resolve_actions_for_deviation
from src.training.custom_url import build_custom_spot_url
from src.training.daily_plan import NAMES, TARGET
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
    return 2 if node in ("three_cbet", "three_def") else 1


def is_custom(node: str, visit: int = 1) -> bool:
    if node == "three_cbet":
        return visit % 2 == 0
    return node in _LINES


def _mixed(node):
    # The owner's MTTGeneral Trainer supports With Limp across the entire
    # depth list. Deliberately keep that family instead of splitting at 25bb.
    short = node == "short_rfi"
    depths = list(MTT_DEPTHS)
    if short:
        node = "rfi"
        depths = DEPTH_BAND_DEPTHS["short"]
    elif node == "three_cbet":
        depths = DEPTH_BAND_DEPTHS["medium"] + DEPTH_BAND_DEPTHS["large"]
    if node in _SHORTCUTS:
        openers = _SEATS[:-2] if short else _SEATS[:-1]
        heroes = {"rfi": openers, "bb": ["BB"], "open": _SEATS[1:-1],
                  "threebet": openers, "squeeze": _SEATS[2:]}[node]
        url = build_drill_url(_SHORTCUTS[node], "preflop", depths[0], heroes,
                              opponent_positions=openers if node == "bb" else None,
                              depths=depths, gametype="MTTGeneral")
        seats = "BB vs UTG–SB" if node == "bb" else f"{heroes[0]}–{heroes[-1]}"
    else:
        values = [_format_depth(depth) for depth in depths]
        p = trainer_params("MTTGeneral", values[len(values) // 2], ",".join(values))
        # Only first-to-act aggressors are guaranteed a c-bet opportunity
        # under GTOW's ordinary Flop filter. IP can face a donk instead.
        if node == "limp":
            p.update(fh_start_spot="preflop", fh_actions="vsLimp", fh_hero="BB", fh_opponent="SB")
            seats = "BB vs SB"
        elif node == "oop_cbet":
            p.update(fh_start_spot="flop", fh_actions="SRP", fh_rel_positions="OOP",
                     fh_hero=",".join(_SEATS[:4]), fh_opponent="CO,BTN")
            seats = "UTG–HJ vs CO/BTN"
        elif node == "three_cbet":
            p.update(fh_start_spot="flop", fh_actions="3bet", fh_rel_positions="OOP",
                     fh_hero="SB,BB", fh_opponent=",".join(_SEATS[:-2]))
            seats = "SB/BB vs UTG–BTN"
        else:
            raise ValueError("無法使用預設訓練篩選器")
        url = f"{_BASE_URL}?{urlencode(p)}"
    return url, f"{seats} · {depths[0]}–{depths[-1]}bb"


# Source templates specify the actions *before* the question. The replay board
# only selects legal sizing codes. Trainer remains free to deal different boards.
_BTN = "F-F-F-F-F-R2-F-C"
_HJ = "F-F-F-R2-F-C-F-F"
_BB_3BET = "F-F-F-F-F-R2-F-R8-C"
_BTN_3BET = "F-F-F-F-R2-R8-F-F-C"
_LINES = {
    # hero, preflop, flop actors in order, prior flop actions, prior turn actions
    "ip_cbet": ("BTN", _BTN, ("BB", "BTN"), "X", None),
    "ip_def": ("BTN", _HJ, ("HJ", "BTN"), "B", None),
    "oop_def": ("BB", _BTN, ("BB", "BTN"), "XB", None),
    "probe": ("BB", _BTN, ("BB", "BTN"), "XX", ""),
    "barrel": ("BTN", _BTN, ("BB", "BTN"), "XBC", "X"),
    "delay": ("BTN", _BTN, ("BB", "BTN"), "XX", "X"),
    "three_def": ("BTN", _BB_3BET, ("BB", "BTN"), "B", None),
    "three_cbet": ("BTN", _BTN_3BET, ("CO", "BTN"), "X", None),
    "three_def_oop": ("CO", _BTN_3BET, ("CO", "BTN"), "XB", None),
}


def _actions(positions, sequence):
    return [{"position": positions[i % 2], "action": token,
             **({"pot_fraction": 1 / 3} if token == "B" else {})}
            for i, token in enumerate(sequence)]


def _exact(node, first):
    depth = 30 if first else 40
    variant = "three_def_oop" if node == "three_def" and not first else node
    hero, pre, seats, flop, turn = _LINES[variant]
    board = "As7d2c"
    streets = [{"board": board, "actions": _actions(seats, flop)}]
    street, index = "flop", sum(a["position"] == hero for a in streets[0]["actions"])
    if turn is not None:
        streets.append({"card": "4h", "actions": _actions(seats, turn)})
        board += "4h"
        street = "turn"
    hand = dict(hero_position=hero, effective_bb=depth, preflop_actions=pre, streets=streets)
    pot = "3bet" if node.startswith("three_") else "SRP"
    resolved = resolve_actions_for_deviation(hand, street, index)
    params = {k: resolved[k] for k in ("gametype", "depth", "preflop_actions",
                                       "flop_actions", "turn_actions")}
    target = api.get_next_actions(**params, board=board)["next_actions"]
    if not target.get("available_actions") or target["game"]["active_position"] != resolved["hero_pos"]:
        raise ValueError("GTOW 無法確認指定行動線")
    url = build_custom_spot_url(hand, street, index, pot, resolved=resolved)
    return url, f"{resolved['hero_pos']} vs {resolved['villain_pos']} · {depth}bb"


def daily_link(node: str, cycle: int, *, user_id: int) -> tuple[str, str]:
    """Alternate 3bet pot positions between cycles."""
    count = variant_count(node)
    first = (cycle - 1) % count == 0
    if is_custom(node, cycle):
        identity = credentials.get_user_credentials(user_id)
        with api.token_scope(identity.access_token, identity.client_id, user_id):
            url, scope = _exact(node, first)
    else:
        url, scope = _mixed(node)
    parts = urlsplit(url)
    params = dict(parse_qsl(parts.query))
    params["fh_trainer_session"] = str(TARGET)
    family = "With Limp" if params["gmff_variant"] == "with_limps" else "No Limp"
    return parts._replace(query=urlencode(params)).geturl(), f"{scope} · {family}"
