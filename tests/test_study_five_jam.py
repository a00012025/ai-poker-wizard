"""One short-stack shove, six live fold distributions and an incomplete reply."""

import json
from math import comb, fsum
from pathlib import Path

import pytest

ROOT = Path("cloudflare/study")
FILES = ("benchmarks", "open-defences", "further-actions", "lesson-actions")
END = "contrast-8011-SB-F-R2-F-F-F-F-R7-F-RAI"


@pytest.fixture(scope="module")
def nodes():
    return {
        key: row
        for source in FILES
        for key, row in json.loads((ROOT / f"{source}.json").read_bytes()).items()
        if key.startswith(("s17657-", "od-8011-UTG+1-", "fu-8011-UTG+1-", END))
    }


@pytest.mark.integration
def test_five_jam_command_rejects_an_incomplete_fold_path(nodes, tmp_path, monkeypatch):
    from scripts.study_bunching import main

    # Replay the same cards with a BB query that incorrectly follows an SB call.
    target = tmp_path / ROOT
    target.mkdir(parents=True)
    monkeypatch.chdir(tmp_path)
    bb = "fu-8011-UTG+1-BB"
    incomplete = {**nodes, bb: {**nodes[bb], "line": ["F-R2-F-F-F-F-C", "", ""]}}
    for name in FILES:
        (target / (name + ".json")).write_text(json.dumps(incomplete if name == FILES[0] else {}))
    with pytest.raises(ValueError, match="BB"):
        main(["--five-jam", "--output", "answer.json"])
    assert not Path("answer.json").exists()


def test_five_jam_ranges_keep_the_partial_ajo_and_unobserved_hands_separate(nodes):
    from src.study.five_jam import profile

    p = profile(nodes)
    assert [nodes[k]["actor"] for k in p.folds] == ["UTG", "LJ", "HJ", "CO", "BTN", "BB"]
    assert p.reply == END
    folded, called, missing = p.ranges
    assert [folded["AJo"], called["AJo"]] == pytest.approx([.4963 * .366, .4963 * .634])
    assert {k: w for k, w in missing.items() if w} == pytest.approx(
        {"AJs": .0041, "ATs": .0022, "JTs": .003, "K8s": .0005}
    )
    assert folded["A5o"] == pytest.approx(.1972)
    assert all(folded[h] == called[h] == 0 for h, w in missing.items() if w)


@pytest.mark.parametrize(("key", "change"), [
    ("fu-8011-UTG+1-back", {"pot": 11.5}),
    (END, {"parent": "od-8011-UTG+1-SB"}),
    ("od-8011-UTG+1-HJ", {"hands": {}}),
])
def test_replay_requires_each_seat_price_and_parent(nodes, key, change):
    from src.study.five_jam import profile

    with pytest.raises(ValueError):
        profile({**nodes, key: {**nodes[key], **change}})


@pytest.mark.integration
def test_known_cards_changes_opponent_mix_before_runout_and_does_not_overstate_the_fit(nodes):
    result = json.loads((ROOT / "content/pko/five-jam-folds.json").read_bytes())
    assert [result[k] for k in ("pot", "risk", "call", "final")] == [11, 24, 19, 54]
    assert result["solver"] == nodes["fu-8011-UTG+1-back"]["hands"]["55"]["ev"][2]
    assert result["mass"] == pytest.approx({"fold": 32.5255496, "call": 66.4604504, "missing": .0392})
    assert result["boards"] == comb(48, 5)
    assert result["batches"] * result["perBatch"] >= 1_000_000
    base, mix, end = (result[k] for k in ("headsUp", "afterFolds", "showdown"))
    assert base["fold"] == pytest.approx(32.5255496 / (32.5255496 + 66.4604504))
    assert base["equity"] == pytest.approx(.355751308655)
    assert base["ev"] == pytest.approx(.398777756377)
    assert base["hit"] == pytest.approx(1 - comb(46, 5) / comb(48, 5))
    assert base["hit"] == mix["hit"]
    calls = list(result["calls"].values())
    assert len(calls) == 16 and all("5" not in h for h in result["calls"])
    for stage, share, eq in [(base, "baseShare", "baseEquity"), (mix, "share", "mixEquity"), (end, "share", "equity")]:
        assert fsum(r[share] for r in calls) == pytest.approx(1)
        assert stage["equity"] == pytest.approx(fsum(r[share] * r[eq] for r in calls))
        f = stage["fold"]
        assert stage["ev"] == pytest.approx(f * 11 + (1 - f) * (54 * stage["equity"] - 24))
    assert mix["fold"] == end["fold"] < base["fold"]
    assert mix["equity"] > base["equity"] > end["equity"]
    assert mix["ev"] > base["ev"] > 0 > end["ev"]
    assert end["hit"] == pytest.approx(fsum(r["share"] * r["hit"] for r in calls))
    assert end["hit"] + end["margin95"]["hit"] < base["hit"]
    assert 0 < end["margin95"]["ev"] < .004
    low, high = result["missing"]["evBounds"]
    assert end["ev"] < low <= high < result["solver"] < 0
    assert high + result["missing"]["margin95"]["evBounds"][1] < result["solver"]


def test_composition_margins_use_individual_shifts_in_probability_not_total_error():
    from math import sqrt
    from src.study.bunching import _summarize

    # In each independent batch, the board effect exactly offsets the weight
    # shift. Total equity is constant; neither component is constant.
    delta = (.02, -.02, .01, -.01)
    sample = "0.5 0 0 0 0 0\n" + "".join(
        f"1 {x} {-x} 0 0 0 0 0 0 0\n" for x in delta
    )
    args = (sample, 4, 4, False, None, False, 0)
    assert "compositionMargin" not in _summarize(*args)["steps"][0]
    step = _summarize(*args, track_composition=True)["steps"][0]
    assert step["margin"] == 0
    error = 1.96 * sqrt(sum(x * x for x in delta) / (3 * 4))
    assert [step[k] for k in ("compositionMargin", "runoutMargin")] == pytest.approx([error] * 2)


def test_the_chance_to_win_changes_by_one_point_not_one_big_blind():
    from src.study.five_jam import Part, _stage

    # The conditioned masses are 3 folds and 1 call. Six fold likelihoods
    # are already included. Only the caller's equity carries sampling error.
    fold = Part("fold", 6, 3, 0, 0, 0, 0, 0, 0, 0, 0)
    call = Part("99", 4, 1, 0, .22, .2, .01, .19, .004, .2, .003)
    step = _stage(fold, [call], "mix")
    assert step["fold"] == .75
    assert step["margin95"]["equity"] == .01
    assert step["margin95"]["ev"] == pytest.approx(54 * .25 * .01)
    final = _stage(fold, [call], "equity")
    assert final["margin95"]["ev"] == pytest.approx(54 * .25 * .004)
    assert final["margin95"]["hit"] == .003
