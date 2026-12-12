#!/usr/bin/env python3
"""Run offline chat contracts, including parametrized adapter tests."""

from pathlib import Path

import pytest


if __name__ == "__main__":
    root = Path(__file__).resolve().parents[1]
    raise SystemExit(pytest.main([
        "-q", "-m", "chat_contract and not external and not gtow and not ocr",
        str(root / "tests"), str(root / "scripts/regression_tests"),
    ]))
