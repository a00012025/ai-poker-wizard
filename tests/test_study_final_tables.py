"""Native FT openings, exact first defences and resumable offline verification."""

import json
from collections import Counter
from pathlib import Path

import pytest

from src.gtow.cache import _cache_key
from src.hands.position_constants import POSITION_ORDER as SEATS
from src.study.branches import SB_FIRST
from src.study.cold_actions import DEFENCES, SOURCES, _check_rows
from tests.test_study_cold_actions import FOLDER, _response

SOURCES_FT = (*SOURCES, "cold-actions", "approach-actions", DEFENCES, "further-actions")


def read(name):
    return json.loads((FOLDER / f"{name}.json").read_bytes())


@pytest.fixture(scope="module")
def matches():
    from src.study.final_tables import pairings

    return pairings(read("solutions"), read("icm"))


@pytest.fixture(scope="module")
def full(matches):
    from src.study.final_tables import FinalQueue, select

    base = {}
    for name in SOURCES_FT:
        base.update(read(name))
    return FinalQueue(select(matches), base)


@pytest.fixture(scope="module")
def released_final(tmp_path_factory):
    from scripts.study_final_tables import _options, _replay

    output = tmp_path_factory.mktemp("ft") / "new.json"
    q, _, _ = _replay(_options(["--output", str(output)]), None)
    return q


@pytest.mark.integration
def test_ft_replay_reuses_published_shove_defences_and_the_intermediate_fold(
    released_final,
):
    paths = {
        s.task.line: (s.id, s.task.parent, s.status)
        for s in released_final.schedule(scope="defend", tables=[8026])
        if s.task
    }
    assert paths["F-F-F-F-R20"] == ("fu-8026-CO-R20-BTN", "s17636-CO", "existing")
    assert paths["F-F-F-F-R20-F"] == (
        "fu-8026-CO-R20-SB",
        "fu-8026-CO-R20-BTN",
        "existing",
    )
    assert paths["F-F-F-F-F-R15"] == ("fu-8026-BTN-R15-SB", "s17636-BTN", "existing")


@pytest.mark.integration
def test_return_reuses_published_decisions_and_both_native_prices(released_final):
    # Paths already owned by other lessons stay in place. New routes retain
    # both native prices, including the rare 30bb shove and decimal sizes.
    targets = {
        "ft-7927-CO-BB-R2-R6": ("F-F-F-F-R2-F-F-R6", "CO", "ft-7927-CO-BB-R2"),
        "ft-7927-CO-BB-R2-RAI": ("F-F-F-F-R2-F-F-RAI", "CO", "ft-7927-CO-BB-R2"),
        "ft-8032-UTG-BB-R2-R8p5": ("R2-F-F-F-F-F-F-R8.5", "UTG", "ft-8032-UTG-BB-R2"),
        "ft-8033-BTN-BB-R2p1-R9p97": (
            "F-F-F-F-F-R2.1-F-R9.97",
            "BTN",
            "ft-8033-BTN-BB-R2p1",
        ),
        "ft-7979-UTG-BB-R2-RAI": ("R2-F-F-F-F-F-F-RAI", "UTG", "ap-7979-UTG-BB-R2"),
    }
    assert {
        s.id: (s.task.line, s.task.actor, s.task.parent)
        for s in released_final.schedule(scope="return", decisions=targets)
    } == targets
    returns = {
        s.id: s
        for s in released_final.schedule(
            scope="return", tables=[7979, 17636], openers=["BTN"]
        )
    }
    assert returns["ap-7979-BTN-BB-R2-RAI"].status == "existing"
    assert returns["t17636-BTN-BB3-jam"].task.line.endswith("-R15")
    assert not list(
        released_final.schedule(
            scope="return", tables=[7979], openers=["CO"], actors=["BB"]
        )
    )
    sb = released_final.schedule(scope="return", tables=[7979], openers=["SB"])
    assert {s.task.line for s in sb} == {SB_FIRST + "-R3-R7.5", SB_FIRST + "-R3-RAI"}


@pytest.mark.integration
def test_both_fields_keep_seat_order_and_share_only_native_single_chip_controls(
    matches, full
):
    from src.study.final_tables import select

    assert Counter((m.icm.tier, bool(m.chip)) for m in matches) == {
        ("1000", True): 48,
        ("1000", False): 71,
        ("200", True): 8,
        ("200", False): 69,
    }
    assert len(select(matches, mode="chip")) == 49
    assert {t.id for t in select(matches, tables=[17658, 19254])} == {
        17658,
        19254,
        7979,
    }
    assert {t.id for t in select(matches, tables=[17636])} == {17636, 8026}
    assert all(not m.chip or m.chip.stacks == m.icm.stacks for m in matches)
    assert all(not m.chip or m.chip.tree == "MTTGeneral_8m" for m in matches)
    assert len(select(matches, fields=[200], matched=True, mode="icm")) == 8
    with pytest.raises(ValueError):
        select(matches, tables=[17658, 999999])
    states = list(full.schedule(scope="open"))
    assert len(states) == (196 + 49) * 7
    assert Counter(s.status for s in states if s.table.mode == "ICM") == {
        "existing": 371,
        "pending": 143,
        "blocked": 858,
    }
    ready = [s for s in states if s.status == "pending" and s.table.tier == "200"]
    assert len(ready) == 77
    assert all(
        s.task.actor == "UTG" and s.task.params["gametype"] == "MTTGeneral_ICM8m200PTFT"
        for s in ready
    )


@pytest.mark.parametrize(
    "fault", ["duplicate", "wrong_seat", "missing_pressure", "multi", "limps"]
)
def test_catalogue_identity_and_pressure_must_be_exact(fault):
    from src.study.final_tables import pairings

    t = next(t for t in read("icm") if t["id"] == "t17636")
    group = next(
        g for g in read("solutions") if g["gametype"] == "MTTGeneral_ICM8m1000PTFT"
    )
    row = next(s for s in group["solutions"] if s["id"] == 17636)
    group["solutions"] = [row]
    if fault == "duplicate":
        group["solutions"].append({**row, "id": 6})
    elif fault == "wrong_seat":
        t["stacks"].reverse()
    elif fault == "missing_pressure":
        t["bf"][3] = None
    elif fault == "multi":
        group["size"] = "multi"
    else:
        row["limps"] = True
    with pytest.raises(ValueError):
        pairings([group], [t])


@pytest.mark.integration
def test_every_positive_price_keeps_the_original_chips_and_prior_folds(full):
    tasks = [s.task for s in full.schedule(scope="defend") if s.task]
    assert len({task.path for task in tasks}) == len(tasks)
    assert {
        task.line for task in tasks if task.priority == (17488,) and task.actor == "BB"
    } >= {
        "F-F-F-F-F-R2.1-F",
        "F-F-F-F-F-F-R4",
        SB_FIRST + "-C",
    }
    assert any("-R11" in task.line for task in tasks)
    assert all(task.parent in full.nodes for task in tasks)
    assert any(
        full.nodes[task.parent]["actor"] == "BTN"
        and task.actor == "SB"
        and task.line == "F-F-F-F-R2-F"
        for task in tasks
    )
    key = [s.task for s in full.schedule(scope="key") if s.task]
    assert {task.actor for task in key} == {"BB", "SB"}
    assert {
        SEATS[next(i for i, a in enumerate(task.line.split("-")) if a != "F")]
        for task in key
    } == {"UTG", "CO", "BTN", "SB"}


@pytest.fixture
def table(matches):
    return next(m.icm for m in matches if m.icm.id == 19254)


def queue(table, base=None):
    from src.study.final_tables import FinalQueue

    return FinalQueue([table], base or {})


def opening(t, seat, price="R2.1"):
    return _response(t, seat, SEATS[: SEATS.index(seat)], {}, price=price)


def advance(q, t, n=7):
    for seat in SEATS[:n]:
        state = next(s for s in q.schedule(scope="open") if s.status == "pending")
        q.resolve(state.task, opening(t, seat, "C" if seat == "SB" else "R2.1"))


@pytest.fixture
def blind_defence(table):
    """UTG opens 2.1bb except 32o. BB has one regular and one very rare raise."""
    from copy import deepcopy
    from src.solver.strategy import HAND_TO_169

    q = queue(table)
    first = opening(table, "UTG")
    fold, small = first["action_solutions"]
    fold["strategy"][HAND_TO_169["32o"]] = 1
    small["strategy"][HAND_TO_169["32o"]] = 0
    q.resolve(next(q.schedule()).task, first)
    defence = next(s.task for s in q.schedule(scope="defend", actors=["BB"]) if s.task)
    bb = _response(table, "BB", SEATS[1:7], {"UTG": 2.1}, price="R8.5")
    rows = bb["action_solutions"]
    for code in ("C", "RAI"):
        rows.append(deepcopy(rows[0]))
        rows[-1]["action"].update(code=code, allin=code == "RAI")
    for row, value in zip(rows, (0.6899, 0.11, 0.2, 0.0001), strict=True):
        row.update(strategy=[value] * 169, total_frequency=value)
    rows[0]["strategy"][HAND_TO_169["TT"]] = 0.68
    rows[-1]["strategy"][HAND_TO_169["TT"]] = 0.01
    q.resolve(defence, bb)

    def response(jam=False):
        put = {"UTG": 2.1, "BB": 30 if jam else 8.5}
        raw = _response(table, "UTG", SEATS[1:7], put, price="C")
        raw["players_info"][0]["range"] = small["strategy"].copy()
        weights = rows[-1 if jam else 1]["strategy"].copy()
        raw["players_info"].append(
            {"player": {"position": "BB"}, "range": weights, "total_eq": None}
        )
        return raw

    return q, response


def test_return_requires_two_complete_prices_and_does_not_expand_all(
    blind_defence, table
):
    q, _ = blind_defence
    small, jam = q.schedule(scope="return")
    assert (small.status, jam.status) == ("pending", "rare")
    assert small.task.actor == jam.task.actor == "UTG"
    assert small.task.parent == jam.task.parent == "ft-19254-UTG-BB-R2p1"
    assert all(s.id not in {small.id, jam.id} for s in q.schedule(scope="all"))
    for parent in (small.task.parent, "ft-19254-UTG"):
        base = dict(q.output)
        node = base[parent]
        base[parent] = {
            **node,
            "hands": {k: v for k, v in node["hands"].items() if k != "AA"},
        }
        assert not list(queue(table, base).schedule(scope="return"))


@pytest.mark.parametrize("parent", ["UTG", "UTG-BB-R2p1"])
def test_return_requires_hands_behind_each_price(blind_defence, table, parent):
    q, _ = blind_defence
    # A positive total without a single supporting hand cannot unlock a price.
    for row in q.output["ft-19254-" + parent]["hands"].values():
        row["freq"][0] += row["freq"][1]
        row["freq"][1] = 0
    prices = [
        s.task.line.split("-")[-1]
        for s in queue(table, q.output).schedule(scope="return")
    ]
    assert prices == ([] if parent == "UTG" else ["RAI"])


@pytest.mark.parametrize(
    "bad", ["opener", "blind", "wrong_price", "raise_after_shove", "no_reach"]
)
def test_return_rejects_wrong_price_or_range_before_staging(blind_defence, bad):
    q, response = blind_defence
    small, jam = q.schedule(scope="return")
    target = jam if bad == "raise_after_shove" else small
    raw = response(jam=target == jam)
    if bad in ("opener", "blind"):
        raw["players_info"][int(bad == "blind")]["range"][12] = 0.9
    elif bad == "wrong_price":
        raw["game"]["players"][-1]["chips_on_table"] = 8.6
    elif bad == "raise_after_shove":
        raw["action_solutions"][1]["action"].update(code="RAI", allin=True)
    else:
        raw["players_info"][0]["range"] = [0] * 169
    with pytest.raises(ValueError):
        q.resolve(target.task, raw)
    assert target.id not in q.output and target.task.path not in q.index


def test_published_return_needs_every_reached_class_at_the_open_price(
    blind_defence, table
):
    from src.study.final_tables import FinalQueue
    from src.study.showdown import hands

    q, response = blind_defence
    small = next(q.schedule(scope="return"))
    node = q.resolve(small.task, response())
    assert len(node["hands"]) == 168 and "32o" not in node["hands"]
    assert node["hands"]["AA"]["reach"] == pytest.approx(1.8)
    FinalQueue([table], q.output, published=q.output).replay({}, None, read=None)
    i = hands().index("AA")
    del node["hands"]["AA"]
    node["mass"][i] = 0
    node["grid"] = node["grid"][:i] + "-" + node["grid"][i + 1 :]
    with pytest.raises(ValueError):
        FinalQueue([table], q.output, published=q.output).replay({}, None, read=None)


@pytest.mark.integration
def test_return_cli_exact_batch_rare_opt_in_and_proof_replay(
    project, blind_defence, capsys
):
    from scripts.study_final_tables import main

    output, _, cached = project
    q, response = blind_defence
    Path("cloudflare/study/final-actions.json").write_text(json.dumps(q.output))
    args = [
        "--output",
        str(output),
        "--cache-dir",
        str(cached.parent),
        "--scope",
        "return",
        "--fill",
        "--limit",
        "5",
    ]
    calls = []

    def provider(**kwargs):
        def request(params):
            calls.append(params["preflop_actions"])
            return response(jam=calls[-1].endswith("RAI"))

        return request

    one = ["--decision", "ft-19254-UTG-BB-R2p1-RAI"]
    with pytest.raises(ValueError):
        main(
            args + one + ["--decision", "ft-19254-UTG-BB-R2p1-R8p6"], provider=provider
        )
    assert not calls and not output.exists()
    main(args, provider=provider)
    assert calls == ["R2.1-F-F-F-F-F-F-R8.5"]
    report = capsys.readouterr().out
    assert "rare" in report and "tables=1 " in report
    main(args + one, provider=provider)
    main(args + one, provider=provider)
    assert calls == ["R2.1-F-F-F-F-F-F-R8.5", "R2.1-F-F-F-F-F-F-RAI"]
    assert set(json.loads(output.read_bytes())["new"]) == {
        one[1],
        "ft-19254-UTG-BB-R2p1-R8p5",
    }
    main(["--output", str(output), "--verify"])


@pytest.mark.parametrize("kind", ["absolute", "conditional", "mixed"])
def test_completion_range_convention_is_checked_across_the_whole_solution(table, kind):
    q = queue(table)
    advance(q, table)
    task = next(
        s.task
        for s in q.schedule(scope="key")
        if s.task and s.task.line == SB_FIRST + "-C"
    )
    raw = _response(table, "BB", SEATS[:6], {"SB": 1}, price="R3.5")
    raw["action_solutions"][0]["action"]["code"] = "X"
    raw["players_info"][0]["range"] = [0.9953] * 169
    for i in range(0 if kind == "conditional" else 169 if kind == "absolute" else 1):
        raw["action_solutions"][0]["strategy"][i] = 0.6953
    if kind != "absolute":
        with pytest.raises(ValueError):
            _check_rows(
                task, raw
            )  # prior queues must still demand absolute action mass
    if kind == "mixed":
        with pytest.raises(ValueError):
            q.resolve(task, raw)
        assert task.id not in q.output
        return
    q.resolve(task, raw)
    hand = q.output[task.id]["hands"]["32o"]
    assert hand["reach"] == pytest.approx(0.9953 * 12)
    assert hand["freq"] == ([0.6953, 0.3] if kind == "absolute" else [0.7, 0.3])


@pytest.mark.parametrize(
    "bad",
    ["wrong_stage", "wrong_table", "wrong_size", "unknown_ev", "substitute", "partial"],
)
def test_invalid_or_incomplete_native_solution_is_never_staged(table, bad):
    q = queue(table)
    task = next(q.schedule(scope="open")).task
    raw = opening(table, "UTG")
    if bad == "wrong_stage":
        raw["game"]["stage"] = "PCT25"
    elif bad == "wrong_table":
        raw["game"]["gametype"] = "MTTGeneral_ICM8m1000PTFT"
    elif bad == "wrong_size":
        raw["game"]["players"][3]["stack"] = 25.125
    elif bad == "unknown_ev":
        raw["action_solutions"][1]["evs"][2] = float("nan")
    elif bad == "substitute":
        raw["game"]["is_hand_spot_substitute"] = True
    else:
        raw["players_info"][0]["range"][1] = 0
    with pytest.raises(ValueError):
        q.resolve(task, raw)
    assert not q.output and task.path not in q.index


def test_nonblind_limp_blocks_later_seats_and_zero_weight_cannot_unlock_a_response(
    table,
):
    q = queue(table)
    task = next(q.schedule(scope="open")).task
    assert q.resolve(task, opening(table, "UTG", "C")) == "LIMP"
    assert not q.output
    assert {s.status for s in q.schedule(scope="open")} == {"unreachable", "blocked"}
    q = queue(table)
    raw = opening(table, "UTG")
    for action, p in zip(raw["action_solutions"], [1, 0], strict=True):
        action.update(total_frequency=p, strategy=[p] * 169)
    q.resolve(task, raw)
    assert not [s for s in q.schedule(scope="defend") if s.task]


def test_legacy_upgrade_keeps_45_hands_and_cannot_hide_a_changed_ev(table):
    q = queue(table)
    advance(q, table, 1)
    key, full = next(iter(q.output.items()))
    subset = {k: full["hands"][k] for k in list(full["hands"])[:45]}
    old = {**full, "hands": subset}
    other = queue(table, {key: old})
    state = next(other.schedule(scope="open"))
    assert state.status == "partial"
    raw = opening(table, "UTG")
    raw["action_solutions"][0]["evs"] = [1] * 169
    with pytest.raises(ValueError):
        other.resolve(state.task, raw)
    assert other.nodes[key] == old and not other.output
    other.resolve(state.task, opening(table, "UTG"))
    assert other.output[key] == full
    assert old["hands"] == subset and len(old["hands"]) == 45


def test_ft_can_opt_into_normalized_blind_rows_without_changing_the_default():
    from src.study.branches import Branch
    from src.study.expand_tables import Table

    t = Table(19254, "200", "MTTGeneral_ICM8m200PTFT", (30,) * 8, "ICM", "FT")
    task = Branch("final", "sb", t.tree, t.stacks, SB_FIRST + "-C", "BB", "bb", (t.id,))
    raw = _response(t, "BB", SEATS[:6], {"SB": 1}, price="R3.5")
    raw["players_info"][0]["range"] = [0.9953] * 169
    with pytest.raises(ValueError):
        _check_rows(task, raw)
    assert _check_rows(task, raw, conditional=True) == 0.9953
    raw["action_solutions"][0]["strategy"][128] = 0.6999
    with pytest.raises(ValueError):
        _check_rows(task, raw, conditional=True)


@pytest.fixture
def project(tmp_path, monkeypatch, table):
    monkeypatch.chdir(tmp_path)
    folder = Path("cloudflare/study")
    folder.mkdir(parents=True)
    for file in SOURCES_FT:
        (folder / f"{file}.json").write_text("{}")
    for file in ("icm", "solutions"):
        (folder / f"{file}.json").symlink_to(FOLDER / f"{file}.json")
    output = tmp_path / "checkpoint.json"
    cache = tmp_path / "stored"
    cache.mkdir()
    args = [
        "--table",
        str(table.id),
        "--mode",
        "icm",
        "--output",
        str(output),
        "--cache-dir",
        str(cache),
    ]
    q = queue(table)
    params = next(q.schedule(scope="open")).task.params
    path = cache / (_cache_key("spot_solution", params) + ".json")
    path.write_text(json.dumps({"response": opening(table, "UTG"), "is_null": False}))
    return output, args, path


@pytest.mark.integration
def test_cache_before_live_hard_limit_resume_and_reverify_original_proof(
    project, table
):
    from scripts.study_final_tables import main

    out, args, cached = project
    calls = []

    def provider(*, interval, stop_on_429):
        assert interval == 20 and stop_on_429

        def fetch(params):
            assert params["gametype"] == table.tree
            assert params["depth"] == 30.125 and params["stacks"] == "-".join(
                ["30.125"] * 8
            )
            line = params["preflop_actions"]
            calls.append(line)
            if line == "F-F-F":
                raise RuntimeError("GTOW HTTP 429")
            return opening(table, SEATS[len(line.split("-"))])

        return fetch

    main(args, provider=provider)
    assert not out.exists() and not calls
    main(args + ["--fill", "--limit", "1"], provider=provider)
    assert calls == ["F"]
    assert len(json.loads(out.read_bytes())["new"]) == 2
    cached.unlink()
    with pytest.raises(RuntimeError, match="429"):
        main(args + ["--fill", "--limit", "3"], provider=provider)
    assert calls == ["F", "F-F", "F-F-F"]
    saved = json.loads(out.read_bytes())
    assert len(saved["new"]) == 3 and not saved["expanded"]
    main(args + ["--verify"], provider=provider)
    assert len(calls) == 3
    first = next(iter(saved["new"]))
    saved["new"][first]["hands"]["AA"]["ev"][0] = 99
    out.write_text(json.dumps(saved))
    with pytest.raises(ValueError):
        main(args + ["--verify"], provider=provider)


@pytest.mark.integration
def test_cache_only_can_restore_after_interruption_but_not_a_moved_proof(project):
    from scripts.study_final_tables import main

    out, args, cached = project
    main(args + ["--cache-only"])
    before = out.read_bytes()
    assert list(json.loads(before)["new"]) == ["ft-19254-UTG"]
    out.unlink()
    cached.unlink()
    main(args + ["--cache-only"])
    assert before == out.read_bytes()
    proof = next(out.with_suffix(".replays").glob("*.json"))
    record = json.loads(proof.read_bytes())
    record["params"]["gametype"] = "MTTGeneral_ICM8m1000PTFT"
    proof.write_text(json.dumps(record))
    with pytest.raises(ValueError):
        main(args + ["--verify"])
    assert before == out.read_bytes()


@pytest.mark.parametrize(
    "bad",
    [
        ["--fill"],
        ["--fill", "--limit", "0"],
        ["--limit", "1"],
        ["--interval", "19.9"],
        ["--interval", "nan"],
        ["--decision", "ft-19254-UTG"],
        ["--scope", "return", "--same-price"],
        ["--scope", "return", "--bubble"],
        ["--output", "cloudflare/study/icm.json"],
        ["--output", "stored/data.json"],
    ],
)
def test_cli_never_starts_unbounded_or_overwrites_inputs(project, bad):
    from scripts.study_final_tables import main

    out, args, _ = project
    with pytest.raises(SystemExit):
        main(args + bad, provider=lambda **kwargs: pytest.fail("contacted"))
    assert not out.exists()


@pytest.mark.parametrize(
    "content", ["{}", "null", '{"new":{},"expanded":{},"excluded":{"missing":null}}']
)
def test_cache_only_cannot_overwrite_an_unrelated_checkpoint(project, content):
    from scripts.study_final_tables import main

    out, args, _ = project
    out.write_text(content)
    with pytest.raises(ValueError):
        main(args + ["--cache-only"])
    assert out.read_text() == content and not out.with_suffix(".replays").exists()


def test_impossible_choice_does_not_commit_an_empty_export(project):
    from scripts.study_final_tables import main

    out, args, _ = project
    with pytest.raises(ValueError):
        main(args + ["--cache-only", "--opener", "UTG", "--actor", "SB"])
    assert not out.exists()


def test_unrelated_public_identifier_cannot_be_reused_for_a_different_table(table):
    q = queue(table)
    advance(q, table, 1)
    name, node = next(iter(q.output.items()))
    # An unrelated published node is deliberately outside the active path index.
    other = queue(table, {name: {**node, "stacks": [45] * 8}})
    with pytest.raises(ValueError):
        list(other.schedule(scope="open"))


@pytest.fixture
def paired_fixture(matches):
    from src.study.final_tables import FinalQueue

    pair = next(m for m in matches if m.icm.id == 19254)
    return FinalQueue([pair.icm, pair.chip], {}), pair


def test_shared_price_requires_both_seat_orders_exact_offer_and_actor(paired_fixture):
    q, pair = paired_fixture
    args = {"scope": "key", "openers": ["UTG"], "actors": ["BB"], "pairs": [pair]}
    advance(q, pair.icm, 1)
    assert list(q.schedule(**args)) == []
    chip = next(q.schedule(scope="open", tables=[pair.chip.id]))
    q.resolve(chip.task, opening(pair.chip, "UTG", "R2"))
    assert list(q.schedule(**args)) == []


def test_shared_price_one_side_filter_still_requires_both_lines_and_preserves_rare_offers(
    paired_fixture,
):
    q, pair = paired_fixture
    for t in [pair.icm, pair.chip]:
        first = next(q.schedule(scope="open", tables=[t.id]))
        raw = opening(t, "UTG", "R2.1")
        for action, p in zip(raw["action_solutions"], [0.9999, 0.0001], strict=True):
            action.update(total_frequency=p, strategy=[p] * 169)
        q.resolve(first.task, raw)
    shared = list(q.schedule(scope="key", pairs=[pair], openers=["UTG"]))
    assert [(s.table.mode, s.task.actor) for s in shared] == [
        ("ICM", "SB"),
        ("ChipEV", "SB"),
        ("ICM", "BB"),
        ("ChipEV", "BB"),
    ]
    assert all("0.005" in s.note for s in shared)
    assert [
        s.id
        for s in q.schedule(
            scope="key", pairs=[pair], tables=[pair.chip.id], actors=["BB"]
        )
    ] == [shared[-1].id]
    q.resolve(shared[-1].task, {"warning": "ZERO_RANGE"})
    assert not list(q.schedule(scope="key", pairs=[pair], actors=["BB"]))


@pytest.mark.integration
def test_native_jam_and_numeric_shove_use_distinct_query_codes_but_same_investment(
    matches, full
):
    pairs = [p for p in matches if p.icm.id == 17636]
    states = list(full.schedule(scope="key", pairs=pairs, openers=["SB"]))
    assert {(s.table.id, s.task.line) for s in states} >= {
        (17636, SB_FIRST + "-R10"),
        (8026, SB_FIRST + "-RAI"),
    }


@pytest.mark.integration
def test_reused_chip_tables_never_double_count_same_price_across_both_tournament_fields(
    project, matches
):
    from scripts.study_final_tables import main
    from src.study.final_tables import select

    out, args, _ = project
    tabs = select(matches, tables=[17658, 19254])
    by_tree = {t.tree: t for t in tabs}
    calls = []

    def provider(**kwargs):
        def fetch(params):
            t = by_tree[params["gametype"]]
            calls.append((t.id, params["preflop_actions"]))
            if not params["preflop_actions"]:
                return opening(t, "UTG")
            return _response(t, "BB", SEATS[1:7], {"UTG": 2.1})

        return fetch

    both = args + [
        "--mode",
        "both",
        "--table",
        "17658",
        "--opener",
        "UTG",
        "--fill",
        "--limit",
        "4",
    ]
    main(both + ["--matched"], provider=provider)
    assert Counter(calls) == {(17658, ""): 1, (7979, ""): 1}
    calls.clear()
    main(both + ["--scope", "key", "--same-price", "--actor", "BB"], provider=provider)
    assert Counter(calls) == {(t.id, "R2.1-F-F-F-F-F-F"): 1 for t in tabs}
    assert len(json.loads(out.read_bytes())["new"]) == 6


@pytest.mark.parametrize("offer", ["R29.9", "R30"])
def test_a_near_jam_is_not_an_all_in(paired_fixture, offer):
    q, pair = paired_fixture
    for t, price in [(pair.icm, offer), (pair.chip, "RAI")]:
        task = next(q.schedule(scope="open", tables=[t.id])).task
        raw = opening(t, "UTG", price)
        raw["action_solutions"][1]["action"]["allin"] = price != "R29.9"
        q.resolve(task, raw)
    shared = list(q.schedule(scope="key", pairs=[pair], actors=["SB"]))
    assert len(shared) == (2 if offer == "R30" else 0)


def test_same_price_is_not_an_opening_filter(project):
    from scripts.study_final_tables import main

    out, args, _ = project
    with pytest.raises(SystemExit):
        main(args + ["--same-price"])
    assert not out.exists()


def publisher(path):
    return ["--publish", "--output", str(path)]


@pytest.mark.integration
def test_publish_extends_old_id_in_place_new_rows_once_and_rechecks_after_release(
    project, table
):
    from scripts.study_final_tables import main

    out, args, cache = project
    q = queue(table)
    advance(q, table, 1)
    full = next(iter(q.output.values()))
    old = {**full, "hands": {k: full["hands"][k] for k in list(full["hands"])[:45]}}
    legacy = Path("cloudflare/study/tournament.json")
    added = legacy.with_name("final-actions.json")
    legacy.write_text(json.dumps({"legacy": old}))
    second = next(s.task for s in q.schedule() if s.status == "pending")
    cached = cache.with_name(_cache_key("spot_solution", second.params) + ".json")
    cached.write_text(
        json.dumps({"response": opening(table, "UTG+1"), "is_null": False})
    )

    main(args + ["--cache-only"])
    expected = json.loads(out.read_bytes())
    assert expected["expanded"] == {"legacy": full}
    assert expected["new"][second.id]["parent"] == "legacy"
    cache.unlink()
    cached.unlink()
    main(publisher(out))
    assert json.loads(legacy.read_bytes()) == expected["expanded"]
    assert json.loads(added.read_bytes()) == expected["new"]
    before = [p.stat().st_ino for p in (legacy, added)]
    main(args + ["--verify"])
    main(publisher(out))
    assert before == [p.stat().st_ino for p in (legacy, added)]

    # A new independent export also starts after both published decisions.
    fresh = out.with_name("next.json")
    main(args + ["--output", str(fresh), "--cache-only"])
    assert json.loads(fresh.read_bytes()) == {"new": {}, "expanded": {}, "excluded": {}}
    broken = expected["new"]
    broken[second.id]["hands"]["32o"]["ev"][0] += 1
    added.write_text(json.dumps(broken))
    with pytest.raises(ValueError):
        main(publisher(out))
    assert json.loads(added.read_bytes()) == broken


@pytest.mark.integration
def test_publish_requires_an_exact_proof_before_any_write(project):
    from scripts.study_final_tables import main

    out, args, _ = project
    main(args + ["--cache-only"])
    proof = next(out.with_suffix(".replays").glob("*.json"))
    proof.unlink()
    with pytest.raises(ValueError):
        main(publisher(out))
    assert not Path("cloudflare/study/final-actions.json").exists()


def test_publication_cannot_silently_ignore_scope(project):
    from scripts.study_final_tables import main

    _, args, _ = project
    with pytest.raises(SystemExit):
        main(args + ["--publish"])


@pytest.fixture
def small_blind_raise(table):
    q = queue(table)
    advance(q, table, 6)
    task = next(q.schedule(scope="defend", openers=["BTN"], actors=["SB"])).task
    q.resolve(task, _response(table, "SB", SEATS[:5], {"BTN": 2.1}, price="R7"))
    return q


def _after_sb(table, actor="BB"):
    folded = SEATS[:5] + ([] if actor == "BB" else ["BB"])
    raw = _response(table, actor, folded, {"BTN": 2.1, "SB": 7}, price="C")
    if actor == "BTN":
        raw["players_info"][0]["range"] = [0.3] * 169
        raw["players_info"].extend(
            {"player": {"position": pos}, "range": [weight] * 169, "total_eq": None}
            for pos, weight in [("SB", 0.3), ("BB", 0.7)]
        )
    return raw


COLD_BB = "ft-19254-BTN-SB-R2p1-R7-BB"
BACK_BTN = "ft-19254-BTN-SB-R2p1-R7-F"


def test_sb_reraise_needs_explicit_cold_decision_then_actual_bb_fold(
    small_blind_raise, table
):
    from src.study.final_tables import FinalQueue

    q = small_blind_raise
    assert not list(q.schedule(scope="return"))
    with pytest.raises(ValueError):
        list(q.schedule(scope="return", decisions=[COLD_BB, BACK_BTN]))
    (cold,) = q.schedule(scope="return", decisions=[COLD_BB])
    assert cold.task.actor == "BB"
    assert cold.task.parent == "ft-19254-BTN-SB-R2p1"
    assert cold.task.line == "F-F-F-F-F-R2.1-R7"
    q.resolve(cold.task, _after_sb(table))
    assert not list(q.schedule(scope="return"))
    (back,) = q.schedule(scope="return", decisions=[BACK_BTN], actors=["BTN"])
    assert back.task.actor == "BTN"
    assert back.task.parent == COLD_BB
    assert back.task.line == "F-F-F-F-F-R2.1-R7-F"
    assert back.via == "ft-19254-BTN"
    child = q.resolve(back.task, _after_sb(table, "BTN"))
    assert child["hands"]["AA"]["reach"] == pytest.approx(1.8)
    FinalQueue([table], q.output, published=q.output).replay({}, None, read=None)
    assert not any(s.id in (BACK_BTN, COLD_BB) for s in q.schedule(scope="all"))


@pytest.mark.parametrize(
    "native,parent,valid",
    [
        (False, "ft-19254-BTN-SB-R2p1", True),
        (False, "ft-19254-BTN", False),
        (True, "ft-19254-BTN-SB-R2p1", False),
    ],
)
def test_only_an_external_reply_can_link_to_the_sb_across_a_verified_bb_fold(
    small_blind_raise, table, native, parent, valid
):
    from src.study.final_tables import FinalQueue

    q = small_blind_raise
    (cold,) = q.schedule(scope="return", decisions=[COLD_BB])
    q.resolve(cold.task, _after_sb(table))
    (back,) = q.schedule(scope="return", decisions=[BACK_BTN])
    q.resolve(back.task, _after_sb(table, "BTN"))
    base = q.output.copy()
    key = BACK_BTN if native else "lesson-btn-vs-sb"
    base[key] = {**base.pop(BACK_BTN), "parent": parent}
    replay = FinalQueue([table], base, published=base if native else ())
    replies = replay.schedule(scope="return", decisions=[key])
    if not valid:
        with pytest.raises(ValueError, match="Wrong return parent"):
            list(replies)
        return
    (row,) = replies
    assert row.status == "existing"
    assert row.task.parent == parent
    assert row.task.line == cold.task.line + "-F"
    assert row.via == "ft-19254-BTN"


@pytest.mark.parametrize("absent", ["all_folds", "hand_support", "complete_range"])
def test_sb_return_cannot_infer_bb_folds_from_a_possible_line(
    small_blind_raise, table, absent
):
    q = small_blind_raise
    (cold,) = q.schedule(scope="return", decisions=[COLD_BB])
    raw = _after_sb(table)
    fold, call = raw["action_solutions"]
    if absent == "all_folds":
        fold.update(total_frequency=0, strategy=[0] * 169)
        call.update(total_frequency=1, strategy=[1] * 169)
    if absent == "hand_support":
        fold["strategy"] = [0] * 169
        call["strategy"] = [1] * 169
    q.resolve(cold.task, raw)
    if absent == "complete_range":
        del q.output[COLD_BB]["hands"]["AA"]
        q = queue(table, q.output)
    with pytest.raises(ValueError):
        list(q.schedule(scope="return", decisions=[BACK_BTN]))


@pytest.mark.parametrize("seat", ["BTN", "SB", "BB"])
def test_sb_return_checks_all_three_ranges_before_staging(
    small_blind_raise, table, seat
):
    q = small_blind_raise
    (cold,) = q.schedule(scope="return", decisions=[COLD_BB])
    q.resolve(cold.task, _after_sb(table))
    (back,) = q.schedule(scope="return", decisions=[BACK_BTN])
    raw = _after_sb(table, "BTN")
    next(row for row in raw["players_info"] if row["player"]["position"] == seat)[
        "range"
    ][0] = 0.9
    with pytest.raises(ValueError):
        q.resolve(back.task, raw)
    assert BACK_BTN not in q.output


@pytest.mark.integration
def test_explicit_sb_return_survives_a_restart_between_bb_and_opener(
    project, small_blind_raise, table
):
    from scripts.study_final_tables import main

    output, args, _ = project
    Path("cloudflare/study/final-actions.json").write_text(
        json.dumps(small_blind_raise.output)
    )
    calls = []

    def provider(**kwargs):
        def request(params):
            line = params["preflop_actions"]
            calls.append(line)
            return _after_sb(table, "BTN" if line.endswith("-F") else "BB")

        return request

    run = args + ["--scope", "return", "--opener", "BTN", "--fill", "--limit", "1"]
    with pytest.raises(ValueError):
        main(run + ["--decision", BACK_BTN], provider=provider)
    assert not calls and not output.exists()
    for key in (COLD_BB, BACK_BTN, BACK_BTN):
        main(run + ["--decision", key], provider=provider)
    assert calls == ["F-F-F-F-F-R2.1-R7", "F-F-F-F-F-R2.1-R7-F"]
    assert json.loads(output.read_bytes())["new"][BACK_BTN]["parent"] == COLD_BB
    main(args + ["--verify"])
