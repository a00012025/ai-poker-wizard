"""CO calls a BB shove after opening 2bb at three matched 40bb-average tables."""

from src.hands.position_constants import POSITION_ORDER
from src.study.bunching import FINAL_GAME, Profile, _check, _seat_study, _strategy, _validate_jam
from src.study.button_reshove import Spot, reply_ranges, reply_study

OPEN = "f7949-CO"
STACKS = [100, 35, 50, 15, 30, 25, 20, 45]
FINAL = {17213: STACKS, 17214: [20, 50, 35, 30, 100, 25, 15, 45]}
HANDS = ("JTs", "QJs", "KQs", "T9s", "55", "66", "77", "88", "AJo", "44")
PRIZE_HANDS = ("AKo", "AQs", "AQo", "AJs", "TT", "99", "88", "77", "66", "55", "JTs")
SHOVERS = ("88", "77", "AQo")


def early(table):
    return [f"f{table}-{seat}" for seat in POSITION_ORDER[:4]]


def profile(nodes, table=7949):
    prize = table in FINAL
    if not prize and table != 7949:
        raise ValueError(f"Unknown CO table {table}")
    stacks = FINAL[table] if prize else STACKS
    game = FINAL_GAME if prize else "MTTGeneral_8m"
    opener = f"f{table}-CO"
    prefix = f"pair-{opener}" if prize else "ft-7949-CO"
    late = [prefix + "-BTN-R2", prefix + "-SB-R2" + ("-F" if prize else "")]
    jam = prefix + "-BB-R2" + ("-F-F" if prize else "")
    hands = PRIZE_HANDS if prize else HANDS
    history = []
    parent = None
    cap = min(stacks[4], stacks[7])
    size = f"R{cap}"
    decision = f"pair-{jam}-CO-{size}"
    path = [*early(table), opener, *late, jam, decision]
    for actor, key in zip([*POSITION_ORDER, "CO"], path, strict=True):
        node = nodes[key]
        pot = cap + 3.5 if key == decision else 4.5 if "R2" in history else 2.5
        _check(node, actor, "-".join(history), pot, game, stacks)
        # The ICM small blind cites BTN. Both BB decisions cite CO directly.
        expected = late[0] if prize and key == late[1] else parent
        if node["parent"] != expected:
            raise ValueError(f"Unexpected parent at {key}")
        if key not in late:
            parent = key
        history.append("R2" if key == opener else size if key == jam else "F")
    _validate_jam(nodes, jam, decision, hands, size)
    opened = _strategy(nodes[opener], "R2", include_reach=True)
    if not all(opened[h] for h in hands):
        raise ValueError("Unreachable CO holding at the BB reshove")
    weights = _strategy(nodes[jam], size, include_reach=True)
    folds = [_strategy(nodes[key], "F") for key in early(table) + late]
    return Profile("BB", jam, decision, 2 * cap + 1.5, late, [], weights, folds)


def study(nodes, *, table=7949, verify=False):
    case = profile(nodes, table)
    due = min(nodes[case.jam]["stacks"][4], nodes[case.jam]["stacks"][7]) - 2
    return _seat_study(
        case, HANDS if table == 7949 else PRIZE_HANDS, early(table) + case.late, int(due),
        128, 80_000, table * 1000 + 100, verify, opener=f"f{table}-CO", track_splits=True,
    )


def blind_profile(nodes):
    case = profile(nodes)
    if not all(case.shoves[h] for h in SHOVERS):
        raise ValueError("Expected all three hands in the BB shove")
    ranges = reply_ranges(nodes[OPEN], "R2", nodes[case.decision])
    return Spot(early(7949) + case.late, OPEN, case.decision, ranges)


def blind_study(nodes, *, verify=False):
    return reply_study(
        nodes, {"bb": blind_profile(nodes)}, {"bb": SHOVERS},
        batches=128, per_batch=80_000, seed=7949200, verify=verify,
    )
