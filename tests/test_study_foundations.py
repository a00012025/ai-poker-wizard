"""Offline reconstruction of the published teaching branches, not a strategy oracle."""

import json
from pathlib import Path
from urllib.parse import parse_qs, urlparse

import pytest

from src.study.foundations import expand

FOLDER = Path(__file__).parents[1] / "cloudflare/study"
TABLES = ("nodes", "blinds", "duels", "tournament", "benchmarks")
PUBLISHED = json.loads((FOLDER / "foundations.json").read_text())


@pytest.fixture(scope="module")
def parents():
    base = {}
    for name in TABLES:
        base.update(json.loads((FOLDER / f"{name}.json").read_text()))
    return base


def signature(params):
    return tuple(
        str(params.get(field, ""))
        for field in (
            "gametype",
            "depth",
            "stacks",
            "preflop_actions",
            "flop_actions",
            "turn_actions",
            "board",
        )
    )


def raw_spot(node):
    # Public extracts do not retain raw combo vectors. Only table state and the
    # actions come from the snapshots. The fake transport supplies valid shapes.
    size = 1326 if node["board"] else 169
    return {
        "warning": None,
        "game": {
            "is_hand_spot_substitute": False,
            "board": node["board"],
            "active_position": node["actor"],
            "pot": node["pot"],
            "current_street": {"type": node["street"]},
            "players": [
                {"position": pos, "stack": stack + 0.125, "bounty_in_bb": None}
                for pos, stack in zip(node["positions"], node["stacks"])
            ],
        },
        "players_info": [
            {
                "player": {"position": node["actor"]},
                "total_eq": None,
                "range": [1] * size,
            }
        ],
        "action_solutions": [
            {
                "action": {"code": a["code"], "allin": a["jam"]},
                "total_frequency": a["freq"],
                "strategy": [a["freq"]] * size,
                "evs": [0] * size,
            }
            for a in node["actions"]
        ],
    }


def no_fetch(**_):
    pytest.fail("Unexpected solver fetch")


def test_resume_replays_only_new_requests_and_preserves_each_published_route(parents):
    remaining = {}
    for key, node in PUBLISHED.items():
        query = parse_qs(urlparse(node["url"]).query)
        request = signature({k: v[0] for k, v in query.items()})
        assert request not in remaining
        remaining[request] = key

    def fetch(**params):
        key = remaining.pop(signature(params))  # repeated or wrong request fails
        return raw_spot(PUBLISHED[key])

    data = parents.copy()
    for key, _ in expand(data, fetch):
        if key == "xr-call":
            break
    assert "xr-call" in data and "xr-9c" not in data
    dict(expand(data, fetch))
    assert not remaining
    assert set(data) - parents.keys() == PUBLISHED.keys()
    for key, expected in PUBLISHED.items():
        for field in (
            "parent",
            "actor",
            "mode",
            "stage",
            "stacks",
            "depth",
            "street",
            "line",
            "board",
        ):
            assert data[key][field] == expected[field], (key, field)
    assert not list(expand(data, no_fetch))


@pytest.mark.parametrize(
    "key,changes",
    [
        ("as20-HJ", {"parent": "as20-UTG"}),
        ("as20-CO", {"actor": "BTN"}),
        ("ai20-UTG", {"gametype": "MTTGeneral_8m"}),
        ("ai30-CO-sq", {"stage": "FT"}),
        ("ai30-CO-sq-jam", {"stacks": [30] * 8}),
        ("xr-9c", {"board": "7d6c5cKd"}),
        ("xr-9c-X", {"line": ["F-F-F-F-F-R2.1-F-C", "X-X", "X"]}),
        ("xx-Kd", {"street": "flop"}),
        ("as10-limp-iso", {"hands": {}}),
        (
            "ai20-BTN",
            {"actions": [*PUBLISHED["ai20-BTN"]["actions"], {"code": "C", "freq": 0}]},
        ),
    ],
)
def test_invalid_resume_fails_at_the_mismatched_key_before_fetch(parents, key, changes):
    data = {**parents, **PUBLISHED, key: {**PUBLISHED[key], **changes}}
    with pytest.raises(ValueError, match=key):
        list(expand(data, no_fetch))


@pytest.mark.parametrize("field", ["actor", "street", "stacks", "hands", "limp"])
def test_rejects_bad_first_response_before_exposing_or_saving_it(parents, field):
    first = PUBLISHED["as20-UTG"].copy()
    if field == "actor":
        first["actor"] = "SB"
    elif field == "street":
        first["street"] = "flop"
    elif field == "stacks":
        first["stacks"] = [20] * 8
    elif field == "limp":
        first["actions"] = [*first["actions"], {"code": "C", "freq": 0, "jam": False}]
    result = raw_spot(first)
    if field == "hands":
        result["players_info"][0]["range"] = [0] * 169
    data = parents.copy()
    with pytest.raises(ValueError, match="as20-UTG"):
        next(expand(data, lambda **_: result))
    assert "as20-UTG" not in data


@pytest.mark.parametrize(
    "source,code,child",
    [
        ("as20-UTG", "F", "as20-UTG[+]1"),
        ("as30-SB-sq", "R8", "as30-CO-sq"),
        ("c30-BTN-7d6c5c-XB", "R7.1", "xr-call"),
    ],
)
def test_a_required_branch_cannot_silently_disappear(parents, source, code, child):
    data = {**parents, **PUBLISHED}
    node = data[source]
    actions = [{**a, "freq": 0} if a["code"] == code else a for a in node["actions"]]
    data[source] = {**node, "actions": actions}
    with pytest.raises(ValueError, match=child):
        list(expand(data, no_fetch))


def test_missing_external_parent_stops_before_making_a_replacement_request(parents):
    data = {**parents, **PUBLISHED}
    del data["s17657-CO"]
    with pytest.raises(ValueError, match="s17657-CO"):
        list(expand(data, no_fetch))


@pytest.fixture
def output(monkeypatch, tmp_path):
    folder = tmp_path / "cloudflare/study"
    folder.mkdir(parents=True)
    for name in TABLES:
        (folder / f"{name}.json").symlink_to(FOLDER / f"{name}.json")
    target = folder / "foundations.json"
    target.write_bytes((FOLDER / target.name).read_bytes())
    monkeypatch.chdir(tmp_path)
    return target


@pytest.mark.e2e
def test_completed_cli_resume_needs_neither_owner_account_nor_writes(
    monkeypatch, output
):
    from scripts import study_foundations

    before = output.stat().st_ino
    monkeypatch.setattr(study_foundations, "bootstrap_owner_db_token", no_fetch)
    monkeypatch.setattr(study_foundations, "get_spot_solution", no_fetch)
    study_foundations.main()
    assert output.stat().st_ino == before
    assert json.loads(output.read_text()) == PUBLISHED


def test_squeeze_parent_must_be_the_original_co_decision(parents):
    data = {**parents, **PUBLISHED, "s17657-CO": parents["t11617-CO"]}
    del data["as20-UTG"]
    with pytest.raises(ValueError, match="s17657-CO"):
        next(expand(data, no_fetch))


def test_checked_flop_cannot_be_replaced_by_an_icm_snapshot(parents):
    key = "c30-BTN-7d6c5c-X"
    data = {**parents, **PUBLISHED, key: {**parents[key], "mode": "ICM"}}
    del data["xx-Kd"]
    with pytest.raises(ValueError, match=key):
        list(expand(data, no_fetch))


def test_external_unopened_co_cannot_come_from_a_limp_tree(parents):
    source = parents["s17657-CO"]
    actions = [*source["actions"], {"code": "C", "freq": 0.1, "jam": False}]
    data = {**parents, **PUBLISHED, "s17657-CO": {**source, "actions": actions}}
    with pytest.raises(ValueError, match="s17657-CO"):
        list(expand(data, no_fetch))


@pytest.mark.e2e
def test_checkpoint_cannot_override_source_table(monkeypatch, output, parents):
    from scripts import study_foundations

    output.write_text(json.dumps({**PUBLISHED, "t11617-CO": parents["t11617-CO"]}))
    monkeypatch.setattr(study_foundations, "bootstrap_owner_db_token", no_fetch)
    monkeypatch.setattr(study_foundations, "get_spot_solution", no_fetch)
    with pytest.raises(ValueError, match="t11617-CO"):
        study_foundations.main()


@pytest.mark.e2e
def test_cli_keeps_first_checkpoint_if_the_next_solution_is_invalid(
    monkeypatch, output
):
    from scripts import study_foundations

    checkpoint = PUBLISHED.copy()
    first = checkpoint.pop("as20-UTG")
    checkpoint["ai20-UTG"] = {**checkpoint["ai20-UTG"], "parent": "as20-UTG"}
    output.write_text(json.dumps(checkpoint))
    monkeypatch.setattr(study_foundations, "bootstrap_owner_db_token", lambda: True)
    monkeypatch.setattr(
        study_foundations, "get_spot_solution", lambda **_: raw_spot(first)
    )
    with pytest.raises(ValueError, match="ai20-UTG"):
        study_foundations.main()
    saved = json.loads(output.read_text())
    assert saved.pop("as20-UTG")["actor"] == "UTG"
    assert saved == checkpoint
