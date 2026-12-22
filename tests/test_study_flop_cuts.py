"""Changing depth must not silently replace a board, a seat or a reporting tree."""

import json
from copy import deepcopy

import pytest

from scripts import study_flops
from tests.test_study_matchup_replay import boards as boards, proof

LINE = dict(
    depth=40.0,
    opener="BTN",
    defender="BB",
    pot="SRP",
    potBb=6.1,
    line="F-F-F-F-F-R2.3-F-C",
    gametype="MTTGeneral",
)


@pytest.mark.integration
def test_flop_comparisons_require_both_public_sides_and_preserve_the_checked_price(
    boards, monkeypatch, tmp_path
):
    monkeypatch.chdir(tmp_path)
    folder = tmp_path / "cloudflare" / "study"
    folder.mkdir(parents=True)
    inputs = tmp_path / "reports"
    inputs.mkdir()
    output = tmp_path / "expanded.json"
    base = folder / "flops-data.json"
    base.write_text("{}")
    public = folder / "matchups.json"
    pair = dict(LINE)
    for checked, role in enumerate(("oop", "ip")):
        sample = proof(boards, checked, LINE)
        pair[role] = dict(actor=sample["actor"], **sample["result"])
        (inputs / f"{checked+1:03d}.json").write_text(json.dumps(sample))
    public.write_text(json.dumps([pair]))
    jobs = [[LINE, 0], [LINE, 1]]
    (inputs / "worklist.json").write_text(json.dumps(jobs))
    args = ["--reports", str(inputs), "--output", str(output)]
    study_flops.main(args)
    study_flops.main([*args, "--verify"])
    original = output.read_bytes()
    result = json.loads(original)
    assert set(result) == {"40-BTN-bb", "40-BTN-ip"}
    for key, role, mono, rainbow in (("bb", "oop", 100, 0), ("ip", "ip", 0, 100)):
        entry = result["40-BTN-" + key]
        assert entry["size"] == 2.3 and entry["tree"] == LINE["gametype"]
        assert entry["url"] == pair[role]["url"]
        groups = entry["groups"]
        assert groups["mono"]["bet"] == mono
        assert groups["mono"]["count"] == 1144
        assert groups["rainbow"]["bet"] == rainbow
        assert groups["all"]["min"]["bet"] == 0
        assert groups["all"]["max"]["bet"] == 100
        assert sum(groups[h]["count"] for h in ("A", "KQ", "JT", "low")) == 22100
        assert groups["all"]["bet"] == (5.18 if key == "bb" else 94.82)
    assert base.read_text() == "{}"
    # Supplying an alternate baseline must not grant write access to the live asset.
    seed = tmp_path / "existing.json"
    seed.write_text("{}")
    with pytest.raises(SystemExit):
        study_flops.main(
            ["--reports", str(inputs), "--output", str(base), "--base", str(seed)]
        )
    assert base.read_text() == "{}"

    # A published source with a different strategy must not replace the export.
    bad = deepcopy(pair)
    bad["ip"]["groups"]["all"]["bet"] = 0
    public.write_text(json.dumps([bad]))
    with pytest.raises(SystemExit):
        study_flops.main(args)
    assert output.read_bytes() == original
    public.write_text(json.dumps([pair]))
    (inputs / "001.json").unlink()
    with pytest.raises(SystemExit):
        study_flops.main([*args, "--verify"])
    with pytest.raises(SystemExit):
        study_flops.main(args)
    assert output.read_bytes() == original
    output.unlink()
    study_flops.main(args)
    assert json.loads(output.read_bytes()) == {}


@pytest.mark.integration
def test_three_depth_refresh_does_not_erase_checked_other_depths(
    boards, tmp_path, monkeypatch
):
    from contextlib import nullcontext

    from src.hands.position_constants import POSITION_ORDERS
    from src.study import access

    monkeypatch.chdir(tmp_path)
    output = tmp_path / "cloudflare" / "study" / "flops-data.json"
    output.parent.mkdir(parents=True)
    saved = {"40-BTN-bb": {"size": 2.3}, "40-BTN-ip": {"size": 2.3}}
    output.write_text(json.dumps(saved))

    class Reports:
        def aggregate_report(self, owner, spot, limit):
            opener = next(
                i
                for i, a in enumerate(spot.preflop_actions.split("-"))
                if a.startswith("R")
            )
            actor = POSITION_ORDERS[8][opener] if spot.flop_actions else "BB"
            rows = [
                dict(
                    board=b,
                    frequencies={"X": 1},
                    players=[dict(position=actor, eq=0.5, ev=1)],
                )
                for b in boards
            ]
            return dict(
                status="ok",
                position=actor,
                depth_approximation=False,
                board_count=len(rows),
                rows=rows,
            )

    monkeypatch.setattr(access, "report_session", lambda: nullcontext((1, Reports())))
    study_flops.main([])
    rebuilt = json.loads(output.read_text())
    assert rebuilt["20-CO-ip"]["groups"]["all"]["bet"] == 0
    assert saved.items() <= rebuilt.items()
