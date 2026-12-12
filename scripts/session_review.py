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

from src.ledger.session_review import compute, render_tg, resolve_session


async def main():
    ap = argparse.ArgumentParser(description="Session 復盤 (dry-run digest)")
    g = ap.add_mutually_exclusive_group()
    g.add_argument("--latest", action="store_true", help="most recent online session")
    g.add_argument("--session-id", type=int, help="specific ledger_sessions.id")
    ap.add_argument("--json", action="store_true", help="structured output")
    a = ap.parse_args()
    async with cli.connection() as conn:
        session = await resolve_session(conn, a.session_id)
        if not session:
            print("no session found (run ledger_sessions.py --rebuild first)")
            return
        data = await compute(conn, session)

    if a.json:
        def _ser(o):
            return o.isoformat() if hasattr(o, "isoformat") else str(o)
        print(json.dumps(data, ensure_ascii=False, indent=2, default=_ser))
        return

    out = render_tg(data)
    print("=" * 60)
    print(f"session_id={data['session_id']}  hands={data['n_hands']}  "
          f"decisions={data['n_decisions']}  lossy={data['n_lossy']}")
    print("=" * 60)
    print("── TELEGRAM MESSAGE (HTML) ──")
    print(out["html"])
    print("\n── INLINE BUTTONS ──")
    for r, brow in enumerate(out["buttons"]):
        cells = []
        for b in brow:
            if "url" in b:
                cells.append(f"[{b['text']}] → {b['url'][:70]}…")
            else:
                cells.append(f"[{b['text']}] ⟳ {b['callback_data']}")
        print(f"  row {r}: " + "   ".join(cells))


if __name__ == "__main__":
    asyncio.run(main())
