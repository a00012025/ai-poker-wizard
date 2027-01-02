"""Uploaded histories use the member pool supplied for this delivery."""

import asyncio
import json
from unittest.mock import MagicMock

from src.database import Database


def test_concurrent_uploads_keep_matching_hand_ids_on_separate_pools():
    pools = [MagicMock(), MagicMock()]
    uploads = [(42, "AhKh"), (7, "TcTd")]

    stores = [Database(pool) for pool in pools]

    async def run():
        await asyncio.gather(*(
            store.save_hands(uid, [{"hand_id": "TM5600279272", "hero_hand": cards}])
            for store, (uid, cards) in zip(stores, uploads)
        ))

    asyncio.run(run())
    for pool, (uid, cards) in zip(pools, uploads):
        conn = pool.acquire.return_value.__aenter__.return_value
        conn.executemany.assert_awaited_once()
        [(chat_id, hand_id, raw, source, update_id, index)] = conn.executemany.await_args.args[1]
        assert (chat_id, hand_id, source) == (uid, "TM5600279272", "file")
        assert json.loads(raw)["hero_hand"] == cards
        assert update_id is None and index == 0
