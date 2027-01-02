"""Display units for GTOW spot solutions. Never feed estimates into grading."""

from dataclasses import dataclass
from math import isfinite

from src.solver.strategy import _player_info


def _number(value):
    try:
        number = float(value)
    except (TypeError, ValueError):
        return None
    return number if isfinite(number) else None


@dataclass(frozen=True)
class EvUnits:
    unit: str
    pot: float | None
    source: str | None = None
    table_bb: float | None = None
    slope: float | None = None
    intercept: float | None = None

    @property
    def metadata(self):
        result = {"ev_unit": self.unit}
        if self.source:
            result.update(cste_source=self.source, pot_bb=self.pot)
        return result

    def fields(self, value, key="ev", *, gap=False):
        if not self.source or (raw := _number(value)) is None:
            return {}
        if self.unit == "cste":
            cste = raw
            offset = 0 if gap else self.intercept
            teq = (100 * (raw * self.slope + offset)
                   if self.slope is not None and offset is not None else None)
        else:
            teq = raw
            cste = raw * self.table_bb / 100 if self.table_bb else None
        pct = 100 * cste / self.pot if cste is not None and self.pot and self.pot > 0 else None
        return {key + "_table_equity_pct": teq, key + "_cste": cste, key + "_pot_pct": pct}

    def display(self, value):
        if not self.source:
            return f"{value:.2f}bb"
        fields = self.fields(value)
        teq, cste, pot = (f"{v:.5g}" if v is not None else "N/A" for v in fields.values())
        approx = "約" if self.source.startswith("estimated") else ""
        return f"Table Equity {teq}% · CSTE {approx}{cste} · Pot {approx}{pot}%"


def ev_units(solution, position=None):
    game = solution.get("game") or {}
    pot = game.get("pot")
    tree = solution.get("gametype") or ""
    player = _player_info(solution, position or game.get("active_position"))
    return solution_units(tree, pot, player.get("tournament_evs_converter"),
                          game.get("players"), solution.get("stacks"))


def solution_units(tree, pot, converter=None, players=None, stacks=None):
    pot = _number(pot)
    if converter:
        # GTOW's CSTE display uses raw EV. Its TEQ converter returns a fraction.
        teq = converter.get("table_equity") or {}
        return EvUnits("cste", pot, "provider", slope=_number(teq.get("slope")),
                       intercept=_number(teq.get("intercept")))
    if not tree.startswith("MTTGeneral_ICM"):
        return EvUnits("bb" if tree else "solver_native", pot)

    # Legacy preflop libraries quote changes in table equity percentage points.
    # At an FT all remaining chips/prizes are at this table. Else approximate
    # the table's share of prize equity by its share of chips (not exact ICM).
    stack_values = [_number(p.get("stack")) for p in players or []]
    if len(stack_values) < 2 or any(s is None or s <= 0 for s in stack_values):
        stack_values = [_number(s) for s in (stacks.split("-") if isinstance(stacks, str) else stacks or [])]
    if len(stack_values) < 2 or any(s is None or s <= 0 for s in stack_values):
        return EvUnits("table_equity_pct", pot, "missing_stacks")
    source = "final_table" if tree.endswith("FT") else "estimated_table_chip_share"
    return EvUnits("table_equity_pct", pot, source, sum(stack_values))
