#!/usr/bin/env python3
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

import asyncio
from src.ledger.sessions import rebuild


if __name__ == "__main__":
    if "--rebuild" in sys.argv:
        asyncio.run(rebuild())
