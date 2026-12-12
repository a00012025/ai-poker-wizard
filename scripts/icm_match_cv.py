"""Grouped leave-one-layout-out evaluation of GTOW bubble stack matching.

Offline by default. Use --fetch to populate missing local solver entries.
"""
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

import argparse
from itertools import product
import time
from unittest.mock import patch

import numpy as np

from src.gtow import api as gto_api
from src.solver import icm_modes as im
from src.gtow.cache import SENTINEL, get
from src.hands.hh_deviation_check import HANDS_169

COMBOS = np.array([6 if len(h) == 2 else 4 if h.endswith('s') else 12 for h in HANDS_169])
# Hero, raiser, effective, average, behind, folded min, H/R, H/behind, R/behind.
GRID = np.array([(h, r, e, a, 1, 1, c, b, b / 2)
                 for h, r, e, a, c, b in product(
                     (2, 5), (1, 3), (1, 4), (1, 3), (0.5, 2, 5), (0.5, 2))])


def strategy(solution):
    """Action families are comparable even if the two trees offer different sizes."""
    probs = np.zeros((169, 4))
    values = []
    fold = None
    for row in solution["action_solutions"]:
        action = row["action"]
        code = action["code"]
        if code == "F":
            fold = np.array(row["evs"])
            col = 0
        elif code == "C":
            col = 1
        elif code.startswith("R"):
            col = 3 if action.get("allin") or code == "RAI" else 2
        else:
            raise ValueError(code)
        probs[:, col] += row["strategy"]
        values.append(row["evs"])
    totals = probs.sum(axis=1, keepdims=True)
    if fold is None or not np.isfinite(values).all() or not np.allclose(totals, 1, atol=.003):
        raise ValueError("incomplete strategy")
    return probs / totals, np.max(values, axis=0) - fold


def errors(target, proxy):
    tv = np.abs(target[0] - proxy[0]).sum(axis=1) / 2
    mae = np.abs(target[1] - proxy[1])
    return np.average([tv * 100, mae], weights=COMBOS, axis=1)


def load_nodes(mode, line, fetch):
    nodes = {}
    for gm in mode["game_modes"]:
        info = gm["info"]
        if info.get("hidden") or len(gm.get("stacks") or []) != 8:
            continue
        params = dict(gametype=mode["name"], depth=gm["depth"],
                      stacks="-".join(gm["stacks"]), preflop_actions=line)
        sol = get("spot_solution", params)
        if sol is SENTINEL:
            if not fetch:
                raise RuntimeError(f"Missing cache entry {params}, use --fetch")
            time.sleep(.35)
            sol = gto_api.get_spot_solution(**params)
        if sol is None:
            continue
        hero = len(line.split("-"))
        if sol["game"]["active_position"] != {2: "LJ", 3: "HJ", 4: "CO", 5: "BTN"}[hero]:
            raise ValueError("incorrect actor")
        key = tuple(im._parse_stacks(gm["stacks"]))
        nodes[key] = gm, strategy(sol)
    return nodes


def cases(mode, line, nodes, *, verify=False):
    hero = len(line.split("-"))
    for target, (gm, truth) in nodes.items():
        avg = gm["info"]["avg_stack"]
        pool = {k: v for k, v in nodes.items() if k != target}
        candidates = list(pool)
        loss = np.array([errors(truth, v[1]) for v in pool.values()])
        for full in (False, True):
            actual = [s if full or hero-1 <= i <= hero+1 else None
                      for i, s in enumerate(target)]
            features = np.array([
                im.bubble_match_features(actual, k, hero, hero-1, avg, v[0]["info"]["avg_stack"])
                for k, v in pool.items()])
            # Omitting hero_index invokes the original cover-first matcher.
            reduced = dict(mode, game_modes=[v[0] for v in pool.values()])
            with patch.object(im, "_load_game_modes", return_value=[reduced]):
                _, selected = im.find_stacks(mode["name"], actual, line, target_average_bb=avg)
                if verify:
                    _, fitted = im.find_stacks(mode["name"], actual, line,
                                               target_average_bb=avg, hero_index=hero)
                    predicted = candidates[(features @ im.BUBBLE_WEIGHTS).argmin()]
                    if tuple(im._parse_stacks(fitted.split("-"))) != predicted:
                        raise ValueError("Production selection differs from CV")
            old = candidates.index(tuple(im._parse_stacks(selected.split("-"))))
            yield target, candidates, features @ GRID.T, loss, old, full, line


def evaluate(rows):
    # Each layout, including both masks, positions and ALL phases, stays in one fold.
    layouts = sorted({row[0] for row in rows})
    folds = {k: i % 5 for i, k in enumerate(layouts)}
    selected = []
    for held in [*range(5), None]:
        train = []
        for target, candidates, dist, loss, *_ in rows:
            if folds[target] == held:
                continue
            valid = [i for i, k in enumerate(candidates) if folds[k] != held]
            best = np.array(valid)[dist[valid].argmin(axis=0)]
            train.append(loss[best])
        mean = np.mean(train, axis=0)
        # Equal relative weight to TV and fold-loss MAE within training data.
        idx = (mean / mean.mean(axis=0)).sum(axis=1).argmin()
        print("fold", held, GRID[idx], mean[idx])
        selected.append(idx)
    old, nested, fitted = [], [], []
    for target, _, dist, loss, base, *_ in rows:
        old.append(loss[base])
        nested.append(loss[dist[:, selected[folds[target]]].argmin()])
        fitted.append(loss[dist[:, selected[-1]].argmin()])
    diff = np.array(nested) - old
    rng = np.random.default_rng(42)
    groups = [[i for i, r in enumerate(rows) if r[0] == k] for k in layouts]
    draws = rng.integers(len(groups), size=(5000, len(groups)))
    sums = np.array([diff[g].sum(axis=0) for g in groups])
    n = np.array(list(map(len, groups)))
    delta = sums[draws].sum(axis=1) / n[draws].sum(axis=1)[:, None]
    print("layouts", len(groups), "paired delta 95% CI", np.percentile(delta, [2.5, 97.5], axis=0))
    print("Cases | n | old [TV pp, fold-loss MAE bb] | grouped CV | full-data fit")
    for label in ("all", False, True, "F-F-R2", "F-F-F-R2"):
        keep = [i for i, r in enumerate(rows) if label == "all" or label in r[-2:]]
        name = {False: "three seats", True: "all seats"}.get(label, label)
        print(name, len(keep), *[np.mean(np.array(a)[keep], axis=0) for a in (old, nested, fitted)])
    print("Production weights", im.BUBBLE_WEIGHTS)


def check_positions(mode, fetch):
    idx = list(map(tuple, GRID)).index(im.BUBBLE_WEIGHTS)
    for line in ("F-R2", "F-F-F-F-R2"):
        enabled = im.uses_bubble_weights(mode["name"], len(line.split("-")), line)
        nodes = load_nodes(mode, line, fetch)
        paired = [(loss[base], loss[dist[:, idx].argmin()])
                  for _, _, dist, loss, base, *_ in cases(mode, line, nodes, verify=enabled)]
        print("position check", line, "enabled", enabled, len(paired), np.mean(paired, axis=0))


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--fetch", action="store_true")
    args = parser.parse_args()
    if args.fetch:
        from dotenv import load_dotenv
        from src.gtow.owner_token import bootstrap_owner_db_token
        load_dotenv()
        bootstrap_owner_db_token()
    elif not im._CACHE_FILE.exists():
        parser.error("Missing GTOW modes cache, use --fetch")
    rows = []
    modes = {m["name"]: m for m in im._load_game_modes()}
    for name in sorted(im.BUBBLE_MODES):
        mode = modes[name]
        for line in ("F-F-R2", "F-F-F-R2"):
            nodes = load_nodes(mode, line, args.fetch)
            print(mode["name"], line, len(nodes))
            rows.extend(cases(mode, line, nodes, verify=True))
    evaluate(rows)
    check_positions(modes["MTTGeneral_ICM8m1000PTBUBBLE152PT"], args.fetch)


if __name__ == "__main__":
    main()
