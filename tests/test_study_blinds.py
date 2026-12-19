import json
from pathlib import Path

from src.study.blinds import continuations


def test_blinds_skip_checks_calls_and_noise_but_keep_the_jam():
    node = {
        "line": ["F-F-F-F-F-F-C", "", ""],
        "actions": [
            {"code": "X", "freq": 0.4},
            {"code": "R3", "freq": 0.4},
            {"code": "R10", "freq": 0.0002},
            {"code": "RAI", "freq": 0.1998},
        ],
    }
    assert list(continuations(node)) == ["R3", "RAI"]
    node["line"][0] += "-R3-R7"
    node["actions"] = [
        {"code": "F", "freq": 0.3},
        {"code": "C", "freq": 0.5},
        {"code": "RAI", "freq": 0.2},
    ]
    assert list(continuations(node)) == ["RAI"]
    node["line"][0] += "-RAI"
    node["actions"] = node["actions"][:2]
    assert not list(continuations(node))


def test_published_branches_resolve_exact_parents_and_replay_without_network():
    from src.study.blinds import build_blinds

    root = Path(__file__).parents[1] / "cloudflare/study"
    base = json.loads((root / "nodes.json").read_text())
    base.update(json.loads((root / "duels.json").read_text()))
    output = json.loads((root / "blinds.json").read_text())
    combined = base | output
    for key, node in output.items():
        if node["parent"] is None:
            assert (
                node["actor"] == "SB"
                and node["gametype"] == "MTTGeneral"
                and node["line"][0] == "F-F-F-F-F-F"
            )
            continue
        parent = combined[node["parent"]]
        before, code = node["line"][0].rsplit("-", 1)
        assert before == parent["line"][0], key
        assert code in set(continuations(parent))
        assert node["actor"] != parent["actor"]

    def unexpected_fetch(**kwargs):
        raise AssertionError(kwargs)

    assert dict(build_blinds(base, unexpected_fetch, output)) == output


def test_deep_blinds_follow_existing_fourbet_and_limp_without_duplicate_paths():
    root = Path(__file__).parents[1] / "cloudflare/study"
    nodes = json.loads((root / "blinds.json").read_text())
    assert nodes["bc80-R4-R12-R26-RAI"]["parent"] == "d80-SB-BB-4"
    assert nodes["bc80-C-R3.5"]["parent"] == "c80-BB-limp"
    assert "bc80-R4-R12" not in nodes


def test_blind_only_depths_start_on_regular_tree_with_independent_parents():
    root = Path(__file__).parents[1] / "cloudflare/study"
    nodes = json.loads((root / "blinds.json").read_text())
    assert nodes["c8-BB-SB"]["line"][0].endswith("-RAI")
    assert nodes["c25-BB-limp"]["parent"] == "c25-SB"
    assert nodes["c25-SB"]["parent"] is None
