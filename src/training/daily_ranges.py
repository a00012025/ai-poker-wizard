"""Daily Trainer first decisions, measured on the 13 × 13 starting-hand chart."""

from src.training.trainer_url import ALL_TRAINER_GROUPS


def _cell(hand: str) -> tuple[int, int]:
    ranks = "AKQJT98765432"
    high, low = ranks.index(hand[0]), ranks.index(hand[1])
    return (low, high) if hand.endswith("o") else (high, low)


_CHART = {hand: _cell(hand) for hand in ALL_TRAINER_GROUPS.split(",")}


def training_groups(continues: set[str]) -> list[str]:
    """Keep the union plus two horizontal/vertical steps, in Trainer order."""
    cells = [_CHART[hand] for hand in continues]
    return [hand for hand, (row, col) in _CHART.items()
            if any(abs(row - i) + abs(col - j) <= 2 for i, j in cells)]


# Solver snapshots for the fixed presets. Replay with test_daily_solver_ranges
# when changing positions, trees or depths. Store only unanimous pure folds so
# preview, provisioning and resume can all use the same settings without I/O.
PURE_FOLDS = {
    "rfi": (
        "32o 32s 42o 42s 43o 52o 52s 53o 54o 62o 62s 63o 64o 65o 72o 72s 73o 73s 74o 75o 82o "
        "82s 83o 83s 84o 85o 86o 92o 92s 93o 93s 94o 94s 95o 96o J2o J3o J4o J5o J6o K2o K3o "
        "K4o Q2o Q3o Q4o Q5o T2o T2s T3o T4o T5o T6o"
    ).split(),
    "short_rfi": (
        "32o 32s 42o 42s 43o 43s 52o 52s 53o 53s 54o 62o 62s 63o 63s 64o 64s 65o 72o 72s 73o "
        "73s 74o 74s 75o 76o 82o 82s 83o 83s 84o 84s 85o 86o 87o 92o 92s 93o 93s 94o 94s 95o "
        "95s 96o 97o J2o J2s J3o J3s J4o J5o J6o J7o K2o K3o K4o K5o Q2o Q2s Q3o Q4o Q5o Q6o "
        "Q7o T2o T2s T3o T3s T4o T4s T5o T6o T7o"
    ).split(),
    "open": (
        "32o 32s 42o 42s 43o 52o 52s 53o 54o 62o 62s 63o 63s 64o 65o 72o 72s 73o 73s 74o 74s "
        "75o 76o 82o 82s 83o 83s 84o 84s 85o 85s 86o 87o 92o 92s 93o 93s 94o 94s 95o 95s 96o "
        "97o 98o J2o J2s J3o J3s J4o J4s J5o J5s J6o J7o J8o K2o K3o K4o K5o K6o K7o K8o Q2o "
        "Q2s Q3o Q3s Q4o Q5o Q6o Q7o Q8o T2o T2s T3o T3s T4o T4s T5o T5s T6o T6s T7o T8o"
    ).split(),
    "bb": "32o 62o 72o 73o 82o 83o 84o 92o 93o 94o T2o T3o".split(),
    "chip_rfi": (
        "32o 32s 42o 42s 43o 43s 52o 52s 53o 54o 62o 62s 63o 63s 64o 65o 72o 72s 73o 73s 74o "
        "75o 76o 82o 82s 83o 83s 84o 84s 85o 86o 92o 92s 93o 93s 94o 94s 95o 96o 97o J2o J3o "
        "J4o J5o J6o J7o K2o K3o K4o Q2o Q3o Q4o Q5o Q6o T2o T2s T3o T4o T5o T6o"
    ).split(),
    "chip_short_rfi": (
        "32o 32s 42o 42s 43o 43s 52o 52s 53o 53s 54o 54s 62o 62s 63o 63s 64o 64s 65o 72o 72s "
        "73o 73s 74o 74s 75o 75s 76o 82o 82s 83o 83s 84o 84s 85o 85s 86o 87o 92o 92s 93o 93s "
        "94o 94s 95o 95s 96o 96s 97o 98o J2o J2s J3o J3s J4o J4s J5o J6o J7o Q2o Q3o Q4o Q5o "
        "Q6o T2o T2s T3o T3s T4o T4s T5o T5s T6o T7o"
    ).split(),
    "chip_bb": [],
    "chip_open": (
        "32o 42o 42s 43o 52o 53o 54o 62o 63o 72o 73o 74o 75o 82o 84o 85o 86o 92o 93o 94o J2o "
        "J3o J4o J5o J7o J8o Q2o T2o T4o T5o"
    ).split(),
    "icm_rfi": (
        "32o 42o 43o 52o 53o 62o 62s 63o 64o 72o 73o 74o 75o 82o 83o 84o 92o 93o 94o T2o T3o"
    ).split(),
    "icm_short_rfi": (
        "32o 42o 43o 52o 53o 62o 62s 63o 64o 72o 72s 73o 74o 75o 82o 83o 84o 85o 92o 93o 94o "
        "J2o T2o T3o"
    ).split(),
    "icm_bb": ["62o", "72o", "92o"],
    "icm_open": (
        "32o 42o 43o 52o 53o 54o 62o 62s 63o 64o 65o 72o 73o 73s 74o 75o 76o 82o 82s 83o 83s "
        "84o 84s 85o 86o 87o 92o 92s 93o 93s 94o 94s 95o 95s 96o 97o 98o J2o J3o J4o J5o J6o "
        "J7o Q4o Q6o T2o T3o T4o T5o T6o T7o"
    ).split(),
}

DAILY_GROUPS = {node: training_groups(_CHART.keys() - folds)
                for node, folds in PURE_FOLDS.items()}
