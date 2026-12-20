"""Only exact, reachable MTT decisions can become public cold-action examples."""

from collections import Counter
from copy import deepcopy
import json
from pathlib import Path

import pytest

from src.gtow.cache import _cache_key
from src.hands.position_constants import POSITION_ORDER

FOLDER = Path(__file__).parents[1] / "cloudflare" / "study"
CO = "F-F-F-F-R2"
SINGLE = "MTTGeneral_8m"


@pytest.fixture(scope="module")
def data():
    from scripts.study_cold_actions import sources

    # Replay the original request set, before the optional first defences.
    # Synthetic intermediate folds below must not duplicate those live IDs.
    tables, base = sources(FOLDER)
    return tables, {k: n for k, n in base.items() if not k.startswith("od-")}


@pytest.fixture
def study_dir(tmp_path):
    from scripts.study_cold_actions import SOURCES

    folder = tmp_path / "public"
    folder.mkdir()
    for name in (*SOURCES, "solutions"):
        (folder / f"{name}.json").symlink_to(FOLDER / f"{name}.json")
    return folder


def test_panels_leave_the_unmatched_knockouts_out_and_keep_multi_separate(data):
    from src.study.cold_actions import ColdQueue

    tables, base = data
    assert Counter(t.tier for t in tables) == {
        "core": 8,
        "250": 4,
        "180": 3,
        "160": 5,
        "ft": 5,
    }
    assert all(t.tree != "MTTGeneral" for t in tables)
    states = ColdQueue(tables, base).states()
    assert Counter(s.table.tier for s in states if s.status != "existing") == {
        "core": 135,
        "250": 34,
        "180": 27,
        "160": 45,
        "ft": 45,
    }
    assert {s.id for s in states if s.status == "existing"} == {
        "ai30-BTN",
        "as30-BTN",
        "ai30-SB",
        "as30-SB",
        "ai30-SB-sq",
        "as30-SB-sq",
        "ai30-CO-sq",
        "as30-CO-sq",
        "sqi25a-BTN-SB",
        "sqp25-BTN-SB",
    }
    pending = [s for s in states if s.status == "pending"]
    assert len({s.task.path for s in pending}) == len(pending)
    assert not any(s.task.line.startswith("F-F-F-F-R2.1") for s in pending)
    assert [(s.id, s.task.line) for s in pending if s.table.id == 7979] == [
        ("f7979-UTG", "")
    ]
    assert any(s.status == "blocked" for s in states)
    assert not any(s.status == "unreachable" for s in states)


def test_only_existing_price_unlocks_the_third_seat_and_only_real_folds_continue(data):
    from src.study.cold_actions import ColdQueue

    tables, base = data
    selected = [t for t in tables if t.id == 11617]
    queue = ColdQueue(selected, base)
    tasks = {s.task.line: s.task for s in queue.states() if s.status == "pending"}
    assert tasks[CO + "-R4.5"].actor == "SB"
    assert tasks[CO + "-F-R5"].actor == "BB"
    assert tasks[CO + "-C-R7"].actor == "BB"
    assert CO + "-R4.5-F" not in tasks
    assert CO + "-C-R7-F-F" not in tasks
    assert not any("R6.5" in line for line in tasks)


def _opening(position="UTG", *, reach=1.0, raise_code="R2"):
    folded = set(POSITION_ORDER[: POSITION_ORDER.index(position)])
    players = []
    for pos in POSITION_ORDER:
        chips = {"SB": 0.5, "BB": 1}.get(pos, 0)
        players.append(
            {
                "position": pos,
                "is_folded": pos in folded,
                "is_active": pos == position,
                "chips_on_table": chips,
                "stack": 30.125,
                "current_stack": 30 - chips,
                "bounty_in_bb": None,
            }
        )
    return {
        "warning": None,
        "game": {
            "players": players,
            "gametype": SINGLE,
            "active_position": position,
            "pot": 2.5,
            "is_hand_spot_substitute": False,
            "board": "",
            "current_street": {"type": "PREFLOP"},
        },
        "players_info": [
            {"player": {"position": position}, "range": [reach] * 169, "total_eq": None}
        ],
        "action_solutions": [
            {
                "action": {"code": code, "allin": False, "position": position},
                "total_frequency": value,
                "strategy": [value] * 169,
                "evs": [0] * 169,
            }
            for code, value in [("F", 0.7), (raise_code, 0.3)]
        ],
    }


def _seed(data):
    from src.study.cold_actions import ColdQueue

    tables, base = data
    q = ColdQueue([t for t in tables if t.id == 7979], base)
    (first,) = [s for s in q.states() if s.status == "pending"]
    return q, first.task


@pytest.mark.parametrize(
    "mutation",
    [
        "wrong_stack",
        "wrong_mode",
        "wrong_actor",
        "wrong_seats",
        "duplicate",
        "wrong_chip",
        "wrong_fold",
        "wrong_position",
        "substitute",
        "warning",
        "limp",
        "not_finite",
        "pot",
        "board",
        "wrong_price",
        "strategy",
    ],
)
def test_untrusted_reply_cannot_poison_a_resumed_export(data, mutation):
    q, task = _seed(data)
    raw = _opening()
    game = raw["game"]
    rows = raw["action_solutions"]
    p = game["players"]
    if mutation == "wrong_stack":
        p[3]["stack"] = 35.125
    elif mutation == "wrong_mode":
        game["gametype"] = "MTTGeneral"
    elif mutation == "wrong_actor":
        game["active_position"] = "BTN"
    elif mutation == "wrong_seats":
        p.pop()
    elif mutation == "duplicate":
        p[1]["position"] = "UTG"
    elif mutation == "wrong_chip":
        p[1]["chips_on_table"] = 0.5
    elif mutation == "wrong_fold":
        p[5]["is_folded"] = True
    elif mutation == "wrong_position":
        rows[0]["action"]["position"] = "SB"
    elif mutation == "substitute":
        game["is_hand_spot_substitute"] = True
    elif mutation == "warning":
        raw["warning"] = "NOT_FOUND"
    elif mutation == "limp":
        rows[1]["action"]["code"] = "C"
    elif mutation == "not_finite":
        rows[0]["evs"][125] = float("nan")
    elif mutation == "pot":
        game["pot"] = 4.5
    elif mutation == "board":
        game["board"] = "Ac6h2d"
    elif mutation == "wrong_price":
        rows[1]["action"]["code"] = "R2.1"
    elif mutation == "strategy":
        rows[1]["strategy"][125] = 0.75
    with pytest.raises(ValueError):
        q.resolve(task, raw)
    assert not q.output and not q.rejected


def test_known_zero_frequency_blocks_a_branch_and_jam_still_has_a_distinct_code(data):
    from src.study.cold_actions import ColdQueue

    tables, base = data
    old = deepcopy(base["ai30-BTN"])
    for row in old["actions"]:
        row["freq"] = {"F": 0.99, "C": 0, "R4.5": 0.005, "R32": 0.005}[row["code"]]
    queue = ColdQueue([t for t in tables if t.id == 11617], {**base, "ai30-BTN": old})
    # A visible, already published squeeze conflicts with a zero-weight flat.
    with pytest.raises(ValueError):
        queue.states()


def test_rejection_and_legacy_parent_bridge_are_resumable(data):
    from src.study.cold_actions import ColdQueue

    q, task = _seed(data)
    q.resolve(task, {"warning": "ZERO_RANGE"})
    assert not q.output
    again = ColdQueue(q.tables, data[1], rejected=q.rejected)
    states = again.states()
    assert all(s.status == "unreachable" for s in states)
    assert any("ZERO_RANGE" in s.note for s in states)
    assert not any(s.task and s.status == "pending" for s in states)


@pytest.mark.integration
def test_cache_preview_is_read_only_and_failed_second_request_resumes(
    tmp_path, data, study_dir
):
    from scripts.study_cold_actions import main

    _, task = _seed(data)
    cache = tmp_path / "cache"
    cache.mkdir()
    name = _cache_key("spot_solution", task.params) + ".json"
    (cache / name).write_text(json.dumps({"is_null": False, "response": _opening()}))
    output = tmp_path / "cold-actions.json"
    args = [
        "--study-dir",
        str(study_dir),
        "--status",
        str(tmp_path / "exclusions.json"),
        "--tier",
        "core",
        "--table",
        "7979",
        "--cache-dir",
        str(cache),
        "--output",
        str(output),
        "--limit",
        "2",
    ]
    calls = []

    def fake(*, interval):
        assert interval >= 20

        def request(params):
            calls.append(params["preflop_actions"])
            assert params["gametype"] == SINGLE
            raise RuntimeError("interrupted")

        return request

    for invalid in (
        ["--fill", "--interval", "19"],
        ["--fill", "--interval", "nan"],
        ["--fill", "--limit", "0"],
    ):
        with pytest.raises(SystemExit):
            main(args + invalid, provider=fake)
    main(args, provider=fake)
    assert calls == [] and not output.exists()
    with pytest.raises(RuntimeError):
        main(args + ["--fill"], provider=fake)
    assert calls == ["F"]
    before = json.loads(output.read_text())
    assert list(before) == ["f7979-UTG"]
    assert len(before["f7979-UTG"]["hands"]) == 169
    (cache / name).unlink()
    with pytest.raises(RuntimeError):
        main(args + ["--fill"], provider=fake)
    assert calls == ["F", "F"]
    assert json.loads(output.read_text()) == before
    corrupt = deepcopy(before)
    corrupt["f7979-UTG"]["stage"] = "FT"
    output.write_text(json.dumps(corrupt))
    with pytest.raises(ValueError):
        main(args + ["--fill"], provider=fake)
    assert calls == ["F", "F"]


def _response(table, actor, folded, commits, *, price="R7"):
    raw = _opening(actor, raise_code=price)
    game = raw["game"]
    game["gametype"] = table.tree
    chips = {"SB": 0.5, "BB": 1, **commits}
    game["pot"] = 1 + sum(chips.values())
    for p, depth in zip(game["players"], table.stacks, strict=True):
        pos = p["position"]
        put = chips.get(pos, 0)
        p.update(
            stack=depth + 0.125,
            current_stack=depth - put,
            chips_on_table=put,
            is_folded=pos in folded,
        )
    return raw


def test_replay_uses_the_price_taken_by_the_prior_actor_not_their_seat_index(data):
    from src.study.cold_actions import ColdQueue
    from src.solver.strategy import HAND_TO_169

    tables, base = data
    (table,) = [t for t in tables if t.id == 8011]
    q = ColdQueue([table], base)
    source = base["s17657-UTG"]
    task = next(s.task for s in q.states() if s.task and s.task.line == "R2-F-F-F-F-F")
    raw = _response(table, "SB", POSITION_ORDER[1:6], {"UTG": 2})
    # UTG's action menu has F first and Raise second.
    weights = [0] * 169
    for hand, values in source["hands"].items():
        weights[HAND_TO_169[hand]] = values["freq"][1]
    raw["players_info"].append(
        {"player": {"position": "UTG"}, "range": weights, "total_eq": None}
    )
    bad = deepcopy(raw)
    bad["players_info"][1]["range"][HAND_TO_169["AA"]] = 0
    with pytest.raises(ValueError):
        q.resolve(task, bad)
    node = q.resolve(task, raw)
    assert node["parent"] == "s17657-UTG"
    assert any(
        s.task and s.task.line == "R2-F-F-F-F-F-R7" and s.status == "pending"
        for s in q.states()
    )


@pytest.mark.parametrize("mode_id,code", [(8026, "RAI"), (11601, "R10")])
def test_short_blind_uses_the_exact_ten_blind_shove_on_both_trees(data, mode_id, code):
    from src.study.cold_actions import ColdQueue

    tables, base = data
    (table,) = [t for t in tables if t.id == mode_id]
    q = ColdQueue([table], base)
    task = next(s.task for s in q.states() if s.task and s.task.line == "R2-F-F-F-F-F")
    raw = _response(table, "SB", POSITION_ORDER[1:6], {"UTG": 2}, price="R4")
    rows = raw["action_solutions"]
    rows.append(deepcopy(rows[-1]))
    rows[-1]["action"].update(code=code, allin=True)
    for row, p in zip(rows, [0.8, 0.01, 0.19], strict=True):
        row.update(total_frequency=p, strategy=[p] * 169)
    q.resolve(task, raw)
    next_steps = [s.task for s in q.states() if s.task and s.task.parent == task.id]
    assert [(t.line, t.actor) for t in next_steps] == [("R2-F-F-F-F-F-" + code, "BB")]


@pytest.mark.parametrize(
    "id_,size,known,parent",
    [
        (8011, "R8", "as30-CO-sq", "as30-SB-sq"),
        (11617, "R7", "ai30-CO-sq", "ai30-SB-sq"),
    ],
)
def test_inserting_bb_checks_the_old_fold_and_reuses_the_published_co_reply(
    data, id_, size, known, parent
):
    from src.study.cold_actions import ColdQueue

    tables, base = data
    (t,) = [t for t in tables if t.id == id_]
    q = ColdQueue([t], base)
    line = CO + "-C-" + size
    assert "sq-CO" not in q.panels([t])[str(id_)]
    task = next(s.task for s in q.states() if s.task and s.task.line == line)
    raw = _response(
        t,
        "BB",
        POSITION_ORDER[:4],
        {"CO": 2, "BTN": 2, "SB": int(size[1:])},
        price="R18",
    )
    impossible = deepcopy(raw)
    for row, weight in zip(impossible["action_solutions"], [0, 1], strict=True):
        row.update(total_frequency=weight, strategy=[weight] * 169)
    with pytest.raises(ValueError):
        q.resolve(task, impossible)
    assert not q.output
    q.resolve(task, raw)
    resumed = ColdQueue([t], base, q.output)
    states = resumed.states()
    slot = resumed.panels([t])[str(id_)]
    assert slot["sq-CO"] == known and slot["sq-BB"] == task.id
    (old,) = [s for s in states if s.id == known]
    assert old.status == "existing" and old.via == task.id and old.task.parent == parent
    (nxt,) = [s for s in states if s.task and s.task.parent == known]
    assert nxt.task.line == line + "-F-F" and nxt.task.actor == "BTN"
    assert set(q.output) == {task.id}


@pytest.mark.parametrize(
    "change", ["gametype", "stage", "flag", "wrong_allin", "wrong_bounty"]
)
def test_game_integrity_is_checked_before_terminal_exclusion(data, change):
    q, task = _seed(data)
    raw = _opening(reach=0.001)
    if change == "gametype":
        raw["game"]["gametype"] = "MTTGeneral"
    elif change == "stage":
        raw["game"]["stage"] = "FT"
    elif change == "flag":
        raw["game"]["is_hand_spot_substitute"] = True
    elif change == "wrong_allin":
        raw["action_solutions"][1]["action"]["allin"] = True
    elif change == "wrong_bounty":
        raw["game"]["players"][0]["bounty_in_bb"] = 5
    with pytest.raises(ValueError):
        q.resolve(task, raw)
    assert not q.rejected and not q.output


@pytest.mark.parametrize("weight,visible", [(0.0049, False), (0.005, True)])
def test_minimum_display_weight_is_inclusive_and_is_separate_from_action_weight(
    data, weight, visible
):
    q, task = _seed(data)
    raw = _opening(reach=weight)
    if not visible:
        assert q.resolve(task, raw) == "BELOW_REACH"
        assert any(s.note == "BELOW_REACH" for s in q.states())
        return
    q.resolve(task, raw)
    assert len(q.output[task.id]["hands"]) == 169
    assert any(s.status == "saved" and "0.005" in s.note for s in q.states())


def test_resume_rejects_a_different_table_order_a_torn_parent_and_a_wrong_line(data):
    from src.study.cold_actions import ColdQueue

    q, task = _seed(data)
    q.resolve(task, _opening())
    for patch in [
        {"gametype": "MTTGeneral"},
        {"parent": "not-a-parent"},
        {"line": ["F", "", ""]},
        {"actor": "BB"},
        {"url": "https://invalid.invalid/"},
        {"bounties": [1] * 8},
        {"hands": {}},
        {"grid": "-" * 169},
    ]:
        changed = {task.id: {**q.output[task.id], **patch}}
        with pytest.raises(ValueError):
            ColdQueue(q.tables, data[1], changed).states()


@pytest.mark.integration
def test_separate_staging_reuses_published_ids_and_preserves_previous_rows(
    tmp_path, data, study_dir
):
    from scripts.study_cold_actions import main

    q, task = _seed(data)
    q.resolve(task, _opening())
    folder = study_dir
    (folder / "cold-actions.json").write_text(json.dumps(q.output))
    output = tmp_path / "stage.json"
    cli = [
        "--status",
        str(tmp_path / "exclusions.json"),
        "--tier",
        "core",
        "--table",
        "7979",
        "--limit",
        "1",
        "--fill",
        "--study-dir",
        str(folder),
        "--output",
        str(output),
        "--cache-dir",
        str(tmp_path),
    ]
    calls = []

    def provider(*, interval):
        def request(params):
            calls.append(params["preflop_actions"])
            return _opening("UTG+1")

        return request

    main(cli, provider=provider)
    assert calls == ["F"]
    assert json.loads(output.read_text())["f7979-UTG"] == q.output["f7979-UTG"]
    assert json.loads((folder / "cold-actions.json").read_text()) == q.output
    broken = deepcopy(q.output)
    broken[task.id]["hands"]["AA"]["ev"][0] = 998.0
    output.write_text(json.dumps(broken))
    with pytest.raises(ValueError):
        main(cli, provider=provider)
    assert calls == ["F"]


def test_zero_range_at_omitted_blind_cannot_invalidate_a_legacy_squeeze(data):
    from src.study.cold_actions import ColdQueue

    tables, base = data
    q = ColdQueue([t for t in tables if t.id == 11617], base)
    task = next(s.task for s in q.states() if s.task and s.task.line == CO + "-C-R7")
    with pytest.raises(ValueError):
        q.resolve(task, {"warning": "ZERO_RANGE"})
    assert not q.rejected and not q.output


def test_finite_repeatable_state_for_the_entire_30bb_open_3bet_and_squeeze_panel(data):
    from src.study.cold_actions import ColdQueue

    q, _ = _seed(data)
    picked = {}
    for _ in range(24):
        step = next(s for s in q.states() if s.status == "pending")
        task = step.task
        if "R" not in task.line:
            raw = _opening(task.actor)
        else:
            tokens = task.line.split("-")
            opener = tokens.index("R2")
            # The chosen synthetic table has one 6bb nonjam 3bet, and a
            # squeeze to 8bb when BTN flats CO. Build commitments from the
            # known seat arrangements, not the planner's replay.
            pos = POSITION_ORDER[opener]
            paid = {pos: 2}
            if "C" in tokens:
                paid["BTN"] = 2
            for k in [5, 6]:
                if len(tokens) > k and tokens[k] in ("R6", "R8"):
                    paid[POSITION_ORDER[k]] = int(tokens[k][1:])
            folded = set(POSITION_ORDER[:opener])
            if len(tokens) > opener + 1:
                folded.update(
                    POSITION_ORDER[i]
                    for i in range(opener + 1, min(8, len(tokens)))
                    if tokens[i] == "F"
                )
            if len(tokens) == 9:
                folded.add("CO")
            response = (
                "R18"
                if "R6" in tokens or "R8" in tokens
                else "R8" if "C" in tokens else "R6"
            )
            raw = _response(step.table, task.actor, folded, paid, price=response)
            if task.line == CO:
                rows = raw["action_solutions"]
                rows.append(deepcopy(rows[0]))
                rows[-1]["action"]["code"] = "C"
                for row, p in zip(rows, [0.4, 0.3, 0.3], strict=True):
                    row.update(total_frequency=p, strategy=[p] * 169)
            if len(tokens) >= 8:
                raw["players_info"][0]["range"] = [0.3] * 169
        q.resolve(task, raw)
        picked[task.line] = task.actor
    assert len(picked) == 24
    assert {
        x: picked[x]
        for x in (CO + "-R6", CO + "-R6-F", CO + "-R6-F-F", CO + "-C-R8-F-F")
    } == {
        CO + "-R6": "SB",
        CO + "-R6-F": "BB",
        CO + "-R6-F-F": "CO",
        CO + "-C-R8-F-F": "BTN",
    }
    resumed = ColdQueue(q.tables, data[1], dict(reversed(q.output.items())))
    assert Counter(s.status for s in resumed.states()) == {"saved": 24}
    assert set(resumed.panels(q.tables)["7979"].values()) == set(q.output)


def test_compressed_utg_to_sb_checks_every_known_intervening_fold(data):
    from src.study.cold_actions import ColdQueue

    tables, base = data
    (table,) = [t for t in tables if t.id == 8011]
    gap = {
        **base["s17657-UTG"],
        "actor": "BTN",
        "line": ["R2-F-F-F-F", "", ""],
        "actions": [
            {"code": "F", "freq": 0, "jam": False},
            {"code": "C", "freq": 1, "jam": False},
        ],
    }
    q = ColdQueue([table], {**base, "example": gap})
    utg = [s for s in q.states() if s.id.startswith("cold-8011-UTG-")]
    assert len(utg) == 3 and all(s.status == "unreachable" for s in utg)
    assert "example" in utg[0].note


def test_fractional_frequency_warning_is_preserved_at_exact_0_005(data):
    q, task = _seed(data)
    raw = _opening()
    for row, p in zip(raw["action_solutions"], [0.995, 0.005], strict=True):
        row.update(total_frequency=p, strategy=[p] * 169)
    q.resolve(task, raw)
    (state,) = [s for s in q.states() if s.id == "cold-7979-UTG-SB"]
    assert state.status == "pending" and "0.005" in state.note


@pytest.mark.integration
def test_panel_export_accepts_validated_staged_ids_but_never_previews_cache(
    tmp_path, study_dir, data
):
    from scripts.study_cold_actions import main
    from src.study.cold_actions import ColdQueue

    tables, base = data
    (table,) = [t for t in tables if t.id == 8011]
    queue = ColdQueue([table], base)
    tasks = {
        s.task.actor + s.task.line: s.task
        for s in queue.states()
        if s.status == "pending"
    }
    task = tasks["SBR2-F-F-F-F-F"]
    raw = _response(table, "SB", POSITION_ORDER[1:6], {"UTG": 2})
    queue.resolve(task, raw)
    staged = tmp_path / "stage.json"
    staged.write_text(json.dumps(queue.output))
    cache_key = _cache_key("spot_solution", tasks["SBF-F-F-F-F-R2"].params)
    replay = _response(table, "SB", POSITION_ORDER[:5], {"BTN": 2})
    (tmp_path / (cache_key + ".json")).write_text(
        json.dumps({"is_null": False, "response": replay})
    )
    result = tmp_path / "third.json"
    opts = [
        "--study-dir",
        str(study_dir),
        "--cache-dir",
        str(tmp_path),
        "--status",
        str(tmp_path / "exclusions.json"),
        "--output",
        str(staged),
        "--tier",
        "core",
    ]
    for forbidden in (["--cache-only"], ["--fill", "--limit", "1"]):
        with pytest.raises(SystemExit):
            main(opts + ["--panels", str(result), *forbidden])
    with pytest.raises(SystemExit):
        main(opts + ["--panels", str(staged)])
    main(opts + ["--panels", str(result)])
    panels = json.loads(result.read_text())
    assert set(panels) == {"8011", "11617"}
    assert panels["8011"] == {
        **{p: "s17657-" + p for p in POSITION_ORDER[:-1]},
        "CO-BTN": "as30-BTN",
        "CO-SB": "as30-SB",
        "sq-SB": "as30-SB-sq",
        "UTG-SB": task.id,
    }
    assert "sq-CO" not in panels["11617"]
    assert json.loads(staged.read_text()) == queue.output
