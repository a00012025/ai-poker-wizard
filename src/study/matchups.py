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


def flop_key(line, checked):
    return f"{line['depth']:g}-{line['opener']}-{'ip' if checked else 'bb'}"


def saved(data, source_line, checked):
    entry = data.get(flop_key(source_line, checked))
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
    # A zero-reach check can still have a full action menu but no player values.
    if any(
        player[field] is None
        for row in raw["solutions"]
        for player in row["player_solutions"]
        for field in ("ev", "eq", "eqr")
    ):
        return {"status": "incomplete"}
    data = report_view(raw, "", None, None, {}, None, None, True, 0, 1755)
    rows = data["rows"]
    if len({r["board"] for r in rows}) != 1755 or any(
        {p["position"] for p in r["players"]} != {line["opener"], line["defender"]}
        for r in rows
    ):
        return {"status": "mismatch"}
    try:
        groups = summarize_report(line, actor, rows)
    except ValueError:
        return {"status": "incomplete"}
    return {
        "url": report_url(params, checked),
        "groups": {k: compact(v) for k, v in groups.items()},
    }


def report_url(params, checked):
    history = len(params["preflop_actions"].split("-")) + int(checked)
    return build_solution_url(dict(params, history_spot=history), "BOARD")


def summarize_report(line, actor, rows, *, exclude_examples=()):
    groups = defaultdict(list)
    for row in rows:
        groups[family(row["board"])].append(row)
    groups["all"] = rows
    actions = line["line"].split("-")
    remaining = line["depth"] - max(float(a[1:]) for a in actions if a.startswith("R"))
    return {
        k: summarize(
            v, actor, line["potBb"], remaining, exclude_examples=exclude_examples
        )
        for k, v in groups.items()
    }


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
