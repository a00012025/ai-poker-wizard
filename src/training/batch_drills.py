"""Provision independent RFI and BB defense drills across solver bands."""

from dataclasses import dataclass
import logging
from src.training.drill_shortcut_ranges import apply_shortcut_hand_groups
from src.training.trainer_url import (
    CAT_POSITIONS, DEPTH_BAND_DEPTHS, build_drill_url,
)

_BAND_LABELS = {'short': '≤25bb', 'medium': '30~50bb', 'large': '≥60bb'}
# RFI curriculum bands are deliberately independent of historical ledger
# taxonomy bands. 8/9bb trees are preflop-only; no-limp starts at 8bb, so SB
# shares that minimum for consistent coverage across all position groups.
DEPTHS = {key: tuple(depths) for key, depths in DEPTH_BAND_DEPTHS.items()}
DEPTHS["short"] = (8, 9, *DEPTHS["short"])
log = logging.getLogger(__name__)


@dataclass(frozen=True)
class DrillSpec:
    batch: str
    category: str
    positions: tuple[str, ...]
    band: str
    depths: tuple[int, ...]

    @property
    def name(self) -> str:
        prefix = 'RFI｜' if self.batch == 'RFI' else 'BB Defend｜vs '
        return f'{prefix}{self.category}｜{_BAND_LABELS[self.band]}'


@dataclass(frozen=True)
class BatchItem:
    name: str
    url: str | None = None
    binding: object | None = None
    error: str | None = None


@dataclass(frozen=True)
class BatchResult:
    items: list[BatchItem]

    @property
    def created(self) -> int:
        return sum(item.error is None and bool(item.binding.created) for item in self.items)

    @property
    def reused(self) -> int:
        return sum(item.error is None and not item.binding.created for item in self.items)

    @property
    def failed(self) -> int:
        return sum(item.error is not None for item in self.items)


def build_specs(batch: str) -> list[DrillSpec]:
    if batch not in {"RFI", "BB Defend"}:
        raise ValueError(f"Unknown drill batch: {batch}")
    return [DrillSpec(batch, category, tuple(CAT_POSITIONS[category]), band, depths)
            for category in ('EP', 'MP', 'LP', 'SB')
            for band, depths in DEPTHS.items()]


def provision_drills(batch, *, solution_loader, ensure_drill, next_actions_loader=None, specs=None):
    """Keep partial successes, never expose credentials from provider errors."""
    items = []
    for spec in build_specs(batch) if specs is None else specs:
        stage = 'build_url'
        try:
            rfi = spec.batch == "RFI"
            seats = list(spec.positions)
            url = build_drill_url("RFI" if rfi else "vsOpen", "preflop", spec.depths[0],
                                  seats if rfi else ["BB"], opponent_positions=None if rfi else seats,
                                  depths=list(spec.depths))
            stage = 'load_solver'
            url = apply_shortcut_hand_groups(url, solution_loader=solution_loader,
                                             next_actions_loader=next_actions_loader)
            stage = 'save_drill'
            binding = ensure_drill(url, spec.name)
            items.append(BatchItem(spec.name, url, binding))
        except Exception as exc:
            log.warning('Batch item failed: drill=%s stage=%s error_type=%s',
                        spec.name, stage, type(exc).__name__)
            items.append(BatchItem(spec.name, error='無法取得完整 solver 範圍或儲存 drill；可重試'))
    return BatchResult(items)
