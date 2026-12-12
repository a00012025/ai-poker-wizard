#!/usr/bin/env python3
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

import os
from src.gtow.token import get_user_access_token


if __name__ == "__main__":
    from src.gtow.owner_token import bootstrap_owner_db_token

    if not bootstrap_owner_db_token():
        raise SystemExit(1)
    access = get_user_access_token(-1, os.environ["GTOW_REFRESH_TOKEN"])
    print(f"OK: owner DB token minted access (length={len(access)})")
