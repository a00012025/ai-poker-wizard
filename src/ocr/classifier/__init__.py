"""Shared checkpoint paths, available without importing PyTorch."""

from pathlib import Path

DEFAULT_CKPT = Path(__file__).resolve().parents[1] / "models" / "card_cnn_v2.pt"
DEFAULT_META = DEFAULT_CKPT.with_suffix(".json")
