"""Reconstruct BB's 20bb overjam with both possible SB reply ranges."""

import json
from pathlib import Path

import pytest

ROOT = Path("cloudflare/study")


@pytest.fixture(scope="module")
def data():
    from src.study.cold_bb import KEYS

    nodes = {}
    for name in ("nodes", "duels", "continuations", "lesson-actions"):
        source = json.loads((ROOT / f"{name}.json").read_bytes())
        nodes.update({k: source[k] for k in KEYS if k in source})
    return nodes


def test_each_players_own_reach_enters_the_complete_response_exactly_once(data):
    from src.study.cold_bb import ranges

    case = ranges(data)
    assert len(case.folds) == 5
    assert case.opener["C"]["AKo"] == 0
    assert case.opener["C"]["AKs"] == 1
    assert case.second["F"]["C"]["55"] == 0.085
    assert case.second["C"]["C"]["55"] == 0
    assert case.second["F"]["C"]["AQs"] == 0.2
    assert case.second["C"]["C"]["AQs"] == pytest.approx(0.2 * 0.75248)
    assert case.second["C"]["F"]["AQs"] == pytest.approx(0.2 * 0.24752)
    assert case.second["C"]["C"]["AA"] == case.second["F"]["C"]["AA"] == 0.88


@pytest.mark.parametrize(
    "change", ["price", "mix", "unreported", "wrong_line", "wrong_jam"]
)
def test_refuse_incomplete_or_crossed_replies(data, change):
    from copy import deepcopy

    from src.study.cold_bb import DECISION, SB_CALL, ranges

    nodes = dict(data)
    end = nodes[SB_CALL] = deepcopy(data[SB_CALL])
    if change == "price":
        end["pot"] = 28.5
    if change == "mix":
        end["hands"]["55"]["reach"] += 0.06
    if change == "unreported":
        del end["hands"]["55"]
    if change == "wrong_line":
        end["line"][0] = end["line"][0][:-1] + "F"
    if change == "wrong_jam":
        nodes[DECISION] = deepcopy(data[DECISION])
        nodes[DECISION]["actions"][1]["jam"] = False
    with pytest.raises(ValueError):
        ranges(nodes)


def test_folded_players_keep_their_contributions_but_never_win():
    from src.study.cold_bb import PRICE

    # The first response is UTG's, the second is SB's.
    outcome = PRICE.ledger(0.8, 0.3, 0.1, {"FC": 0.5, "CF": 0.5, "CC": 0.5})
    assert list(outcome["mass"].values()) == pytest.approx([0.3, 0.5, 0.1, 0.1])
    assert outcome["gain"] == {"FF": 9.5, "FC": 2.5, "CF": 4.25, "CC": 11.5}
    assert outcome["ev"] == pytest.approx(
        0.3 * 9.5 + 0.5 * 2.5 + 0.1 * 4.25 + 0.1 * 11.5
    )
    with pytest.raises(ValueError):
        PRICE.ledger(0.8, 0.1, 0.3, {"FC": 0.5, "CF": 0.5, "CC": 0.5})


def test_squeezing_bb_only_invests_the_unposted_24bb_and_both_flats_cost_the_same():
    from src.study.squeeze_quarter import BB_PRICE

    branches = BB_PRICE.ledger(0.84, 0.65, 0.14, {"FC": 0.5, "CF": 0.5, "CC": 1 / 3})
    assert branches["gain"] == pytest.approx(
        {"FF": 6.7, "FC": 2.8, "CF": 2.8, "CC": 1.5}
    )
    assert branches["ev"] == pytest.approx(0.65 * 6.7 + 0.33 * 2.8 + 0.02 * 1.5)


def test_sensitivity_changes_only_the_measured_prior_not_the_call_policy(data):
    from src.study.cold_bb import SB_FOLD, measured, ranges

    base = ranges(data)
    model = measured(base, SB_FOLD)
    assert model.second["F"]["C"]["55"] == pytest.approx(0.084)
    assert model.second["C"]["F"]["55"] == pytest.approx(0.084)

    def call(game, key, hand):
        play = game.second[key]
        return play["C"][hand] / (play["C"][hand] + play["F"][hand])

    for key in ("C", "F"):
        for hand in ("55", "AQs", "44"):
            assert call(model, key, hand) == pytest.approx(call(base, key, hand))
    assert base.second["F"]["C"]["55"] == 0.085


@pytest.mark.integration
def test_replay_distinguishes_utg_call_from_sb_call_after_five_folds(data):
    from src.study.cold_bb import study

    # Three different parts of the published 4M-deal sample. TT is the
    # sharpest check on reversing the caller or letting the folded hand win.
    sample = study(data, samples=60_000, batches=32, per_batch=2000, seed=63129)
    for hand, mass, equity in [
        ("AJs", [0.38446, 0.50507, 0.07320, 0.03727], [0.31795, 0.28927, 0.15325]),
        ("TT", [0.31348, 0.55140, 0.07474, 0.06038], [0.36544, 0.23245, 0.16613]),
        ("AA", [0.41143, 0.46988, 0.08861, 0.03008], [0.77226, 0.80602, 0.57677]),
    ]:
        row = sample["hands"][hand]["folded"]
        rates = row["mass"]
        shares = row["share"]
        assert sum(rates.values()) == pytest.approx(1)
        assert [rates[k] for k in ("FF", "FC", "CF", "CC")] == pytest.approx(
            mass, abs=0.006
        )
        assert [shares[k] for k in ("FC", "CF", "CC")] == pytest.approx(
            equity, abs=0.012
        )
