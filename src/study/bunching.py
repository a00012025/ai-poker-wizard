"""Independent offline fold-conditioning estimates for the CO, BTN and blind lessons.

Every 169-class strategy treats suits of the same class identically. We can
fix a representative holding, expand each shover's classes into physical holdings and enumerate
all C(48,5) legal boards for each. Ties count half. For conditioning on folds,
see bunching.cpp. Every sampled hand and the board are mutually disjoint.
"""

import subprocess
from concurrent.futures import ThreadPoolExecutor
from contextlib import contextmanager, nullcontext
from dataclasses import dataclass
from math import comb, fsum, isfinite, sqrt
from pathlib import Path
from statistics import stdev
from tempfile import TemporaryDirectory

from src.hands.position_constants import POSITION_ORDER
from src.solver.strategy import _CARD_INDEX, _CLASS_INDICES, _COMBO_HANDS, _COMBO_INDEX

EARLY = ["c30-" + seat for seat in POSITION_ORDER[:4]]
JAMS = ["d30-CO-BTN-2", "d30-CO-SB-2", "c30-BB-CO"]
CALL = 27.9
CHECKS = ("33", "ATo", "KJs", "A5s")
BOARDS = comb(48, 5)
GROUPS = ("pairs", "aqAk")
BUTTON_HANDS = ("44", "55", "66", "AJo", "AKo", "QJs", "QTs", "T9s", "A9o", "KQo")
BUTTON_FOLDS = ["f7979-" + seat for seat in POSITION_ORDER[:5]] + ["cold-7979-BTN-SB"]
BUTTON_OPEN = "f7979-BTN"
BLIND_FOLDS = ["as20-" + seat for seat in POSITION_ORDER[:6]]
BLIND_HANDS = ("65o", "54s", "98s", "K5o", "22", "33")
BUBBLE_GAME = "MTTGeneral_ICM8m1000PTBUBBLE152PT"
BUBBLE_160_GAME = "MTTGeneral_ICM8m1000PTBUBBLE160PT"
BUBBLE_180_GAME = "MTTGeneral_ICM8m1000PTBUBBLE180PT"
FINAL_GAME = "MTTGeneral_ICM8m1000PTFT"
FINAL_PKO_GAME = "MTTGeneral_ICMPKO8m1000PTFT"
EQUAL_GAME = "MTTGeneral_ICM8m200PTBUBBLEMID"
EQUAL_PKO_GAME = "MTTGeneral_ICMPKO8m200PTBUBBLEMID"
QUARTER_GAME = "MTTGeneral_ICM8m1000PTPCT25"
QUARTER_PKO_GAME = "MTTGeneral_ICMPKO8m1000PTPCT25"
BUBBLE_PKO_GAME = "MTTGeneral_ICMPKO8m1000PTBUBBLE152PT"
BUBBLE_180_PKO_GAME = "MTTGeneral_ICMPKO8m1000PTBUBBLE180PT"
PKO_GAMES = (EQUAL_PKO_GAME, QUARTER_PKO_GAME, BUBBLE_PKO_GAME, BUBBLE_180_PKO_GAME)
PRIZE_GAMES = (
    BUBBLE_GAME, BUBBLE_160_GAME, BUBBLE_180_GAME, FINAL_GAME, EQUAL_GAME, QUARTER_GAME,
    *PKO_GAMES,
)


@dataclass
class Profile:
    seat: str
    jam: str
    decision: str
    pot: float
    late: list[str]
    missing: list[str]
    shoves: dict[str, float]
    folds: list[dict[str, float]]


def _check(node, actor, line, pot, game="MTTGeneral", stacks=None):
    if stacks is None:
        stacks = [30] * 8
    prize = game in PRIZE_GAMES
    mode = "PKO" if game in PKO_GAMES else "ICM" if prize else "ChipEV"
    if (
        node["actor"] != actor
        or node["line"] != [line, "", ""]
        or node["mode"] != mode
        or node["gametype"] != game
        or (game == FINAL_GAME and node.get("stage") != "FT")
        or node["stacks"] != stacks
        or node["depth"] != stacks[POSITION_ORDER.index(actor)]
        or node["positions"] != POSITION_ORDER
        or node["unit"] != ("GTOW EV" if prize else "bb")
        or node["board"]
        or node["street"] != "preflop"
        or node["pot"] != pot
    ):
        raise ValueError(f"Unexpected seat or line at {actor} {line}")


def _strategy(node, action, *, include_reach=False):
    codes = [a["code"] for a in node["actions"]]
    if node["hands"].keys() != _CLASS_INDICES.keys() or codes.count(action) != 1:
        raise ValueError(f"Need the complete 169-class {action} strategy for {node['actor']}")
    idx = codes.index(action)
    weighted = node["gametype"] in PRIZE_GAMES or node["gametype"] in (
        "MTTGeneral_8m", FINAL_PKO_GAME
    )
    result = {}
    for name, row in node["hands"].items():
        reach, freq = row["reach"], row["freq"]
        if (
            len(freq) != len(codes)
            or not all(type(x) in (int, float) and 0 <= x <= 1 for x in freq)
            or abs(fsum(freq) - 1) > len(freq) * (5e-5 if weighted else 5e-6) + 1e-9
            # These seats have not acted before. Rounded partial mixes may
            # sum to 1.005 (BTN 99) rather than exactly one.
            or not 0.99 <= reach / len(_CLASS_INDICES[name]) <= 1.01
        ):
            raise ValueError(f"Invalid preflop strategy for {name}")
        # The single-size tables report four-decimal action masses.
        # Recover the conditional rate before weighting a shove by reach.
        if weighted and abs(fsum(freq) - reach / len(_CLASS_INDICES[name])) > 1e-9:
            raise ValueError(f"Unexpected action mass for {name}")
        result[name] = freq[idx] / fsum(freq) if weighted else freq[idx]
        if action == "RAI" or include_reach:
            result[name] *= reach / len(_CLASS_INDICES[name])
    if not any(result.values()):
        raise ValueError(f"Unreachable action {action}")
    return result


def _observed_reach(node, hand, prior):
    """Check an ordinary ChipEV reply against the prior action, once per class."""
    row = node["hands"].get(hand)
    if not row or not prior:
        raise ValueError(f"Missing earlier action for {hand}")
    n = len(_CLASS_INDICES[hand])
    # First choices use 0.005 increments. Subsequent nodes report finer
    # per-combination reach and up to five decimals per action frequency.
    reach = row["reach"]
    if not 0 < reach <= n or abs(reach - n * prior) > 0.0025 * n + 5e-6:
        raise ValueError(f"Inconsistent {node['actor']} reach for {hand}")
    mix = row["freq"]
    if (
        len(mix) != len(node["actions"])
        or not all(0 <= x <= 1 for x in mix)
        or abs(fsum(mix) - 1) > 5e-6 * len(mix) + 1e-9
    ):
        raise ValueError(f"Invalid response for {hand}")
    return reach / n


def _validate_jam(nodes, key, decision, heroes, code="RAI"):
    answer = nodes.get(decision, {})
    if (
        answer.get("parent") != key
        or [a["code"] for a in answer["actions"]] != ["F", "C"]
        or not any(a["code"] == code and a["jam"] and a["freq"] > 0 for a in nodes[key]["actions"])
    ):
        raise ValueError(f"No exact call after {key}")
    for hero in heroes:
        hand = answer["hands"].get(hero, {})
        if (
            not hand.get("reach", 0) > 0
            or len(hand["ev"]) != 2
            or not all(map(isfinite, hand["ev"]))
        ):
            raise ValueError(f"No exact final price for {hero} after {key}")


def profiles(nodes, hero="AJo"):
    """Gather only exact decisions. Unobserved cold folds are integrated out."""
    early = []
    for i, key in enumerate(EARLY):
        _check(nodes[key], POSITION_ORDER[i], "-".join(["F"] * i), 2.5)
        early.append(_strategy(nodes[key], "F"))
    opened = "F-F-F-F-R2.1"
    _check(nodes["c30-CO"], "CO", "F-F-F-F", 2.5)
    if not _strategy(nodes["c30-CO"], "R2.1").get(hero):
        raise ValueError(f"CO does not open {hero}")
    result = []
    for i, key in enumerate(JAMS):
        line = opened + "-F" * i
        seat = POSITION_ORDER[5 + i]
        _check(nodes[key], seat, line, 4.6)
        decision = f"d30-CO-{seat}-3jam"
        _validate_jam(nodes, key, decision, [hero])
        pot = 34.6 - i * 0.5
        end = line + "-RAI"
        _check(nodes[decision], "CO", end + "-F" * (2 - i), pot)
        late, missing = JAMS[:i], []
        for j, blind in enumerate(POSITION_ORDER[6 + i :]):
            path = end + "-F" * j
            hits = [
                k
                for k, n in nodes.items()
                if n["line"] == [path, "", ""]
                and n["gametype"] == "MTTGeneral"
                and n["stacks"] == [30] * 8
            ]
            if not hits:
                missing.append(blind)
                continue
            if len(hits) > 1:
                raise ValueError(f"Ambiguous cold fold after {path}")
            _check(nodes[hits[0]], blind, path, pot)
            late.extend(hits)
        result.append(
            Profile(
                seat,
                key,
                decision,
                pot + CALL,
                late,
                missing,
                _strategy(nodes[key], "RAI"),
                early + [_strategy(nodes[k], "F") for k in late],
            )
        )
    return result


def button_profile(nodes):
    """Keep the 2bb BTN open separate from the 2.1bb CO tree."""
    game = "MTTGeneral_8m"
    for i, key in enumerate(BUTTON_FOLDS[:5] + [BUTTON_OPEN]):
        _check(nodes[key], POSITION_ORDER[i], "-".join(["F"] * i), 2.5, game)
        if nodes[key]["parent"] != (BUTTON_FOLDS[i - 1] if i else None):
            raise ValueError(f"Wrong sequence of folds at {key}")
    opened = _strategy(nodes[BUTTON_OPEN], "R2")
    if not all(opened.get(hero) for hero in BUTTON_HANDS):
        raise ValueError("A studied BTN hand never opens to 2bb")
    jam = "ap-7979-BTN-BB-R2"
    decision = jam + "-RAI"
    for key, actor, suffix in [(BUTTON_FOLDS[-1], "SB", ""), (jam, "BB", "-F")]:
        _check(nodes[key], actor, "F-F-F-F-F-R2" + suffix, 4.5, game)
        if nodes[key]["parent"] != BUTTON_OPEN:
            raise ValueError(f"Wrong opener for {actor}")
    _validate_jam(nodes, jam, decision, BUTTON_HANDS)
    _check(nodes[decision], "BTN", "F-F-F-F-F-R2-F-RAI", 33.5, game)
    shoves = _strategy(nodes[jam], "RAI")
    if not shoves["88"]:
        raise ValueError("88 cannot shove")
    folds = [_strategy(nodes[k], "F") for k in BUTTON_FOLDS]
    return Profile("BB", jam, decision, 61.5, BUTTON_FOLDS[4:], [], shoves, folds)


def blind_profile(nodes):
    """BB risks its last 3bb. SB has 14bb but cannot offer more than 4bb."""
    stacks = [50, 18, 22, 24, 16, 12, 14, 4]
    jam = "br-as20-BTN-F"
    decision = jam + "-R4"
    for i, key in enumerate(BLIND_FOLDS + [jam]):
        _check(nodes[key], POSITION_ORDER[i], "-".join(["F"] * i), 2.5, "MTTGeneral_8m", stacks)
        if nodes[key]["parent"] != (BLIND_FOLDS[i - 1] if i else None):
            raise ValueError(f"Wrong sequence of folds at {key}")
    _check(nodes[decision], "BB", "-".join(["F"] * 6 + ["R4"]), 6, "MTTGeneral_8m", stacks)
    _validate_jam(nodes, jam, decision, BLIND_HANDS, "R4")
    folds = [_strategy(nodes[key], "F") for key in BLIND_FOLDS]
    return Profile("SB", jam, decision, 9, [], [], _strategy(nodes[jam], "R4"), folds)


def ratio(numerators, weights):
    """Ratio of independent batch sums and its delta-method standard error."""
    den = fsum(weights)
    if not den > 0 or len(weights) < 2:
        raise ValueError("No conditional probability mass or too few batches")
    mean = fsum(numerators) / den
    residuals = (n - mean * w for n, w in zip(numerators, weights, strict=True))
    return mean, stdev(residuals) * sqrt(len(weights)) / den


@contextmanager
def compiled(kernel="bunching"):
    """Build only the bundled, offline estimator and remove the binary on exit."""
    with TemporaryDirectory(prefix="study-bunching-") as root:
        exe = Path(root, kernel)
        subprocess.run(
            [
                "c++",
                "-std=c++20",
                "-O3",
                "-ffp-contract=off",
                Path(__file__).with_name(kernel + ".cpp"),
                "-o",
                exe,
            ],
            check=True,
        )
        yield exe


def _group(hand):
    if len(hand) == 2:
        return 0
    if hand[:2] in ("AQ", "AK"):
        return 1
    return -1


def _expand(shoves, folds):
    if not 4 <= len(folds) <= 6:
        raise ValueError("Need the first four and up to two more known folds")
    for i, data in enumerate((shoves, *folds)):
        if (
            data.keys() != _CLASS_INDICES.keys()
            or not all(isfinite(x) and x >= 0 for x in data.values())
            or (i and max(data.values()) > 1)
            or not any(data.values())
        ):
            raise ValueError("Invalid 169-hand range")
    for (a, b), hand in zip(_COMBO_INDEX, _COMBO_HANDS, strict=True):
        yield " ".join(
            map(
                str,
                (
                    _CARD_INDEX[a],
                    _CARD_INDEX[b],
                    _group(hand),
                    shoves[hand],
                    *(f[hand] for f in folds),
                ),
            )
        )


def anchored(numerators, weights, observations):
    """Unbiased conditional estimate with independent accepted observations.

    If Z is the observed conditional outcome then E[Z]=E[N]/E[W].
    For independent batches a,b, Z + (N_a - Z W_a)/W_b has this same
    expectation: the correction has mean zero independently of W_b.
    Average both directions to retain the precision of the large batches.
    """
    estimates = []
    for i, z in enumerate(observations):
        a, b = numerators[2 * i : 2 * i + 2]
        wa, wb = weights[2 * i : 2 * i + 2]
        estimates.append(
            z + 0.5 * ((a - z * wa) / (wb if wb > 0 else 1) + (b - z * wb) / (wa if wa > 0 else 1))
        )
    return fsum(estimates) / len(estimates), stdev(estimates) / sqrt(len(estimates))


def _outcomes(block, total, mass, base, split):
    # Use the joint batch sums for each outcome so the error estimates
    # include covariance between the equity and split estimators.
    ties = [r[-2] for r in block]
    results = {}
    for name, start, changes in (
        ("split", split, ties),
        ("win", base - split / 2, [e - t / 2 for e, t in zip(total, ties, strict=True)]),
        ("loss", 1 - base - split / 2, [-e - t / 2 for e, t in zip(total, ties, strict=True)]),
    ):
        diff, se = ratio(changes, mass)
        results[name] = start + diff
        results[name + "Margin"] = 1.96 * se
    return results


def _summarize(output, n, batches, use_anchors, hit_base, track_splits, callers_behind,
               mass_trials=None, *, track_composition=False):
    # W is the product of conditional mean fold probabilities. E[W] is the
    # probability of the observed folds under the original deck distribution.
    # e(V) is the exact two-hand showdown equity for a given opponent V.
    # The shift splits as E[W(e(V)-base)]/E[W] + E[W(Y-e(V))]/E[W].
    header, *rows = (list(map(float, r.split())) for r in output.splitlines())
    counts = [4] if n == 4 else [4, n]
    rows, extra = rows[: batches * len(counts)], rows[batches * len(counts) :]
    if len(rows) != batches * len(counts) or len(extra) != (
        batches // 2 * len(counts) if use_anchors else 0
    ):
        raise ValueError("Missing batch estimates")
    base = header[0]
    steps = []
    for i, count in enumerate(counts):
        block = rows[i :: len(counts)]
        mass, composition, runout, *_ = zip(*block, strict=True)
        total = [a + b for a, b in zip(composition, runout)]
        if use_anchors:
            c, r, *group_observations = zip(*extra[i :: len(counts)], strict=True)
            delta, se = anchored(total, mass, [a + b for a, b in zip(c, r)])
            change, change_se = anchored(composition, mass, c)
            boards, board_se = anchored(runout, mass, r)
        else:
            delta, se = ratio(total, mass)
            change, change_se = ratio(composition, mass)
            boards, board_se = ratio(runout, mass)
        steps.append(
            {
                "folds": count,
                "equity": base + delta,
                "margin": 1.96 * se,
                "composition": change,
                "runout": boards,
            }
        )
        if track_composition:
            # Pointwise intervals. The two shifts share batches, so their
            # errors cannot be added in quadrature to obtain the total.
            steps[-1].update(compositionMargin=1.96 * change_se, runoutMargin=1.96 * board_se)
        if track_splits:
            steps[-1].update(_outcomes(block, total, mass, base, header[-1]))
    groups = {}
    for i, key in enumerate(GROUPS):
        share, won = header[1 + i * 2 : 3 + i * 2]
        if not share:
            continue
        weights = [r[3 + i * 2] for r in block]
        earned = [r[4 + i * 2] for r in block]
        if use_anchors:
            fraction, share_error = anchored(weights, mass, group_observations[2 * i])
            equity, equity_error = anchored(earned, weights, group_observations[2 * i + 1])
        else:
            fraction, share_error = ratio(weights, mass)
            equity, equity_error = ratio(earned, weights)
        groups[key] = {
            "baseShare": share,
            "share": fraction,
            "shareMargin": 1.96 * share_error,
            "baseEquity": won / share,
            "equity": equity,
            "margin": 1.96 * equity_error,
        }
    result = {"base": base, "steps": steps, "groups": groups}
    if mass_trials:
        rate, error = ratio(mass, [mass_trials] * batches)
        result["reach"] = {"rate": rate, "margin": 1.96 * error}
    if callers_behind:
        # P(at least one overcall | earlier folds and CO shove). Both
        # estimates use the same unseen cards so retain batch covariance.
        prior = [r[-3] for r in block] if callers_behind == 1 else [r[0] for r in rows[::2]]
        rate, error = ratio([a - b for a, b in zip(prior, mass, strict=True)], prior)
        result["overcall"] = {"rate": rate, "margin": 1.96 * error}
    if track_splits:
        result["baseSplit"] = header[-1]
    if hit_base is not None:
        rate, error = ratio([row[-1] for row in block], mass)
        result["hits"] = {"base": hit_base, "rate": rate, "margin": 1.96 * error}
    return result


def simulate(
    shoves, folds, *, hero="AJo", batches, per_batch, seed, direct=False, exe=None,
    track_hits=False, track_splits=False, callers_behind=0, track_mass=False,
    track_composition=False,
):
    """Choose the weighted proposal or a uniform, independently weighted replay."""
    if batches < 2 or per_batch < 1 or not 0 <= seed < 2**64:
        raise ValueError("Invalid simulation parameters")
    if callers_behind and (len(folds) != 6 or callers_behind not in (1, 2)):
        raise ValueError("Require four or five prior folds and six possible folds")
    # Ac Jd is the original published orientation. Keep the legacy AJo
    # batches exactly reproducible while correcting the new small samples.
    # The independent anchors observe half-pots only, not the outcome split.
    use_anchors = hero != "AJo" and not direct and not track_splits
    if hero not in _CLASS_INDICES or use_anchors and (batches < 4 or batches % 2):
        raise ValueError("Need a valid hand and paired proposal batches")
    hit_base = None
    if track_hits:
        if any(weight and set(hero[:2]) & set(hand[:2]) for hand, weight in shoves.items()):
            raise ValueError("Counting unobstructed outs needs distinct ranks")
        outs = 2 if len(hero) == 2 else 6
        hit_base = 1 - comb(48 - outs, 5) / BOARDS
    holding = (hero[0] + "c", hero[1] + ("c" if hero.endswith("s") else "d"))
    header = [_CARD_INDEX[c] for c in holding] + [
        batches,
        per_batch,
        len(folds),
        seed,
        int(direct),
        int(use_anchors),
    ]
    text = " ".join(map(str, header)) + "\n" + "\n".join(_expand(shoves, folds)) + "\n"
    with compiled() if exe is None else nullcontext(exe) as binary:
        output = subprocess.check_output([binary], text=True, input=text)
    return _summarize(output, len(folds), batches, use_anchors, hit_base, track_splits,
                      callers_behind, per_batch if track_mass else None,
                      track_composition=track_composition)


def verify_sample(result, check):
    """Compare two independent estimates at six combined standard errors."""

    def compare(a, b, key, margin="margin"):
        se = sqrt(a[margin] ** 2 + b[margin] ** 2) / 1.96
        if abs(a[key] - b[key]) > 6 * se + 1e-12:
            raise ValueError(f"Direct sampling disagrees on {key}: {a[key]} vs {b[key]}")

    for a, b in zip(result["steps"], check["steps"], strict=True):
        compare(a, b, "equity")
        if "compositionMargin" in a:
            for name in ("composition", "runout"):
                compare(a, b, name, name + "Margin")
        if "split" in a:
            for name in ("split", "win", "loss"):
                compare(a, b, name, name + "Margin")
    for name, group in result.get("groups", {}).items():
        other = check["groups"][name]
        compare(group, other, "share", "shareMargin")
        compare(group, other, "equity")
    for field in ("hits", "overcall", "reach"):
        if field in result:
            compare(result[field], check[field], "rate")


def _replay(shoves, folds, seed, verify_seed, **options):
    result = simulate(shoves, folds, seed=seed, **options)
    if verify_seed is not None:
        check = simulate(shoves, folds, seed=verify_seed, direct=True, **options)
        try:
            verify_sample(result, check)
        except ValueError as error:
            raise ValueError(
                f"Failed independent check for {options['hero']} at seed {seed}"
            ) from error
    return result


def study(nodes, *, hero="AJo", batches=128, per_batch=80000, seed=20261222, verify=False):
    """Run one independent stream per seat, indexed BTN=0, SB=1, BB=2."""
    scenarios = profiles(nodes, hero=hero)
    with compiled() as exe:

        def one(item):
            i, p = item
            args = {"hero": hero, "batches": batches, "per_batch": per_batch, "exe": exe}
            result = _replay(p.shoves, p.folds, seed + i, seed + i + 3 if verify else None, **args)
            return p.seat, dict(
                jam=p.jam,
                decision=p.decision,
                pot=p.pot,
                late=p.late,
                missing=p.missing,
                **result,
            )

        with ThreadPoolExecutor(max_workers=3) as pool:
            spots = dict(pool.map(one, enumerate(scenarios)))
    return {
        "hand": hero,
        "seed": seed,
        "batches": batches,
        "perBatch": per_batch,
        "boards": BOARDS,
        "call": CALL,
        "early": EARLY,
        "spots": spots,
    }


def button_study(nodes, *, batches=128, per_batch=80000, seed=20261223, verify=False):
    """Repeat BTN vs BB with the original jam range and only the 88 combinations."""
    return _seat_study(
        button_profile(nodes), BUTTON_HANDS, BUTTON_FOLDS, 28,
        batches, per_batch, seed, verify, opener=BUTTON_OPEN,
        fixed=(("44", "88"), ("AJo", "88")),
    )


def blind_study(nodes, *, batches=128, per_batch=80000, seed=20261224, verify=False):
    return _seat_study(
        blind_profile(nodes), BLIND_HANDS, BLIND_FOLDS, 3,
        batches, per_batch, seed, verify,
    )


def _seat_study(
    spot, hands, folds, price, batches, per_batch, seed, verify, *,
    opener=None, track_splits=False, fixed=(), callers_behind=0,
    max_workers=3, track_composition=False, track_mass=False,
):
    runs = [(hero, "hands", None) for hero in hands]
    output = {
        "seed": seed,
        "batches": batches,
        "perBatch": per_batch,
        "boards": BOARDS,
        "jam": spot.jam,
        "decision": spot.decision,
        "folds": folds,
        "call": price,
        "pot": spot.pot,
        "hands": {},
    }
    if opener:
        output["open"] = opener
    if fixed:
        group = "eights" if opener else "duel"
        output[group] = {}
        runs.extend((hero, group, villain) for hero, villain in fixed)
    with compiled() as exe:

        def one(i):
            hero, _, villain = runs[i]
            opponents = spot.shoves
            if villain:
                opponents = {k: float(k == villain) for k in spot.shoves}
            return _replay(
                opponents,
                spot.folds,
                seed + i,
                seed + i + len(runs) if verify else None,
                track_hits=bool(villain),
                track_splits=track_splits and not villain,
                callers_behind=callers_behind,
                track_composition=track_composition,
                track_mass=track_mass,
                hero=hero,
                batches=batches,
                per_batch=per_batch,
                exe=exe,
            )

        with ThreadPoolExecutor(max_workers=max_workers) as pool:
            for (hero, key, villain), result in zip(runs, pool.map(one, range(len(runs))), strict=True):
                if villain:
                    del result["groups"]
                output[key][hero] = result
    return output
