"""Plan family representatives from real reader links. Use synthetic solver replies only."""

from copy import deepcopy
import json
from pathlib import Path

import pytest
from requests import HTTPError, Response

from scripts.study_equity import FAMILY_INPUTS, _cache_path
from scripts.study_family_points import _reader_sources
from src.hands.position_constants import POSITION_ORDER
from src.solver.strategy import combo_index_for_hand
from src.study.course import postflop_params
from src.study.family_points import family_plan, reachable_check, verify_point
from src.study.nodes import extract


@pytest.fixture(scope="module")
def base():
    folder = Path(__file__).parents[1] / "cloudflare/study"
    return _reader_sources(folder, FAMILY_INPUTS)


def test_reader_grid_reuses_both_streets_without_extending_bets(base):
    grid = family_plan(base)
    assert len(grid) == 12 * 13
    assert len({root.label for root, _ in grid}) == 12
    assert len({root.family for root, _ in grid}) == 13
    assert sum(root.published for root, _ in grid) == 35
    assert sum(after.published for _, after in grid) == 24
    assert len({p.key for pair in grid for p in pair}) == 312
    for root, after in grid:
        assert root.node["line"][1:] == ["", ""]
        assert after.node["line"] == [root.node["line"][0], "X", ""]
        assert root.node["actor"] != after.node["actor"]
        assert after.node["parent"] == root.key
        for p in (root, after):
            if p.published:
                assert p.node == base[p.key]


@pytest.mark.parametrize(
    "label,parent,oop,ip",
    [
        ("f80-co-btn", "d80-CO-BTN-4", "CO", "BTN"),
        ("f80-lj-sb", "d80-LJ-SB-4", "SB", "LJ"),
        ("hj", "d30-HJ-BTN-2", "HJ", "BTN"),
        ("hj3", "d30-HJ-BTN-3", "HJ", "BTN"),
        ("limp", "c30-BB-limp", "SB", "BB"),
        ("iso", "bc30-C-R3.5", "SB", "BB"),
        ("c20-BTN", "c20-BB-BTN", "BB", "BTN"),
    ],
)
def test_correct_tree_and_exact_preflop_parent(base, label, parent, oop, ip):
    root, after = next(
        pair
        for pair in family_plan(base)
        if pair[0].label == label and pair[0].family == "mono"
    )
    assert root.key == f"{label}-Ks7s2s" and after.key == root.key + "-X"
    assert root.node["parent"] == parent
    assert root.node["gametype"] == base[parent]["gametype"]
    assert root.node["actor"] == oop and after.node["actor"] == ip
    assert root.node["line"][0] == base[label + "-Ad6s2h"]["line"][0]


@pytest.mark.parametrize("bad", ["dead", "parent", "wrong", "tree"])
def test_reject_unavailable_or_crossed_preflop_paths_before_requesting(base, bad):
    changed = dict(base)
    if bad == "dead":
        changed["c30-BB-limp"] = deepcopy(base["c30-BB-limp"])
        changed["c30-BB-limp"]["actions"][0]["freq"] = 0
    else:
        root = deepcopy(base["hj-Ad6s2h"])
        changed["hj-Ad6s2h"] = root
        if bad == "parent":
            root["parent"] = "d30-HJ-BTN-3"
        if bad == "wrong":
            root["line"][0] += "-F"
        if bad == "tree":
            root["gametype"] = "MTTGeneralPKO"
    with pytest.raises(ValueError):
        family_plan(changed)


def raw_for(node, check=0.25):
    checked = node["line"][1] == "X"
    info = []
    for seat, hand in [("LJ", "AhQh"), ("BB", "Tc9c")]:
        p = dict(
            player={"position": seat},
            relative_postflop_position="IP" if seat == "LJ" else "OOP",
            total_eq=0.5,
            range=[0.0] * 1326,
            hand_eqs=[None] * 1326,
        )
        i = combo_index_for_hand(hand)
        p["range"][i] = check if checked and seat == "BB" else 1
        p["hand_eqs"][i] = 0.5
        info.append(p)
    game = dict(
        board=node["board"],
        pot=str(node["pot"]),
        active_position=node["actor"],
        current_street={"type": "FLOP"},
        is_hand_spot_substitute=False,
        players=[
            dict(
                position=s,
                is_active=s == node["actor"],
                is_folded=s not in ("BB", "LJ"),
                stack="30.125",
                bounty_in_bb=None,
                relative_postflop_position="IP" if s == "LJ" else "OOP",
            )
            for s in POSITION_ORDER
        ],
    )
    actions = [
        dict(
            action={"code": code, "allin": False},
            total_frequency=f,
            strategy=[f] * 1326,
            evs=[0] * 1326,
        )
        for code, f in (("X", check), ("R1.9", 1 - check))
    ]
    return dict(
        game=game,
        warning=None,
        action_solutions=actions,
        players_info=info,
        private="DO-NOT-EXPORT",
    )


@pytest.fixture
def pair(base):
    return next(
        pair
        for pair in family_plan(base)
        if pair[0].label == "c30-LJ" and pair[0].family == "mono"
    )


@pytest.mark.parametrize(
    "bad",
    [
        "warning",
        "substitute",
        "seat",
        "multi",
        "pot",
        "zero",
        "relative",
        "eq",
        "wrong_board",
        "icm",
        "missing",
        "strategy",
    ],
)
def test_reject_changed_raw_answers_before_persistence(pair, bad):
    root, _ = pair
    raw = raw_for(root.node)
    if bad == "warning":
        raw["warning"] = "ZERO_RANGE"
    if bad == "substitute":
        raw["game"]["is_hand_spot_substitute"] = True
    if bad == "seat":
        raw["game"]["active_position"] = "LJ"
    if bad == "multi":
        raw["game"]["players"][0]["is_folded"] = False
    if bad == "pot":
        raw["game"]["pot"] = 10
    if bad == "zero":
        raw["players_info"][1]["range"] = [0] * 1326
    if bad == "relative":
        raw["players_info"][1]["relative_postflop_position"] = "IP"
    if bad == "eq":
        raw["players_info"][0]["total_eq"] = 0.4
    if bad == "wrong_board":
        raw["game"]["board"] = "7d6c5c"
    if bad == "icm":
        raw["players_info"][0]["tournament_evs_converter"] = {}
    if bad == "missing":
        raw = None
    if bad == "strategy":
        raw["action_solutions"][0]["total_frequency"] = 0.99
    with pytest.raises(ValueError):
        verify_point(root, raw)


def test_check_reach_uses_the_unrounded_frequency_and_both_players(pair):
    root, after = pair
    assert not reachable_check(raw_for(root.node, 0))
    assert reachable_check(raw_for(root.node, 1e-9))
    a, b = raw_for(root.node), raw_for(after.node)
    assert verify_point(after, b, previous=a)["actor"] == "LJ"
    for seat, hand in ((0, "AhQh"), (1, "Tc9c")):
        wrong = deepcopy(b)
        wrong["players_info"][seat]["range"][combo_index_for_hand(hand)] = 0.55
        with pytest.raises(ValueError):
            verify_point(after, wrong, previous=a)
    with pytest.raises(ValueError):
        verify_point(after, b, previous=raw_for(root.node, 0))


def test_selected_bet_reaches_the_next_seat_with_the_betting_range_not_the_check(pair):
    from dataclasses import replace

    root, checked = pair
    previous = raw_for(root.node, check=0.25)
    node = dict(checked.node, pot=7.6, line=[root.node["line"][0], "R1.9", ""])
    facing = replace(checked, key="priced", node=node)
    reply = raw_for(node)
    for action, code in zip(reply["action_solutions"], ("F", "C"), strict=True):
        action["action"]["code"] = code
    i = combo_index_for_hand("Tc9c")
    reply["players_info"][1]["range"][i] = 0.75
    assert verify_point(facing, reply, previous=previous)["parent"] == root.key
    reply["players_info"][1]["range"][i] = 0.25
    with pytest.raises(ValueError):
        verify_point(facing, reply, previous=previous)


@pytest.fixture
def files(base, tmp_path):
    folder = tmp_path / "study"
    cache = tmp_path / "cache"
    stage = tmp_path / "stage"
    folder.mkdir()
    cache.mkdir()
    nodes = dict(base)
    for name in ("Ad6s2h", "7d6c5c"):
        k = "c30-LJ-" + name
        node = nodes[k]
        raw = raw_for(node)
        query = postflop_params(node)
        nodes[k] = extract(raw, query, node["parent"])
        _cache_path(cache, query).write_text(
            json.dumps({"is_null": False, "response": raw})
        )
    for name in ("nodes", "fourbet", "foundations", "duels", "blinds"):
        (folder / f"{name}.json").write_text(
            json.dumps(nodes if name == "nodes" else {})
        )
    args = [
        "--cache-dir",
        str(cache),
        "--study-dir",
        str(folder),
        "--stage-dir",
        str(stage),
        "--line",
        "c30-LJ",
        "--family",
        "mono",
    ]
    return args, cache, stage


@pytest.mark.e2e
def test_preview_limit_resume_and_offline_export(files, pair, tmp_path, capsys):
    from scripts.study_family_points import main

    args, cache, stage = files
    root, after = pair
    observed = []

    def fake(params):
        observed.append(params)
        return raw_for(after.node if params["flop_actions"] else root.node)

    def run(extra):
        main(args + extra, provider=lambda: fake, wait=lambda delay: None)

    run([])
    assert not observed and not stage.exists() and len(list(cache.iterdir())) == 2
    assert "c30-LJ" in capsys.readouterr().out
    run(["--fill", "--limit", "1"])
    assert observed == [postflop_params(root.node)]
    file = _cache_path(cache, observed[0])
    assert file.exists() and file.stat().st_mode & 0o077 == 0
    assert (stage / "progress.json").stat().st_mode & 0o077 == 0
    assert not _cache_path(cache, postflop_params(after.node)).exists()
    run(["--fill", "--limit", "1"])
    assert observed[-1] == postflop_params(after.node)
    output = tmp_path / "family-points.json"
    run(["--output", str(output)])
    assert len(observed) == 2
    saved = json.loads(output.read_text())
    assert (
        list(saved) == [root.key, after.key] and saved[after.key]["parent"] == root.key
    )
    assert "DO-NOT-EXPORT" not in output.read_text()


@pytest.mark.integration
def test_poisoned_cache_stops_all_online_actions(files, pair):
    from scripts.study_family_points import main

    args, cache, _ = files
    path = _cache_path(cache, postflop_params(pair[0].node))
    path.write_text(json.dumps({"is_null": True}))
    with pytest.raises(ValueError):
        main(
            args + ["--fill", "--limit", "1"],
            provider=lambda: pytest.fail("unexpected bootstrap"),
        )
    assert json.loads(path.read_text()) == {"is_null": True}


@pytest.mark.integration
@pytest.mark.parametrize("cooldown", [2, 17])
def test_rate_limit_is_global_including_the_same_request_retry(files, pair, cooldown):
    from scripts.study_family_points import main

    args, cache, _ = files
    tries = []
    waits = []

    def fake(params):
        tries.append(params)
        if len(tries) == 1:
            response = Response()
            response.status_code = 429
            response.headers["Retry-After"] = str(cooldown)
            raise HTTPError(response=response)
        return raw_for(pair[0].node)

    main(args + ["--fill", "--limit", "2"], provider=lambda: fake, wait=waits.append)
    assert tries == [postflop_params(pair[0].node)] * 2
    assert waits == [max(5, cooldown)]
    assert len(list(cache.iterdir())) == 3


@pytest.mark.integration
def test_zero_check_skips_ip_and_invalid_replies_never_enter_cache(files, pair):
    from scripts.study_family_points import main

    args, cache, _ = files
    bad = raw_for(pair[0].node)
    bad["warning"] = "ZERO_RANGE"
    with pytest.raises(ValueError):
        main(args + ["--fill", "--limit", "2"], provider=lambda: lambda params: bad)
    assert len(list(cache.iterdir())) == 2
    requests = []

    def zero(params):
        requests.append(params)
        return raw_for(pair[0].node, 0)

    main(args + ["--fill", "--limit", "2"], provider=lambda: zero, wait=lambda _: None)
    assert len(requests) == 1
    assert len(list(cache.iterdir())) == 3


@pytest.mark.parametrize(
    "bad",
    [
        ["--fill"],
        ["--fill", "--limit", "0"],
        ["--fill", "--limit", "1", "--interval", "4"],
    ],
)
def test_explicit_budget_and_minimum_pacing_are_mandatory(files, bad):
    from scripts.study_family_points import main

    with pytest.raises(SystemExit):
        main(files[0] + bad, provider=lambda: pytest.fail("unexpected bootstrap"))


@pytest.mark.integration
def test_throttle_deadline_persists_across_batches_and_each_step_waits(
    files, pair, monkeypatch
):
    from types import SimpleNamespace
    from scripts import study_family_points as cli

    args, cache, stage = files
    now = [1000]
    monkeypatch.setattr(cli, "time", SimpleNamespace(time=lambda: now[0]))
    waits = []

    def fake(params):
        if now[0] == 1000:
            response = Response()
            response.status_code = 429
            response.headers["Retry-After"] = "48"
            raise HTTPError(response=response)
        return raw_for(pair[1 if params["flop_actions"] else 0].node)

    cli.main(
        args + ["--fill", "--limit", "1"], provider=lambda: fake, wait=waits.append
    )
    progress = stage / "progress.json"
    assert json.loads(progress.read_text())["status"] == "throttled"
    assert waits == [] and len(list(cache.iterdir())) == 2
    now[0] += 17
    cli.main(
        args + ["--fill", "--limit", "2"], provider=lambda: fake, wait=waits.append
    )
    assert waits == [31, 5]
    state = json.loads(progress.read_text())
    assert state["attempts"] == 3 and set(state["completed"]) == {p.key for p in pair}
    assert "DO-NOT-EXPORT" not in progress.read_text()


@pytest.mark.integration
def test_display_selected_queue_and_do_not_accept_partially_verified_scopes(
    files, pair, capsys
):
    from scripts.study_family_points import main

    args, _, stage = files
    main(args + ["--details"], provider=lambda: pytest.fail("unexpected bootstrap"))
    queue = capsys.readouterr().out
    for point in pair:
        assert point.key in queue
    assert "conditional" in queue and "missing" in queue and "c30-BTN" not in queue
    assert not stage.exists()
    with pytest.raises(ValueError):
        main(
            args + ["--family", "invalid", "--fill", "--limit", "1"],
            provider=lambda: pytest.fail("unexpected bootstrap"),
        )


def test_same_game_metadata_alone_does_not_validate_a_different_starting_range(pair):
    root, _ = pair
    anchor = raw_for(dict(root.node, board="Ad6s2h"))
    new = raw_for(root.node)
    new["players_info"][1]["range"][combo_index_for_hand("Tc9c")] = 0.999
    with pytest.raises(ValueError):
        verify_point(root, new, previous=anchor)


def test_inconsistent_active_seat_rejected_even_if_game_header_matches(pair):
    root, _ = pair
    raw = raw_for(root.node)
    raw["game"]["players"][0]["is_active"] = True
    with pytest.raises(ValueError):
        verify_point(root, raw)
