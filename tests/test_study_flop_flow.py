from math import isclose

import pytest

from src.study.flops import paired_frequencies


def test_pair_by_flop_then_weight_once_instead_of_multiplying_the_two_reports():
    # 24 rainbow, 12 two-tone. The IP solution has the opposite order and
    # a different naming of suits. IP bets at every chance, only on rainbow.
    first = {"Jh7d2c": 0.75, "Jh7h2s": 0.25}
    second = {"2d7cJc": 1, "2h7cJs": 0}
    by_family = paired_frequencies(first, second)
    assert set(by_family) == {"jack"}
    item = by_family["jack"]
    assert isclose(item["lead"], 100 * 15 / 36, abs_tol=1e-5)
    assert isclose(item["ip"], 100 * 24 / 36, abs_tol=1e-5)
    assert item["after"] == 50
    # Check-back mass is the remaining 3 out of 36.
    assert isclose(100 - item["lead"] - item["after"], 100 * 3 / 36, abs_tol=1e-5)


def test_keep_the_family_denominator_and_zero_reach_even_if_ip_would_bet_every_time():
    first = {"Js7c2h": 0, "AhAdAs": 1}
    second = {"2d7sJc": 0, "AcAdAh": 1}
    assert paired_frequencies(first, second) == {
        "jack": {"lead": 100, "ip": 100, "after": 0},
        "trips": {"lead": 0, "ip": 0, "after": 0},
    }


@pytest.mark.parametrize(
    "second",
    [
        {"Jh7d2c": 0.4},
        {"Jh7d2c": 0.4, "Js7h2d": 0.6},
        {"Jh7d2c": 0.4, "Jh7d2h": 0.6},
    ],
)
def test_do_not_pair_a_partial_or_different_set_of_suit_isomorphisms(second):
    first = {"Jh7d2c": 0.7, "Jh7h2c": 0.1}
    with pytest.raises(ValueError):
        paired_frequencies(first, second)
