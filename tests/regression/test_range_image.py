import pytest

from src.solver.range_image import _legend_labels


@pytest.mark.parametrize("street,codes,labels", [
    ("turn", ["X", "R5.2", "R8.7"], ("Check", "Bet", False)),
    ("turn", ["F", "C", "R12"], ("Call", "Raise", True)),
    ("preflop", ["F", "R2.5"], ("Call", "Raise", True)),
    ("preflop", ["X", "R3"], ("Check", "Raise", False)),
])
def test_range_legend_distinguishes_first_bet_from_raise(street, codes, labels):
    actions = [{"action": {"code": code}} for code in codes]
    assert _legend_labels(actions, {"current_street": {"type": street}}) == labels
