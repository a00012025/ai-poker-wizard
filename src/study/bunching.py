"""Offline CO blocker experiments, not a description of any solver's assumptions.

Every 169-class strategy treats suits of the same class identically. We can
fix a representative holding, expand each shover's classes into physical holdings and enumerate
all C(48,5) legal boards for each. Ties count half. For conditioning on folds,
see bunching.cpp. Every sampled hand and the board are mutually disjoint.
"""

from concurrent.futures import ThreadPoolExecutor
from contextlib import contextmanager, nullcontext
from dataclasses import dataclass
from math import comb, fsum, isfinite, sqrt
from pathlib import Path
from statistics import stdev
import subprocess
from tempfile import TemporaryDirectory

from src.hands.position_constants import POSITION_ORDER
from src.solver.strategy import _CARD_INDEX, _CLASS_INDICES, _COMBO_HANDS, _COMBO_INDEX

EARLY = ["c30-" + seat for seat in POSITION_ORDER[:4]]
JAMS = ["d30-CO-BTN-2", "d30-CO-SB-2", "c30-BB-CO"]
CALL = 27.9
CHECKS = ("33", "ATo", "KJs", "A5s")
BOARDS = comb(48, 5)
GROUPS = ("pairs", "aqAk")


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


def _check(node, actor, line, pot):
    if (
        node["actor"] != actor
        or node["line"] != [line, "", ""]
        or node["mode"] != "ChipEV"
        or node["gametype"] != "MTTGeneral"
        or node["stacks"] != [30] * 8
        or node["depth"] != 30
        or node["positions"] != POSITION_ORDER
        or node["unit"] != "bb"
        or node["board"]
        or node["street"] != "preflop"
        or node["pot"] != pot
    ):
        raise ValueError(f"Unexpected 30bb seat or line at {actor} {line}")


def _strategy(node, action):
    codes = [a["code"] for a in node["actions"]]
    if node["hands"].keys() != _CLASS_INDICES.keys() or codes.count(action) != 1:
        raise ValueError(f"Need the complete 169-class {action} strategy for {node['actor']}")
    idx = codes.index(action)
    result = {}
    for name, row in node["hands"].items():
        reach, freq = row["reach"], row["freq"]
        if (
            len(freq) != len(codes)
            or not all(type(x) in (int, float) and 0 <= x <= 1 for x in freq)
            or abs(fsum(freq) - 1) > len(freq) * 5e-6 + 1e-9
            # These seats have not acted before. Rounded partial mixes may
            # sum to 1.005 (BTN 99) rather than exactly one.
            or not 0.99 <= reach / len(_CLASS_INDICES[name]) <= 1.01
        ):
            raise ValueError(f"Invalid preflop strategy for {name}")
        # Fold likelihood is conditional on the deal. Weight the starting
        # shove range by the published class mass, not by class count.
        result[name] = freq[idx]
        if action == "RAI":
            result[name] *= reach / len(_CLASS_INDICES[name])
    if not any(result.values()):
        raise ValueError(f"Unreachable action {action}")
    return result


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
        answer = nodes.get(decision, {})
        hand = answer.get("hands", {}).get(hero, {})
        if (
            answer.get("parent") != key
            or [a["code"] for a in answer["actions"]] != ["F", "C"]
            or not any(
                a["code"] == "RAI" and a["jam"] and a["freq"] > 0 for a in nodes[key]["actions"]
            )
            or not hand.get("reach", 0) > 0
            or len(hand["ev"]) != 2
            or not all(map(isfinite, hand["ev"]))
        ):
            raise ValueError(f"No exact final CO decision after {key}")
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


def ratio(numerators, weights):
    """Ratio of independent batch sums and its delta-method standard error."""
    den = fsum(weights)
    if not den > 0 or len(weights) < 2:
        raise ValueError("No conditional probability mass or too few batches")
    mean = fsum(numerators) / den
    residuals = (n - mean * w for n, w in zip(numerators, weights, strict=True))
    return mean, stdev(residuals) * sqrt(len(weights)) / den


@contextmanager
def compiled():
    """Build only the bundled, offline estimator and remove the binary on exit."""
    with TemporaryDirectory(prefix="study-bunching-") as root:
        exe = Path(root, "bunching")
        subprocess.run(
            [
                "c++",
                "-std=c++20",
                "-O3",
                "-ffp-contract=off",
                Path(__file__).with_suffix(".cpp"),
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


def _summarize(output, n, batches, use_anchors):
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
            change = anchored(composition, mass, c)[0]
            boards = anchored(runout, mass, r)[0]
        else:
            delta, se = ratio(total, mass)
            change = fsum(composition) / fsum(mass)
            boards = fsum(runout) / fsum(mass)
        steps.append(
            dict(
                folds=count,
                equity=base + delta,
                margin=1.96 * se,
                composition=change,
                runout=boards,
            )
        )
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
        groups[key] = dict(
            baseShare=share,
            share=fraction,
            shareMargin=1.96 * share_error,
            baseEquity=won / share,
            equity=equity,
            margin=1.96 * equity_error,
        )
    return dict(base=base, steps=steps, groups=groups)


def simulate(shoves, folds, *, hero="AJo", batches, per_batch, seed, direct=False, exe=None):
    """Choose the weighted proposal or a uniform, independently weighted replay."""
    if batches < 2 or per_batch < 1 or not 0 <= seed < 2**64:
        raise ValueError("Invalid simulation parameters")
    # Ac Jd is the original published orientation. Keep the legacy AJo
    # batches exactly reproducible while correcting the new small samples.
    use_anchors = hero != "AJo" and not direct
    if hero not in _CLASS_INDICES or use_anchors and (batches < 4 or batches % 2):
        raise ValueError("Need a valid hand and paired proposal batches")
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
    return _summarize(output, len(folds), batches, use_anchors)


def study(nodes, *, hero="AJo", batches=128, per_batch=80000, seed=20261222, verify=False):
    """Run one independent stream per seat, indexed BTN=0, SB=1, BB=2."""
    scenarios = profiles(nodes, hero=hero)
    with compiled() as exe:

        def one(item):
            i, p = item
            args = dict(hero=hero, batches=batches, per_batch=per_batch, exe=exe)
            result = simulate(p.shoves, p.folds, seed=seed + i, **args)
            if verify:
                check = simulate(p.shoves, p.folds, seed=seed + i + 3, direct=True, **args)
                for a, b in zip(result["steps"], check["steps"], strict=True):
                    se = sqrt(a["margin"] ** 2 + b["margin"] ** 2) / 1.96
                    if abs(a["equity"] - b["equity"]) > 6 * se + 1e-12:
                        raise ValueError(f"Direct sampling disagrees for {p.seat}")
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
    return dict(
        hand=hero,
        seed=seed,
        batches=batches,
        perBatch=per_batch,
        boards=BOARDS,
        call=CALL,
        early=EARLY,
        spots=spots,
    )
