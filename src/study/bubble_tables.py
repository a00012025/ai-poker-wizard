"""Regular 1,000-entry bubble presets and same-stack Single Size ChipEV controls."""

from dataclasses import dataclass
from math import isfinite

from src.hands.position_constants import POSITION_ORDER
from src.study.expand_tables import native_tables
from src.study.final_tables import SEATS, FinalQueue, Match, _matrix
from src.study.icm import TRACKS, configurations, table_summary

TREE = "MTTGeneral_ICM8m1000PTBUBBLE152PT"
SHAPES = {"ASYMMETRIC_NEAR", "ASYMMETRIC_BIGSTACK", "ASYMMETRIC_FAR"}


def bubble_pairs(catalogue):
    """The native table average is a filter, never a substitute for its eight stacks."""
    targets, shapes = [], []
    for group in catalogue:
        if group["gametype"] != TREE:
            continue
        for row in group["solutions"]:
            stacks = tuple(row["stacks"])
            if row["shape"] not in SHAPES or sum(stacks) not in (160, 240, 320):
                continue
            if (
                len(stacks) != 8
                or len(set(stacks)) < 2
                or any(not isfinite(s) or s <= 0 for s in stacks)
            ):
                raise ValueError(f"Invalid asymmetric stacks for {row['id']}")
            targets.extend(
                (("1000", "ICM", 152, stacks), ("chip", "ChipEV", None, stacks))
            )
            shapes.append(row["shape"])
    tables = iter(native_tables(catalogue, targets))
    return [Match(next(tables), next(tables), shape) for shape in shapes]


def _check_table(match, table):
    t = match.icm
    if (
        table["id"] != f"t{t.id}"
        or table["stage"] != t.stage
        or table["field"] != 1000
        or table["remaining"] != 152
        or table["shape"] != match.shape
        or tuple(table["stacks"]) != t.stacks
        or table["track"] != TRACKS.get(t.stacks)
    ):
        raise ValueError(f"Mismatched bubble table {table['id']}")


def known_pressure(matches, rows):
    expected = {f"t{m.icm.id}": m for m in matches}
    paths = {(m.icm.stage, int(m.icm.tier), m.icm.stacks) for m in matches}
    result = {}
    for row in rows:
        key = row["id"]
        if key not in expected:
            if (row["stage"], row["field"], tuple(row["stacks"])) in paths:
                raise ValueError(f"Unexpected bubble pressure identity {key}")
            continue
        if key in result:
            raise ValueError(f"Duplicate pressure entry {key}")
        _check_table(expected[key], row)
        _matrix(row)
        result[key] = row
    return result


class BubbleQueue(FinalQueue):
    """Keep the opening tree on its own; never schedule a ChipEV or FT response."""

    prefix = "t"

    def __init__(self, matches, base, released):
        controls = FinalQueue([m.chip for m in matches], base)
        for state in controls.schedule():
            if state.status != "existing":
                raise ValueError(f"Missing exact ChipEV control {state.id}")
        tables = [m.icm for m in matches]
        ids = {f"t{t.id}-{seat}" for t in tables for seat in SEATS}
        super().__init__(tables, base, published=released.keys() & ids)

    def schedule(self, *, scope="open", **filters):
        # The shared replay/resolve traversal requests "all" available decisions.
        if scope not in ("open", "all") or filters.get("pairs") is not None:
            raise ValueError("Only first-in decisions are available at the bubble")
        return super().schedule(scope="open", **filters)

    def check_publication(self):
        for t in self.tables:
            rows = list(self.schedule(tables=[t.id]))
            touched = any(s.id in self.output or s.id in self.rejected for s in rows)
            if touched and any(s.status not in ("existing", "saved") for s in rows):
                raise ValueError(f"Need seven exact no-limp openings for {t.id}")


@dataclass(frozen=True)
class PressureJob:
    table: dict
    family: dict
    mode: dict

    @property
    def params(self):
        return {
            "gametype": self.family["name"],
            "depth": self.mode["depth"],
            "stacks": "-".join(self.mode["stacks"]),
        }

    def replay(self, record):
        if record["params"] != self.params:
            raise ValueError(f"Stale pressure request for {self.table['id']}")
        data = pressure_evidence(record["response"], tree=self.family["name"])
        table = table_summary(self.table, data, self.family, self.mode)
        _matrix(table)
        return table


def pressure_jobs(matches, modes):
    expected = {f"t{m.icm.id}": m for m in matches}
    jobs = {}
    for table, family, mode in configurations(modes, include_ids=expected):
        key = table["id"]
        if key not in expected:
            continue
        _check_table(expected[key], table)
        if (
            key in jobs
            or family["name"] != TREE
            or family["info"]["format"] != "icm"
            or float(mode["depth"]) != table["stacks"][0] + 0.125
        ):
            raise ValueError(f"Invalid native mode for {key}")
        jobs[key] = PressureJob(table, family, mode)
    if jobs.keys() != expected.keys():
        raise ValueError(f"Missing native modes: {sorted(expected.keys() - jobs)}")
    return jobs


def pressure_evidence(raw, *, tree=TREE):
    """Retain only the response fields needed to verify seats and directional values."""
    game = (raw or {}).get("game") or {}
    if (
        not raw
        or raw.get("warning")
        or game.get("is_hand_spot_substitute")
        or game.get("gametype", tree) != tree
    ):
        raise ValueError("No exact bubble pressure")
    players = raw.get("players") or []
    if players and (
        len(players) != 8
        or {p["position"] for p in players} != set(POSITION_ORDER)
        or any(not isfinite(float(p["stack"])) for p in players)
    ):
        raise ValueError("Invalid bubble pressure seats")
    rows = raw["bubble_factors"]
    if len(rows) != 8 or {r["position"] for r in rows} != set(POSITION_ORDER):
        raise ValueError("Missing or duplicate bubble pressure row")
    factors = []
    for row in rows:
        opponents = row["versus_positions"]
        positions = {p["position"] for p in opponents}
        if len(opponents) != len(positions) or positions - {row["position"]} != set(
            POSITION_ORDER
        ) - {row["position"]}:
            raise ValueError(f"Incorrect opponents for {row['position']}")
        factors.append(
            {
                "position": row["position"],
                "versus_positions": [
                    {k: p[k] for k in ("position", "bubble_factor", "risk_premium")}
                    for p in opponents
                    if p["position"] != row["position"]
                ],
            }
        )
    return {
        "players": [{"position": p["position"], "stack": p["stack"]} for p in players],
        "bubble_factors": factors,
    }
