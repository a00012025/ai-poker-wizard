"""Summaries of exact heads-up branches, preserving the preflop tree."""

from collections import defaultdict
from urllib.parse import parse_qs, urlparse

from src.gtow.solution_url import build_solution_url
from src.hands.position_constants import POSITION_ORDER
from src.post_session.aggregate_report import report_view
from src.solver.tree_policy import select_mtt_analysis_gametype
from src.study.flops import family, summarize

FLOP_ORDER = POSITION_ORDER[-2:] + POSITION_ORDER[:-2]
DEPTH_TARGETS = {
    ("BTN", "BB"): "SRP",
    ("SB", "BB"): "SRP",
    ("HJ", "BTN"): "3bet",
    ("CO", "BTN"): "4bet",
}


def order(opener, defender):
    return sorted((opener, defender), key=FLOP_ORDER.index)


def compact(summary):
    return {k: summary[k] for k in ("bet", "small", "eq", "ev", "board", "exampleBet")}


def saved(data, source_line, checked):
    depth, opener = source_line["depth"], source_line["opener"]
    role = "ip" if checked else "bb"
    entry = data.get(f"{depth}-{opener}-{role}")
    if not entry or entry["tree"] != source_line["gametype"]:
        return
    if parse_qs(urlparse(entry["url"]).query)["preflop_actions"] != [
        source_line["line"]
    ]:
        return
    cuts = {"rainbow", "two", "A", "KQ", "JT", "low", "paired", "straight", "other"}
    return {
        "url": entry["url"],
        "groups": {k: compact(v) for k, v in entry["groups"].items() if k not in cuts},
    }


def collect(source, owner, line, checked, actor):
    params = {
        "gametype": line["gametype"],
        "depth": line["depth"] + 0.125,
        "stacks": "",
        "preflop_actions": line["line"],
        "flop_actions": "X" if checked else "",
        "turn_actions": "",
        "river_actions": "",
    }
    raw = source.fetch(owner, "aggregated-report", dict(params, limit=99999, offset=0))
    if not raw:
        return {"status": "no_solution"}
    if raw.get("status") != "done" or len(raw["solutions"]) != 1755:
        return {"status": "incomplete"}
    game = raw["game_point"]["game"]
    if (
        game["active_position"] != actor
        or abs(float(game["pot"]) - line["potBb"]) > 0.001
    ):
        return {"status": "mismatch"}
    data = report_view(raw, "", None, None, {}, None, None, True, 0, 1755)
    rows = data["rows"]
    if len({r["board"] for r in rows}) != 1755 or any(
        {p["position"] for p in r["players"]} != {line["opener"], line["defender"]}
        for r in rows
    ):
        return {"status": "mismatch"}
    groups = defaultdict(list)
    for row in rows:
        groups[family(row["board"])].append(row)
    groups["all"] = rows
    actions = line["line"].split("-")
    remaining = line["depth"] - max(float(a[1:]) for a in actions if a.startswith("R"))
    try:
        summaries = {
            k: compact(summarize(v, actor, line["potBb"], remaining))
            for k, v in groups.items()
        }
    except ValueError:
        return {"status": "incomplete"}
    url = build_solution_url(
        dict(params, history_spot=len(actions) + int(checked)), "BOARD"
    )
    return {"url": url, "groups": summaries}


def matchup(source, owner, line, reports):
    out = {
        k: line[k]
        for k in ("depth", "opener", "defender", "pot", "line", "potBb", "gametype")
    }
    for slot, actor in zip(("oop", "ip"), order(line["opener"], line["defender"])):
        checked = slot == "ip"
        summary = saved(reports, line, checked) or collect(
            source, owner, line, checked, actor
        )
        out[slot] = dict(actor=actor, **summary)
    return out


def current_tree(row):
    return row["gametype"] == select_mtt_analysis_gametype(
        "MTTGeneral", row["depth"], first_in_position=row["opener"]
    )


def selected_paths(depths, base, fetch):
    """Teach depth changes for a few fixed HU matchups, without querying the full tree."""
    from src.study.lines import heads_up

    for depth in depths:
        spots = {
            pair: pot
            for pair, pot in DEPTH_TARGETS.items()
            if f"c{depth}-{pair[0]}" in base
        }
        if not spots:
            continue
        for row in heads_up(depth, base, fetch, {}, spots=spots):
            if spots[row["opener"], row["defender"]] == row["pot"]:
                yield row


def pending(lines, output):
    """Same provider tree and path means the report has already been requested."""

    def key(row):
        return (row["depth"], row["gametype"], row["line"])

    done = {key(row) for row in output}
    for line in lines:
        if not current_tree(line):
            raise ValueError("Regenerate the preflop paths using the correct tree")
        if key(line) not in done:
            yield line
            done.add(key(line))
