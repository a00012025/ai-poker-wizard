#!/usr/bin/env python3
import argparse
import asyncio
import json

if __package__:
    from . import cli_runtime as cli
else:
    import cli_runtime as cli

if __name__ == "__main__":
    cli.configure()

from src.ledger import scorecard, scorecard_render


async def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--preview", action="store_true")
    ap.add_argument("--weekly", action="store_true")
    ap.add_argument("--min-n", type=int, default=50)
    a = ap.parse_args()
    mode = "preview" if a.preview else ("weekly" if a.weekly else None)
    if not mode:
        print("usage: scorecard.py --preview | --weekly [--min-n N]")
        raise SystemExit(1)
    outdir = cli.ROOT / "data" / "scorecards"
    outdir.mkdir(parents=True, exist_ok=True)
    async with cli.connection() as conn:
        if mode == "preview":
            data = await scorecard.preview(conn, a.min_n)
            (outdir / "preview.html").write_text(scorecard_render.render_html(data))
            (outdir / "preview_summary.md").write_text(scorecard_render.preview_summary_md(data))
            (outdir / "preview_data.json").write_text(json.dumps(data, default=str, ensure_ascii=False, indent=1))
            print(f"PREVIEW per100={data['per100']:.2f} focus={len(data['focus'])} "
                  f"leaderboard={len(data['leaderboard'])}")
        else:
            week, html, data, count = await scorecard.publish_week(conn, a.min_n)
            (outdir / f"{week}.html").write_text(html)
            print(f"WEEKLY week={week} per100={data['per100']:.2f} queue={count}")


if __name__ == "__main__":
    cli.stream_progress(scorecard.progress)
    asyncio.run(main())
