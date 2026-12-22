"""Strict, separate, atomic previews for offline flop report exports."""

import json
from pathlib import Path
from tempfile import NamedTemporaryFile

from src.study.matchup_replay import InvalidReport

STUDY = Path("cloudflare/study")


def _strict_object(items):
    obj = dict(items)
    if len(obj) != len(items):
        raise InvalidReport("duplicate JSON key")
    return obj


def load_report(path):
    if path.is_symlink():
        raise InvalidReport("refusing linked input")
    return json.loads(path.read_bytes(), object_pairs_hook=_strict_object)


def stage_reports(outputs):
    """Finish encoding and staging all previews before replacing any file."""
    staged = []
    try:
        for path, rows in outputs:
            encoded = json.dumps(rows, allow_nan=False, separators=(",", ":")) + "\n"
            with NamedTemporaryFile(
                "w", encoding="utf-8", dir=path.parent, delete=False
            ) as tmp:
                staged.append((Path(tmp.name), path))
                tmp.write(encoded)
        for tmp_path, path in staged:
            tmp_path.replace(path)
    finally:
        for tmp_path, _ in staged:
            tmp_path.unlink(missing_ok=True)


def check_target(path, source, bases, verify):
    if path.is_symlink() or path.resolve().is_relative_to(source.resolve()):
        raise InvalidReport("output must be separate from the private inputs")
    if not verify and path.resolve() in {
        *(base.resolve() for base in bases if base),
        (STUDY / "matchups.json").resolve(),
        (STUDY / "report-spread.json").resolve(),
        (STUDY / "flops-data.json").resolve(),
    }:
        raise InvalidReport("use a separate preview output")
