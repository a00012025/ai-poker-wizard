"""Offline contracts for the missing preflop branches and resumable owner CLI."""

import json
from pathlib import Path

import pytest

from src.gtow.cache import _cache_key
from src.study.preflop_cache import cached_preflop
from src.hands.position_constants import POSITION_ORDER

FOLDER = Path(__file__).parents[1] / "cloudflare" / "study"
SB = "F-F-F-F-F-F"
BTN = "F-F-F-F-F"


def seat(actor, line, *choices, depth=30):
    return {
        "street": "preflop",
        "board": "",
        "line": [line, "", ""],
        "gametype": "MTTGeneral",
        "mode": "ChipEV",
        "stage": "",
        "positions": POSITION_ORDER,
        "actor": actor,
        "stacks": [depth] * 8,
        "bounties": [None] * 8,
        "actions": [{"code": a, "freq": f, "jam": a == "RAI"} for a, f in choices],
    }


def reply(actor, choices=(("F", 0.4), ("C", 0.6)), *, depth=30, reach=1):
    return {
        "warning": None,
        "game": {
            "is_hand_spot_substitute": False,
            "board": "",
            "active_position": actor,
            "pot": 3,
            "current_street": {"type": "PREFLOP"},
            "players": [
                {"position": pos, "stack": depth + 0.125, "bounty_in_bb": None}
                for pos in POSITION_ORDER
            ],
        },
        "players_info": [
            {"player": {"position": actor}, "range": [reach] * 169, "total_eq": None}
        ],
        "action_solutions": [
            {
                "action": {"code": a, "allin": a == "RAI"},
                "total_frequency": f,
                "strategy": [f] * 169,
                "evs": [0] * 169,
            }
            for a, f in choices
        ],
    }


def test_180_left_keeps_second_raise_one_tenth_short_of_effective_shove():
    from src.study.branches import BranchQueue

    source = json.loads((FOLDER / "tournament.json").read_text())
    base = {
        key: source[key]
        for key in ("t9524-BTN", "t9524-SB", "t9524-BB-BTN", "t9524-BB-BTN-jam")
    }
    (missing,) = [
        task for task in BranchQueue(base).pending(["bb"]) if task.parent == "t9524-BTN"
    ]
    assert missing.actor == "BB"
    assert missing.parent == "t9524-BTN"
    assert missing.params == {
        "gametype": "MTTGeneral_ICM8m1000PTBUBBLE180PT",
        "depth": 45.125,
        "stacks": "45.125-50.125-35.125-25.125-40.125-20.125-10.125-15.125",
        "preflop_actions": BTN + "-R14.9-F",
    }


def test_all_blind_actions_include_tiny_opens_and_continue_after_limp_raise():
    from src.study.branches import BranchQueue

    queue = BranchQueue(
        {
            "sb": seat(
                "SB", SB, ("C", 0.5), ("R2", 0.000807), ("RAI", 0), ("F", 0.499193)
            ),
            "limp": seat("BB", SB + "-C", ("X", 0.7), ("R4", 0.3)),
        }
    )
    iterator = queue.pending(["bvb"])
    first = next(iterator)
    assert first.line == SB + "-R2"
    queue.resolve(first, reply("BB"))
    second = next(iterator)
    assert second.line == SB + "-C-R4"
    assert second.actor == "SB"
    queue.resolve(second, reply("SB", (("F", 0.5), ("C", 0.3), ("RAI", 0.2))))
    [third] = iterator
    assert third.line == SB + "-C-R4-RAI"
    assert third.actor == "BB" and third.parent == second.id
    assert "stacks" not in third.params


def test_every_size_returns_to_opener_but_only_nonjam_can_lead_to_fourbet():
    from src.study.branches import BranchQueue

    node = seat(
        "BB",
        "F-F-F-R2.3-F-F-F",
        ("F", 0.4),
        ("R9.3", 0.1),
        ("R14", 0.2),
        ("RAI", 0.3),
        depth=40,
    )
    queue = BranchQueue({"def": node})
    result = []
    for task in queue.pending(["threebet", "fourbet"]):
        result.append((task.actor, task.line.split("-")[7:]))
        if task.topic == "threebet" and not task.line.endswith("-RAI"):
            queue.resolve(
                task, reply("HJ", (("F", 0.6), ("R25", 0.1), ("RAI", 0.3)), depth=40)
            )
    assert sorted(result) == sorted(
        [
            ("HJ", ["R9.3"]),
            ("HJ", ["R14"]),
            ("HJ", ["RAI"]),
            ("BB", ["R9.3", "R25"]),
            ("BB", ["R14", "R25"]),
            ("BB", ["R9.3", "RAI"]),
            ("BB", ["R14", "RAI"]),
        ]
    )


def test_squeeze_and_cold_decisions_observe_intervening_folds_and_keep_trees_separate():
    from src.study.branches import BranchQueue

    line = "F-F-F-F-R2.1"
    btn = seat("BTN", line, ("C", 0.3), ("R6", 0.2), ("RAI", 0.1), ("F", 0.4))
    base = {
        "btn": btn,
        "sb": seat("SB", line + "-C", ("F", 0.6), ("R8", 0.4)),
        "cold": seat("SB", line + "-R6", ("C", 1), ("F", 0)),
        "other": {
            **btn,
            "gametype": "MTTGeneral_8m",
            "stacks": [30, 32, 33, 35, 24, 30, 10, 15],
        },
    }
    queue = BranchQueue(base)
    actual = {}
    for task in queue.pending(["squeeze", "cold", "threebet"]):
        actual[task.line] = task.actor
        if task.line == line + "-C-R8-F":
            queue.resolve(task, reply("CO"))
    assert actual[line + "-C-F"] == "BB"
    assert actual[line + "-C-R8-F"] == "CO"
    assert actual[line + "-C-R8-F-F"] == "BTN"
    assert actual[line + "-RAI"] == "SB"
    assert actual[line + "-RAI-F"] == "BB"
    assert actual[line + "-RAI-F-F"] == "CO"
    assert not any(s.startswith(line + "-R6-F") for s in actual)


@pytest.mark.parametrize(
    "failure", [None, "substitute", "wrong_stack", "wrong_actor", "bad_warning"]
)
def test_unconfirmed_or_mismatched_results_are_not_terminal(failure):
    from src.study.branches import BranchQueue

    queue = BranchQueue({"sb": seat("SB", SB, ("RAI", 0.3))})
    [task] = queue.pending(["bvb"])
    raw = reply("BB")
    if failure is None:
        raw = None
    elif failure == "substitute":
        raw["game"]["is_hand_spot_substitute"] = True
    elif failure == "wrong_stack":
        raw["game"]["players"][7]["stack"] = 29.125
    elif failure == "wrong_actor":
        raw = reply("SB")
    else:
        raw["warning"] = "NOT_FOUND"
    with pytest.raises((ValueError, RuntimeError)):
        queue.resolve(task, raw)
    assert list(queue.pending(["bvb"])) == [task]


@pytest.mark.parametrize(
    ("raw", "reason"),
    [
        ({"warning": "ZERO_RANGE"}, "ZERO_RANGE"),
        (reply("BB", reach=0.001), "BELOW_REACH"),
    ],
)
def test_explicit_empty_decisions_are_distinguished_and_replayable(raw, reason):
    from src.study.branches import BranchQueue

    base = {"sb": seat("SB", SB, ("R3", 0.3))}
    queue = BranchQueue(base)
    [task] = queue.pending(["bvb"])
    assert queue.resolve(task, raw) == reason
    assert not list(BranchQueue(base, rejected=queue.rejected).pending(["bvb"]))


def test_invalid_resumed_branch_and_nonblind_limp_are_rejected():
    from src.study.branches import BranchQueue

    base = {"sb": seat("SB", SB, ("RAI", 0.3))}
    queue = BranchQueue(base)
    [task] = queue.pending(["bvb"])
    new = queue.resolve(task, reply("BB"))
    assert not list(BranchQueue(base, {task.id: new}).pending(["bvb"]))
    with pytest.raises(ValueError):
        BranchQueue(base, {task.id: {**new, "line": [SB + "-C", "", ""]}})
    with pytest.raises(ValueError):
        BranchQueue({"illegal": seat("BTN", BTN, ("C", 0), ("R2", 0.3))})


@pytest.mark.integration
def test_cli_exact_cache_limit_and_atomic_restart_without_auth(tmp_path, monkeypatch):
    from scripts import study_branches

    monkeypatch.chdir(tmp_path)
    study = tmp_path / "cloudflare/study"
    study.mkdir(parents=True)
    for name in study_branches.SOURCES:
        (study / f"{name}.json").write_text("{}")
    base = {"sb": seat("SB", SB, ("R3", 0.2), ("RAI", 0.3))}
    (study / "nodes.json").write_text(json.dumps(base))
    negative, valid = tmp_path / "negative", tmp_path / "valid"
    negative.mkdir()
    valid.mkdir()
    for code in ("RAI", "R3"):
        params = {
            "gametype": "MTTGeneral",
            "depth": 30.125,
            "preflop_actions": SB + "-" + code,
        }
        filename = _cache_key("spot_solution", params) + ".json"
        (negative / filename).write_text(json.dumps({"is_null": True, "cached_at": 0}))
        (valid / filename).write_text(
            json.dumps({"is_null": False, "response": reply("BB")})
        )
    args = [
        "--topic",
        "bvb",
        "--cache-dir",
        str(negative),
        "--cache-dir",
        str(valid),
        "--limit",
        "1",
    ]
    study_branches.main(args)
    target = study / "branches.json"
    assert not target.exists()
    study_branches.main([*args, "--cache-only", "--parent", "unrelated"])
    assert not target.exists()
    study_branches.main([*args, "--cache-only", "--parent", "sb"])
    assert len(json.loads(target.read_text())) == 1
    study_branches.main([*args, "--cache-only"])
    rows = json.loads(target.read_text())
    assert {n["line"][0] for n in rows.values()} == {SB + "-R3", SB + "-RAI"}
    assert all("game" not in row and "players_info" not in row for row in rows.values())


def test_inaccessible_exact_entry_does_not_block_the_next_library(
    tmp_path, monkeypatch
):
    from collections import Counter
    from scripts import study_branches

    name = _cache_key("spot_solution", {}) + ".json"
    blocked = tmp_path / "blocked"
    blocked.mkdir()
    (blocked / name).touch()
    (tmp_path / name).write_text(
        json.dumps({"is_null": False, "response": reply("BB")})
    )
    read = Path.read_text

    def read_with_permissions(path, *args, **kwargs):
        if path.parent == blocked:
            raise PermissionError
        return read(path, *args, **kwargs)

    monkeypatch.setattr(Path, "read_text", read_with_permissions)
    skipped = Counter()
    assert cached_preflop([blocked, tmp_path], {}, skipped) == reply("BB")
    assert sum(skipped.values()) == 1


@pytest.mark.integration
def test_only_subscribed_modes_reach_the_owner_client_and_denial_keeps_the_queue(
    tmp_path, monkeypatch
):
    from scripts import study_branches
    from src.post_session.live_gtow import LiveGTOW, ProviderAccessDenied
    from src.study import access

    monkeypatch.chdir(tmp_path)
    study = tmp_path / "cloudflare/study"
    study.mkdir(parents=True)
    for name in study_branches.SOURCES:
        (study / f"{name}.json").write_text("{}")
    base = {"sb": seat("SB", SB, ("R3", 0.2), ("RAI", 0.3))}
    (study / "nodes.json").write_text(json.dumps(base))
    catalog = tmp_path / ".game_modes_cache.json"
    game = {
        "format": "MTT",
        "name": "MTTGeneral",
        "players": 8,
        "info": {"ante": 0.125},
        "game_modes": [{"depth": "30.125", "is_subscribed": False, "info": {}}],
    }
    catalog.write_text(json.dumps([game]))
    monkeypatch.setenv("GTOW_USER_ID", "42")
    bootstrapped = []
    monkeypatch.setattr(
        access,
        "bootstrap_owner_db_token",
        lambda: bootstrapped.append(True) or True,
    )
    calls = []

    def fetch(owner, endpoint, params):
        calls.append(params["preflop_actions"])
        if len(calls) == 1:
            return reply("BB")
        raise ProviderAccessDenied("private information")

    monkeypatch.setattr(access, "LiveGTOW", lambda: LiveGTOW(fetch))
    monkeypatch.setattr(access, "sleep", lambda _: None)
    args = ["--topic", "bvb", "--live"]
    with pytest.raises(RuntimeError, match="subscribed"):
        study_branches.main(args)
    assert not calls and not bootstrapped
    game["game_modes"][0]["is_subscribed"] = True
    catalog.write_text(json.dumps([game]))
    for _ in range(2):
        with pytest.raises(RuntimeError, match="403") as error:
            study_branches.main(args)
        assert "private information" not in str(error.value)
    assert calls == [SB + "-RAI", SB + "-R3", SB + "-R3"]
    assert len(json.loads((study / "branches.json").read_text())) == 1
    assert not study_branches.REJECTED.exists()


def test_unpublished_asymmetric_sb_root_waits_for_positive_btn_fold_and_keeps_seat_order():
    from src.study.branches import BranchQueue

    button = {
        **seat("BTN", BTN, ("F", 0.6), ("R2", 0.4)),
        "gametype": "MTTGeneral_8m",
        "stacks": [50, 18, 22, 24, 16, 12, 14, 4],
    }
    other = {**button, "stacks": [50, 18, 22, 24, 16, 12, 4, 14]}
    forced = {**button, "stacks": [40] * 8, "actions": [{"code": "F", "freq": 0}]}
    queue = BranchQueue({"btn": button, "second": other, "zero": forced})
    roots = [t for t in queue.pending(["bb"]) if t.actor == "SB"]
    assert {t.parent for t in roots} == {"btn", "second"}
    assert {t.line for t in roots} == {SB}
    assert {t.params["stacks"].split("-", 6)[-1] for t in roots} == {
        "14.125-4.125",
        "4.125-14.125",
    }


def test_old_zero_range_does_not_mask_a_different_solver_tree_or_stack():
    from src.study.branches import BranchQueue

    original = seat("SB", SB, ("RAI", 0.3))
    queue = BranchQueue({"sb": original})
    [task] = queue.pending(["bvb"])
    queue.resolve(task, {"warning": "ZERO_RANGE"})
    changed = {"sb": {**original, "stacks": [50] * 8}}
    [new] = BranchQueue(changed, rejected=queue.rejected).pending(["bvb"])
    assert new.params["depth"] == 50.125


def test_no_limp_policy_applies_to_the_actual_tree_not_just_the_action_list():
    from src.study.branches import BranchQueue

    with pytest.raises(ValueError):
        BranchQueue(
            {"wrong": seat("BB", BTN + "-R2-F", ("C", 0.5), ("F", 0.5), depth=20)}
        )


def test_substitute_zero_range_is_not_a_verified_absence():
    from src.study.branches import BranchQueue

    queue = BranchQueue({"sb": seat("SB", SB, ("RAI", 0.3))})
    [task] = queue.pending(["bvb"])
    with pytest.raises(ValueError):
        queue.resolve(
            task, {"warning": "ZERO_RANGE", "game": {"is_hand_spot_substitute": True}}
        )
    assert not queue.rejected


def test_deep_reraise_queue_follows_only_another_raise_until_terminal_action():
    from src.study.branches import BranchQueue

    line = "F-F-F-R2.3-F-F-F-R11.5-R24"
    node = seat(
        "BB",
        line,
        ("F", 0.4),
        ("C", 0.3),
        ("R40", 0.2),
        ("RAI", 0.1),
        ("R44", 0),
        depth=100,
    )
    q = BranchQueue({"bb": node})
    seen = []
    for task in q.pending(["deep"]):
        seen.append((task.actor, task.line[len(line) :]))
        if task.line.endswith("-R40"):
            q.resolve(
                task, reply("HJ", (("F", 0.3), ("C", 0.4), ("RAI", 0.3)), depth=100)
            )
    assert set(seen) == {("HJ", "-R40"), ("HJ", "-RAI"), ("BB", "-R40-RAI")}
