import json
from pathlib import Path


def test_fourbet_path_ends_in_a_call_not_a_shove_and_both_seats_reach_turn():
    folder = Path(__file__).parents[1] / "cloudflare/study"
    nodes = json.loads((folder / "fourbet.json").read_text())
    duels = json.loads((folder / "duels.json").read_text())
    assert all(n["board"] for n in nodes.values())
    for family, seats in [("co-btn", {"CO", "BTN"}), ("lj-sb", {"LJ", "SB"})]:
        group = {k: n for k, n in nodes.items() if k.startswith(f"f80-{family}-")}
        for board in ["Ad6s2h", "7d6c5c"]:
            for street in ["flop", "turn"]:
                assert {
                    n["actor"]
                    for n in group.values()
                    if n["street"] == street and n["board"].startswith(board)
                } == seats
        for n in group.values():
            pre = n["line"][0].split("-")
            assert pre[-1] == "C" and pre.count("C") == 1
            assert sum(code.startswith("R") for code in pre) == 3
            assert "RAI" not in pre
            parent = (group | duels)[n["parent"]]
            before = [a for part in parent["line"] if part for a in part.split("-")]
            after = [a for part in n["line"] if part for a in part.split("-")]
            assert before == after[: len(before)]
            assert any(
                a["code"] == after[len(before)] and a["freq"] > 0
                for a in parent["actions"]
            )
