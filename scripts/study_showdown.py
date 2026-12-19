"""uv run --no-project --python 3.12 --with-requirements requirements-dev.txt --with eval7==0.1.11 python -m scripts.study_showdown"""

import json
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path

from src.study.showdown import TRIALS, hands, simulate, square


def main():
    with ProcessPoolExecutor(max_workers=6) as pool:
        data = {
            "trials": TRIALS,
            "matrix": square(list(pool.map(simulate, range(len(hands()))))),
        }
    Path("cloudflare/study/showdown.json").write_text(
        json.dumps(data, separators=(",", ":")) + "\n"
    )


if __name__ == "__main__":
    main()
