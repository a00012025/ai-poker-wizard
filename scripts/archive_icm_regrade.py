#!/usr/bin/env python3
"""Regrade confidently identified final-table preflop decisions with ICM.

FT detection is deliberately narrow: the first 9-handed hand, or the final
non-increasing player-count tail of a tournament that reaches heads-up.  Raw
postflop grades remain chipEV and are labelled as such.
"""
from __future__ import annotations

import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

import argparse
import asyncio
import os

import asyncpg
from dotenv import load_dotenv

ROOT = Path(__file__).resolve().parent.parent
load_dotenv(ROOT / ".env")

from src.ledger.icm_regrade import DEFAULT_MAX_STACK_GAP_BB, run


def render_summary(counts: dict) -> str:
    headline = (
        "ICM_REGRADING "
        f"tournaments={counts.get('tournaments', 0)} "
        f"hands={counts.get('hands', 0)} "
        f"preflop_regraded={counts.get('preflop_regraded', 0)}"
    )
    return "\n".join([
        headline,
        f"• FT detector：9-handed {counts.get('ft_nine_handed', 0)} 場；"
        f"淘汰尾段 {counts.get('ft_monotone_tail', 0)} 場",
        f"• stack distribution 不夠接近：{counts.get('preflop_unmatched_stack', 0)}",
        f"• archive detail 缺失：{counts.get('preflop_missing_detail', 0)}",
        f"• detail 已抓到但 cache 唯讀：{counts.get('detail_cache_write_failed', 0)}",
        f"• ICM node 無法可靠評分：{counts.get('preflop_ungraded', 0)}",
        f"• ICM provider 暫時失敗：{counts.get('preflop_provider_error', 0)}",
        f"• stack match 合格、等待重評：{counts.get('preflop_ready', 0)}",
        f"• FT postflop 暫用 chipEV 近似：{counts.get('postflop_chipev', 0)}",
    ])


async def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("--dry-run", action="store_true")
    parser.add_argument("--scan-only", action="store_true",
                        help="detect FT/archive/stack coverage without solver calls or writes")
    parser.add_argument("--max-stack-gap-bb", type=float, default=DEFAULT_MAX_STACK_GAP_BB)
    parser.add_argument("--verbose", action="store_true")
    parser.add_argument("--fetch-missing", action="store_true",
                        help="fetch missing FT details from GTOW before regrading")
    args = parser.parse_args()
    from src.gtow.owner_token import bootstrap_owner_db_token
    if not args.scan_only and not bootstrap_owner_db_token():
        print("ICM regrade requires a synchronized owner GTOW DB session")
        return 2
    conn = await asyncpg.connect(os.environ["SUPABASE_CONN"], statement_cache_size=0)
    try:
        counts = await run(conn, **vars(args))
        print(render_summary(counts))
        return 0
    finally:
        await conn.close()


if __name__ == "__main__":
    raise SystemExit(asyncio.run(main()))
