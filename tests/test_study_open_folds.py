"""Do not treat observed and hypothetical folds as independent deals."""

import pytest

from src.solver.strategy import HANDS_169
from src.study.open_folds import estimate, verify


def _range(f):
    return {name: float(f(name)) for name in HANDS_169}


@pytest.mark.parametrize("reference", [False, True])
def test_if_utg_has_a_king_and_hero_has_two_then_bb_cannot_have_kings(reference):
    prior = _range(lambda h: "K" in h)
    half = _range(lambda h: .5)
    last = _range(lambda h: h != "KK")
    deals = [[prior, half, half, half, half, half, last]]
    (probability, width), = estimate(
        deals, "KK", batches=10, size=1200, reference=reference
    )
    assert probability == pytest.approx(.5**5)
    assert width == pytest.approx(0)


def test_opener_removes_its_cards_before_six_separate_defences():
    always = _range(lambda h: True)
    no_ace = _range(lambda h: "A" not in h)
    deals = [[always] + [no_ace] * 6, [always] * 7]
    # After AA is removed both remaining aces must avoid 12 cards.
    first, second = estimate(deals, "AA", batches=16, size=8000)
    assert first[0] == pytest.approx(38 * 37 / (50 * 49), abs=.006)
    assert first[1] > 0
    assert second == (1, 0)


def test_reject_an_impossible_prior_or_a_changed_replay():
    never = _range(lambda h: False)
    with pytest.raises(ValueError):
        estimate([[never] * 7], "KK", batches=8, size=500)
    with pytest.raises(ValueError):
        verify([(.1, .001)], [(.11, .001)])
