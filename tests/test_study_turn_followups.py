"""Exact public turn histories, with injected examples rather than live access."""

import json

import pytest
from requests import HTTPError, Response

from scripts.study_equity import SOURCES, _cache_path
from src.solver.strategy import combo_index_for_hand as index
from src.study.course import postflop_params
from src.study.nodes import extract
from tests.test_study_priced_replies import raw_node, sample

ROOT = "c30-LJ-Ad6s2h"
PRE = "F-F-R2.1-F-F-F-F-C"
PAID = "X-R1.9-C"
XX = "X-X"


def decision(flop, *, turn=None, check=0.4):
    """Tc9c is live on the flop and blocked on the turn. As2d survives both."""
    board = "Ad6s2h" + ("9c" if turn is not None else "")
    raw = raw_node(flop if turn is None else turn, board=board, check=check)
    game = raw["game"]
    bb, lj = raw["players_info"]
    actions = raw["action_solutions"]
    for seq in (
        lj["range"],
        lj["hand_eqs"],
        *(a["strategy"] for a in actions if game["active_position"] == "LJ"),
    ):
        i, j = index("Ah2d"), index("As2d")
        seq[i], seq[j] = seq[j], seq[i]
    if turn is None:
        return raw
    paid = 1.9 if flop == PAID else 0
    game["pot"] = 5.7 + 2 * paid
    game["current_street"].update(start_pot=game["pot"], end_pot=game["pot"])
    for seat in game["players"]:
        seat["current_stack"] = round(27.9 - paid, 2)
    bb["range"][index("Tc9c")] = 0
    bb["range"][index("AhQh")] *= check / (3 if paid else 1)
    lj["range"][index("As2d")] *= 1 - check if paid else check
    lj["range"][index("4c3c")] *= 0 if paid else check
    own = (lj if turn else bb)["range"]
    for row in actions:
        row["total_frequency"] = sum(
            f * w for f, w in zip(row["strategy"], own, strict=True)
        ) / sum(own)
    return raw


def source(*, check=0.4):
    base = {"defend": sample()[0]["defend"]}
    by_line = {}
    prior = "defend"
    for key, line in [(ROOT, ""), (ROOT + "-X", "X"), ("legacy", "X-R1.9")]:
        raw = decision(line, check=check)
        params = {
            "gametype": "MTTGeneral",
            "depth": 30.125,
            "preflop_actions": PRE,
            "board": "Ad6s2h",
            "flop_actions": line,
            "turn_actions": "",
        }
        base[key] = extract(raw, params, prior)
        prior = key
        by_line[line, ""] = raw
    return base, by_line


def scan(base, raw, **kw):
    from src.study.turn_followups import scan

    def read(node):
        try:
            return raw[tuple(node["line"][1:])]
        except KeyError:
            raise FileNotFoundError from None

    return scan(base, read, tiers=["first"], lines=["c30-LJ"], boards=["Ad6s2h"], **kw)


def test_turn_map_closes_each_public_line_and_keeps_independent_flop_histories():
    from src.study.turn_followups import routes

    planned = routes(tiers=["core"])
    assert len(planned) == 12 * 2 * 2
    for line in (
        "c20-BTN",
        "c30-BTN",
        "c50-BTN",
        "c30-LJ",
        "c30-BB3",
        "c30-SB",
        "f80-co-btn",
        "f80-lj-sb",
        "limp",
        "iso",
        "hj",
        "hj3",
    ):
        for board in ("Ad6s2h", "7d6c5c"):
            entries = [p for p in planned if (p.label, p.board) == (line, board)]
            assert len(entries) == 2
            assert any(p.flop == XX for p in entries)
            assert any(p.flop.endswith("-C") and "RAI" not in p.flop for p in entries)
    first = {(p.label, p.board, p.flop) for p in routes(tiers=["first"])}
    assert {
        ("c30-BB3", "Ad6s2h", "R4.5-C"),
        ("c30-BB3", "Ad6s2h", "X-R4.5-C"),
        ("f80-co-btn", "7d6c5c", "R11.1-C"),
        ("f80-lj-sb", "7d6c5c", "X-R4.6-C"),
        ("c30-BTN", "Ks7s2s", PAID),
        ("c30-BTN", "Ks7d2h", PAID),
    } <= first
    for board in ("Ks7s2s", "Ks7d2h"):
        assert {p.label for p in routes(tiers=["kings"], boards=[board])} == {
            "c20-BTN",
            "c30-BTN",
            "c50-BTN",
        }
    all_routes = routes()
    assert len(all_routes) == len(set(all_routes)) == 75
    with pytest.raises(ValueError):
        routes(lines=["unknown"])


def test_exact_call_uses_final_flop_action_and_reuses_legacy_turn_ids():
    base, raw = source()
    for flop in (PAID, XX):
        for action in ("", "X"):
            raw[flop, action] = decision(flop, turn=action)
    states, nodes = scan(base, raw)
    assert len(states) == len(nodes) == 4
    line = {tuple(n["line"][1:]): k for k, n in nodes.items()}
    for path, origin, pot in [(PAID, "legacy", 9.5), (XX, ROOT + "-X", 5.7)]:
        opening, after = nodes[line[path, ""]], nodes[line[path, "X"]]
        assert opening["board"] == after["board"] == "Ad6s2h9c"
        assert opening["actor"] == "BB" and after["actor"] == "LJ"
        assert opening["pot"] == after["pot"] == pot
        assert opening["parent"] == origin and after["parent"] == line[path, ""]
        assert "T9s" not in opening["hands"]
    assert nodes[line[PAID, ""]]["hands"]["AQs"]["reach"] == 0.08
    assert nodes[line[XX, ""]]["hands"]["AQs"]["reach"] == 0.24
    # Only the original OOP turn decision exists; preserve its arbitrary slug.
    base["old-9c"] = nodes[line[PAID, ""]]
    _, updated = scan(base, raw)
    assert len(updated) == 3
    assert [n["parent"] for n in updated.values() if n["line"][1] == PAID] == ["old-9c"]
    with pytest.raises(ValueError):
        scan(dict(base, duplicate=base["old-9c"]), raw)
    prior = {"old-9c": base.pop("old-9c")}
    _, replayed = scan(base, raw, published=prior)
    assert replayed == {**prior, **updated}


def test_flop_card_must_match_the_selector_even_if_all_flop_sources_agree():
    base, raw = source()
    for key, node in base.items():
        if not node["board"]:
            continue
        flop = raw[tuple(node["line"][1:])]
        flop["game"]["board"] = "Ks7d2h"
        params = postflop_params(node) | {"board": "Ks7d2h"}
        base[key] = extract(flop, params, node["parent"])
    with pytest.raises(ValueError):
        scan(base, raw)


@pytest.mark.parametrize("rank", ["9", "7"])
def test_monotone_turn_requires_one_exact_suit_mapping_over_both_ranges(rank):
    from src.study.turn_followups import _ranges, _verify_crossing

    # At 30bb after two checks, AcTs and AhTs exchange 0.111 and 0.112.
    flop = raw_node("X")
    bb, ip = flop["players_info"]
    for seat in (bb, ip):
        seat["range"] = [0] * 1326
    ip["range"][index("AcTs")] = ip["range"][index("AhTs")] = 1
    check = flop["action_solutions"][0]["strategy"]
    check[index("AcTs")], check[index("AhTs")] = 0.112000003457, 0.111000008881
    # Both 9c and 7c require the corresponding heart to be removed
    # before the swap, including when the new card pairs the board.
    club, heart = f"Tc{rank}c", f"Th{rank}h"
    for cards, w in [(club, 0.7), (heart, 0.6), ("KcKh", 0.35)]:
        bb["range"][index(cards)] = w
    prior = _ranges(flop, "Ks7s2s" + rank + "c", "X")
    swapped = {
        "BB": {heart: 0.7, "KhKc": 0.35},
        "LJ": {"AcTs": 0.111000008881, "AhTs": 0.112000003457},
    }

    def verify(observed, source=flop):
        _verify_crossing(prior, observed, origin=source, code="X", turn=rank + "c")

    verify(swapped)
    for other in ("9c" if rank == "7" else "7c", rank + "s"):
        with pytest.raises(ValueError):
            _verify_crossing(prior, swapped, origin=flop, code="X", turn=other)
    # A local exchange, altered total, extra card or non-isomorphic board
    # cannot be explained by the same change of suits.
    for bad in [
        swapped | {"BB": prior["BB"]},
        swapped | {"BB": swapped["BB"] | {heart: 0.70001}},
        swapped | {"BB": swapped["BB"] | {club: 0.6}},
    ]:
        with pytest.raises(ValueError):
            verify(bad)
    with pytest.raises(ValueError):
        verify(swapped, raw_node("X", board="Ks7d2h"))


@pytest.mark.parametrize(
    "board,turn,old,new,blocked,retained,after",
    [
        # 30bb BTN after two checks. A64 fixes hearts and diamonds. KKK
        # permits exchanging clubs and hearts while fixing the fourth king.
        ("Ah6d4h", "6c", "Qh9c", "Qh9s", "Ts6s", "Tc6c", "Ts6s"),
        ("Ah6d4h", "9c", "Qh9c", "Qh9s", "Ts9s", "Tc9c", "Ts9s"),
        ("KhKdKc", "9c", "8h8s", "8c8s", "Th9h", "Tc9c", "Th9h"),
    ],
)
def test_off_suit_relabel_preserves_both_seats_and_removes_the_right_card(
    board,
    turn,
    old,
    new,
    blocked,
    retained,
    after,
):
    from src.study.turn_followups import _ranges, _verify_crossing

    flop = raw_node("X", board=board)
    bb, ip = flop["players_info"]
    for seat in (bb, ip):
        seat["range"] = [0] * 1326
    ip["range"][index(old)] = 1
    flop["action_solutions"][0]["strategy"][index(old)] = 0.0010000000475
    bb["range"][index(blocked)] = 0.2
    bb["range"][index(retained)] = 0.7
    before = _ranges(flop, board + turn, "X")
    current = {"BB": {after: 0.7}, "LJ": {new: 0.0010000000475}}
    _verify_crossing(before, current, origin=flop, code="X", turn=turn)
    for broken in [
        current | {"BB": before["BB"]},
        current | {"LJ": {new: 0.0010001}},
        current | {"BB": current["BB"] | {retained: 0.2}},
    ]:
        with pytest.raises(ValueError):
            _verify_crossing(before, broken, origin=flop, code="X", turn=turn)
    with pytest.raises(ValueError):
        _verify_crossing(before, current, turn=turn)  # no relabeling inside one street


def test_50bb_monotone_flop_can_rotate_all_three_off_suits_but_not_one_row():
    from src.study.turn_followups import _ranges, _verify_crossing

    # 50bb Ks7s2s: Qc7h on the new board comes from the Qh7d flop slot.
    flop = raw_node("X")
    bb, ip = flop["players_info"]
    ip["range"] = [0] * 1326
    bb["range"] = [0] * 1326
    bb["range"][index("AdJh")] = 0.4
    ip["range"][index("Qc7h")] = ip["range"][index("Qh7d")] = 1
    check = flop["action_solutions"][0]["strategy"]
    check[index("Qc7h")] = 0.056260001994707994
    check[index("Qh7d")] = 0.055290003642446996
    pre = _ranges(flop, "Ks7s2s9c", "X")
    post = {
        "BB": {"AhJc": 0.4},
        "LJ": {"Qd7c": 0.0562600019947, "Qc7h": 0.0552900036424},
    }
    _verify_crossing(pre, post, origin=flop, code="X", turn="9c")
    post["BB"] = {"AdJc": 0.4}
    with pytest.raises(ValueError):
        _verify_crossing(pre, post, origin=flop, code="X", turn="9c")


def test_50bb_monotone_call_only_rounds_the_caller_after_one_shared_suit_map():
    from src.study.turn_followups import _ranges, _verify_crossing

    flop = raw_node("X-R1.9")
    bb, ip = flop["players_info"]
    bb["range"] = [0] * 1326
    ip["range"] = [0] * 1326
    bb["range"][index("QsTs")] = bb["range"][index("Tc8h")] = 1
    call = flop["action_solutions"][1]["strategy"]
    # Observed QsTs through a 50bb flop call on Ks7s2s before 9c.
    call[index("QsTs")] = 0.576000034809
    call[index("Tc8h")] = 0.8
    ip["range"][index("Qc7h")] = 0.555810013413
    ip["range"][index("Qh7d")] = 0.556780000925
    pre = _ranges(flop, "Ks7s2s9c", "C")
    observed = {
        "BB": {"QsTs": 0.576423585415, "Td8c": 0.8},
        "LJ": {"Qd7c": 0.555810013413, "Qc7h": 0.556780000925},
    }

    def verify(current):
        _verify_crossing(pre, current, origin=flop, code="C", turn="9c")

    verify(observed)
    for bad in [
        {"LJ": observed["LJ"] | {"Qd7c": 0.55582}},
        {"LJ": pre["LJ"]},
        {"BB": observed["BB"] | {"QsTs": 0.57705}},
        {"BB": observed["BB"] | {"Td8c": 0.7995}},
        {"BB": {"QsTs": 0.576423585415, "Th8c": 0.8}},
    ]:
        with pytest.raises(ValueError):
            verify(observed | bad)


def test_on_three_kings_the_previous_bettor_rounds_and_the_caller_stays_exact():
    from src.study.turn_followups import _ranges, _verify_crossing

    flop = raw_node("X-R1.9", board="KhKdKc")
    bb, btn = flop["players_info"]
    bb["range"] = [0] * 1326
    btn["range"] = [0] * 1326
    btn["player"]["position"] = "BTN"
    bb["range"][index("AcQs")] = 1
    flop["action_solutions"][1]["strategy"][index("AcQs")] = 0.7
    # Actual 30bb TdTc -> TdTh. 509/1001 rounds to .508 on the flop.
    btn["range"][index("TdTc")] = 0.508000016212
    btn["range"][index("AsJd")] = 1
    before = _ranges(flop, "KhKdKc9c", "C")
    current = {"BB": {"AhQs": 0.7}, "BTN": {"ThTd": 0.508491516113, "AsJd": 1}}

    def verify(observed):
        _verify_crossing(before, observed, origin=flop, code="C", turn="9c")

    verify(current)
    for wrong in [
        current | {"BB": {"AhQs": 0.70001}},
        current | {"BB": {"AcQs": 0.7}},
        current | {"BTN": current["BTN"] | {"ThTd": 0.5089}},
        current | {"BTN": current["BTN"] | {"Ac4h": 0.000001}},
    ]:
        with pytest.raises(ValueError):
            verify(wrong)


def test_turn_nines_relabels_both_ranges_with_two_different_rounding_steps():
    from src.study.turn_followups import _ranges, _verify_crossing

    start = raw_node("X", board="9h7h3d")
    flop = raw_node("X-R1.9", board="9h7h3d")
    bb, btn = flop["players_info"]
    for seat in (bb, btn, start["players_info"][1]):
        seat["range"] = [0] * 1326
    btn["player"]["position"] = "BTN"
    start["game"]["active_position"] = "BTN"
    start["players_info"][1]["player"]["position"] = "BTN"
    # BB Qh9c -> Qh9s and BTN KdKc -> KdKs. The turn uses 513/1001,
    # recorded as .512 on the flop. Both a key swap and a value check matter.
    for h in ("Qh9c", "AhJh"):
        bb["range"][index(h)] = 1
        flop["action_solutions"][1]["strategy"][index(h)] = 0.925
    for h in ("KdKc", "AsJs"):
        btn["range"][index(h)] = 0.512
        start["players_info"][1]["range"][index(h)] = 1
    before = _ranges(flop, "9h7h3d9c", "C")
    current = {
        "BB": {"Qh9s": 0.925075, "AhJh": 0.925},
        "BTN": {"KdKs": 0.512487471, "AcJc": 0.512},
    }

    def verify(got, previous=start):
        _verify_crossing(before, got, origin=flop, code="C", turn="9c", wager=previous)

    verify(current)
    for bad in [
        current | {"BTN": current["BTN"] | {"KdKs": 0.51245}},
        current | {"BB": {"Qh9c": 0.925075, "AhJh": 0.925}},
        current | {"BB": current["BB"] | {"Qh9s": 0.927}},
    ]:
        with pytest.raises(ValueError):
            verify(bad)
    with pytest.raises(ValueError):
        verify(current, None)
    start["players_info"][1]["range"][index("KdKc")] = 0.95
    with pytest.raises(ValueError):
        verify(current)


def test_cross_street_rounding_limits_apply_per_combo_and_to_the_whole_seat():
    from src.study.turn_followups import _verify_crossing

    # Actual 30bb A62 -> 9c examples mixed with unchanged hands and a tiny tail.
    prior = {
        "BB": {"5d4d": 0.506000041962, "4c3c": 1, "Qd8c": 3.6e-8},
        "LJ": {"AsJh": 0.367632359266, "AcJh": 1, "4c3c": 0.00499},
    }
    observed = {
        "BB": {"5d4d": 0.506493508816, "4c3c": 1},
        "LJ": {"AsJh": 0.368263483047, "AcJh": 1, "4c3c": 0.005},
    }
    _verify_crossing(prior, observed)
    for hand, value in [("4c3c", 0.00503), ("AsJh", 0.3687), ("AcJh", 0.9998)]:
        bad = observed | {"LJ": observed["LJ"] | {hand: value}}
        with pytest.raises(ValueError):
            _verify_crossing(prior, bad)


@pytest.mark.parametrize(
    "bad",
    [
        "blocked",
        "new",
        "opponent",
        "condition",
        "substitute",
        "same-rank",
        "active",
        "pot",
        "stack",
        "parent-action",
        "parent-game",
        "parent-price",
        "mixed",
        "turn-check",
        "after-weight",
        "action-totals",
        "joint-equity",
    ],
)
def test_never_accept_an_incompatible_turn_even_with_matching_public_key(bad):
    base, raw = source()
    price = raw["X-R1.9", ""]
    root = raw[PAID, ""] = decision(PAID, turn="")
    after = raw[PAID, "X"] = decision(PAID, turn="X")
    game = root["game"]
    bb, lj = root["players_info"]
    if bad == "blocked":
        bb["range"][index("Tc9c")] = 0.0000001
    if bad == "new":
        lj["range"][index("4c3c")] = 0.0000001
    if bad == "opponent":
        lj["range"][index("As2d")] = 0.6
    if bad == "condition":
        bb["range"][index("AhQh")] = 0.24
    if bad == "substitute":
        game["is_hand_spot_substitute"] = True
    if bad == "same-rank":
        game["board"] = "Ad6s2h9s"
    if bad == "active":
        game["active_position"] = "LJ"
    if bad == "pot":
        game["current_street"]["start_pot"] = 7.6
    if bad == "stack":
        game["players"][2]["current_stack"] = 27.9
    if bad == "parent-action":
        price["action_solutions"][1]["action"]["next_street"] = False
    if bad == "parent-game":
        base["legacy"]["gametype"] = "MTTGeneralICM"
    if bad == "parent-price":
        price["action_solutions"][1]["action"]["betsize"] = "1.99"
    if bad == "mixed":
        root["warning"] = "different tree"
    if bad == "turn-check":
        root["action_solutions"][0]["action"]["next_position"] = "BB"
    if bad == "after-weight":
        after["players_info"][0]["range"][index("AhQh")] = 0.08
    if bad == "action-totals":
        after["action_solutions"][0]["total_frequency"] += 0.01
        after["action_solutions"][1]["total_frequency"] -= 0.01
    if bad == "joint-equity":
        lj["hand_eqs"][index("As2d")] = 0.1
    with pytest.raises(ValueError):
        scan(base, raw)


@pytest.mark.parametrize("check,expected", [(0.025, "missing"), (0.024, "thin")])
def test_actor_at_display_threshold_remains_eligible_and_smaller_rows_are_reported(
    check,
    expected,
):
    base, raw = source(check=check)
    states, _ = scan(base, raw, branch="call")
    assert any(s.status == expected and s.actor == "BB" for s in states)
    if expected == "missing":
        raw[PAID, ""] = decision(PAID, turn="", check=check)
        # OOP's check makes *OOP* thin, not the IP player who now decides.
        states, nodes = scan(base, raw, branch="call")
        assert len(nodes) == 1 and states[1].status == "missing"
        assert "=0.005:1" in states[0].boundary
        assert states[1].actor == "LJ"
    else:
        assert not any(s.status == "missing" for s in states)


def test_thin_nonacting_range_contributes_equity_but_cannot_supply_an_ip_chart():
    base, raw = source()
    checked = raw["X", ""]
    low = decision("X", check=0.001)
    checked["action_solutions"] = low["action_solutions"]
    base[ROOT + "-X"] = extract(checked, postflop_params(base[ROOT + "-X"]), ROOT)
    turn = raw[XX, ""] = decision(XX, turn="")
    lj = turn["players_info"][1]
    lj["range"][index("As2d")] = 0.0009
    lj["range"][index("4c3c")] = 0.0001
    states, nodes = scan(base, raw, branch="xx", fetch=lambda _: pytest.fail("thin"))
    assert len(nodes) == 1 and next(iter(nodes.values()))["equity"]["LJ"] == 0.5
    assert states[1].status == "thin" and states[1].actor == "LJ"
    assert "LJ[<0.005:2" in states[1].boundary


def test_missing_price_or_orphan_after_check_are_never_silently_substituted():
    base, raw = source()
    base.pop("legacy")
    states, nodes = scan(base, raw, branch="call")
    assert not nodes and states[0].status == "needs-price"
    assert states[0].key == ROOT + "-X=R1.9"
    raw[XX, "X"] = decision(XX, turn="X")
    with pytest.raises(ValueError):
        scan(base, raw, branch="xx")


@pytest.fixture
def files(tmp_path):
    folder = tmp_path / "study"
    folder.mkdir()
    cache = tmp_path / "cache"
    cache.mkdir()
    base, raw = source()
    for name in (*SOURCES, "duels", "blinds"):
        if name == "turn-followups":
            continue
        values = base if name == "nodes" else {}
        if name == "priced-replies":
            values = {"legacy": base["legacy"]}
        elif name == "nodes":
            values = {k: n for k, n in values.items() if k != "legacy"}
        (folder / (name + ".json")).write_text(json.dumps(values))
    for n in base.values():
        if n["board"]:
            answer = raw[tuple(n["line"][1:])]
            _cache_path(cache, postflop_params(n)).write_text(
                json.dumps({"is_null": False, "response": answer})
            )
    args = [
        "--study-dir",
        str(folder),
        "--cache-dir",
        str(cache),
        "--line",
        "c30-LJ",
        "--board",
        "Ad6s2h",
        "--branch",
        "call",
    ]
    return args, cache, folder / "turn-followups.json"


@pytest.mark.e2e
def test_two_budgeted_batches_resume_after_429_and_export_only_the_delta(
    files,
    monkeypatch,
    capsys,
):
    from types import SimpleNamespace

    from scripts import study_family_points
    from scripts.study_turn_followups import main

    monkeypatch.setattr(study_family_points, "time", SimpleNamespace(time=lambda: 1000))
    args, cache, output = files
    requests, waits = [], []

    def fetch(params):
        requests.append(params)
        if len(requests) == 1:
            err = Response()
            err.status_code = 429
            err.headers["Retry-After"] = "53"
            raise HTTPError(response=err)
        return decision(params["flop_actions"], turn=params["turn_actions"])

    def run(*opts):
        main(
            args + ["--tier", "first", *opts], provider=lambda: fetch, wait=waits.append
        )

    run("--details")
    assert "missing" in capsys.readouterr().out and not requests
    assert not (cache / ".turn-followups").exists()
    for n in (1, 2):
        run("--fill", "--limit", "1")
        assert len(requests) == n and not output.exists()
    run("--output", str(output))
    initial = json.loads(output.read_text())
    assert len(initial) == 1 and next(iter(initial.values()))["actor"] == "BB"
    run("--fill", "--limit", "1")
    assert [p["turn_actions"] for p in requests] == ["", "", "X"]
    assert waits == [53, 20]
    assert all(p["flop_actions"] == PAID and p["board"] == "Ad6s2h9c" for p in requests)
    run("--output", str(output))
    final = json.loads(output.read_text())
    assert len(final) == 2 and initial.items() <= final.items()
    assert "private-source-only" not in output.read_text()
    capsys.readouterr()
    run("--output", str(output))
    assert json.loads(output.read_text()) == final
    # Replaying both snapshots does not add any new study spots.
    assert "Exported 0 additional" in capsys.readouterr().out
    run("--fill", "--limit", "2")
    assert len(requests) == 3
    _cache_path(cache, requests[-1]).unlink()
    with pytest.raises(ValueError):
        run("--fill", "--limit", "1")
    assert len(requests) == 3 and json.loads(output.read_text()) == final


@pytest.mark.integration
@pytest.mark.parametrize("conflict", ["same-id", "same-path"])
def test_owned_turn_must_not_hide_a_legacy_decision(files, conflict):
    from scripts.study_turn_followups import main

    args, cache, output = files
    base, raw = source()
    raw[PAID, ""] = decision(PAID, turn="")
    _, exported = scan(base, raw, branch="call")
    (key, turn), = exported.items()
    output.write_text(json.dumps(exported))
    _cache_path(cache, postflop_params(turn)).write_text(
        json.dumps({"is_null": False, "response": raw[PAID, ""]})
    )
    name = key if conflict == "same-id" else "another-id"
    (output.parent / "fourbet.json").write_text(json.dumps({name: turn}))
    with pytest.raises(ValueError, match="Duplicate"):
        main(args + ["--tier", "first"], provider=lambda: pytest.fail("online"))


@pytest.mark.integration
def test_wrong_turn_never_reaches_cache_or_public_data(files, capsys):
    from scripts.study_turn_followups import main

    args, cache, output = files
    bad = decision(PAID, turn="")
    bad["players_info"][1]["range"][index("As2d")] = 0.1
    with pytest.raises(ValueError):
        main(
            args + ["--tier", "first", "--fill", "--limit", "2"],
            provider=lambda: lambda _: bad,
        )
    (path,) = (cache / ".turn-followups" / "rejected").glob("*.json")
    rejected = json.loads(path.read_text())
    assert rejected["response"] == bad and rejected["reason"]
    assert not _cache_path(cache, rejected["params"]).exists()
    assert not output.exists() and path.stat().st_mode & 0o077 == 0
    assert "private-source-only" not in capsys.readouterr().out


@pytest.mark.parametrize(
    "flags",
    [
        ["--fill", "--limit", "1"],
        ["--fil", "--tier", "first", "--limit", "1"],
        ["--fill", "--tier", "first"],
        ["--fill", "--tier", "first", "--limit", "1", "--interval", "19"],
        ["--fill", "--tier", "first", "--limit", "1", "--output", "ignored"],
    ],
)
def test_only_deliberately_scoped_paced_fill_may_make_requests(files, flags):
    from scripts.study_turn_followups import main

    with pytest.raises(SystemExit):
        main(files[0] + flags, provider=lambda: pytest.fail("online"))


def test_checked_turn_omits_one_subresolution_product_but_preserves_other_reaches():
    from src.study.family_points import _verify_transition

    # 80bb CO vs BTN, 7d6c5c checked twice, 9c. CO almost always bets Kc8c.
    before, after = decision("X-X", turn=""), decision("X-X", turn="X")
    for raw in (before, after):
        raw["game"]["board"] = "7d6c5c9c"
    i = index("Kc8c")
    acting, other = before["players_info"]
    acting["range"][i] = 1.0000000475e-05
    check = next(a for a in before["action_solutions"] if a["action"]["code"] == "X")
    check["strategy"][i] = 0.00900000054389
    assert after["players_info"][0]["range"][i] == 0
    _verify_transition(after, before, "X")
    # A positive observation still needs the original precision.
    after["players_info"][0]["range"][i] = 0.00000008
    with pytest.raises(ValueError, match="Unexpected range"):
        _verify_transition(after, before, "X")
    after["players_info"][0]["range"][i] = 0
    other["range"][i] = 9e-8
    with pytest.raises(ValueError, match="Unexpected range"):
        _verify_transition(after, before, "X")
    other["range"][i] = 0
    check["strategy"][i] = 0.011
    with pytest.raises(ValueError, match="Unexpected range"):
        _verify_transition(after, before, "X")
