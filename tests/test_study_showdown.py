from src.study.showdown import hands, square


def test_preflop_heads_up_wins_complement_including_ties():
    assert len(set(hands())) == 169
    assert hands()[:2] == ["AA", "AKs"] and hands()[13] == "AKo"
    assert square([[], [2700], [4500, 5001]]) == [
        [5000, 7300, 5500],
        [2700, 5000, 4999],
        [4500, 5001, 5000],
    ]
