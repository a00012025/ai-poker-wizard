import pytest

from src.study.squeeze import squeeze_path


@pytest.mark.parametrize(
    "start, caller, actor, expected",
    [
        ("F-F-R2.1", "HJ", "BTN", "F-F-R2.1-C-F-R8-F-F"),
        ("F-F-F-F-R2.1", "BTN", "SB", "F-F-F-F-R2.1-C-R8-F"),
        ("F-F-F-F-R2.1", "BTN", "BB", "F-F-F-F-R2.1-C-F-R8"),
    ],
)
def test_only_unacted_seats_fold_before_action_returns_to_opener(
    start, caller, actor, expected
):
    assert squeeze_path(start, caller, actor, "R8") == expected
