"""Exercise personal chat storage using the same Hyperdrive binding as the bot."""
import asyncpg
import pytest

from src.telegram_bot.worker_store import ChatStore
from src.worker_pool import Pool
from tests.regression.test_member_webhook import SQL, migrate


@pytest.mark.integration
def test_chat_store_uses_member_pool_without_rest(fresh_postgres):
    async def scenario(conn):
        await migrate(conn)
        owner = Pool(SQL(conn), "fixture", 42)
        with pytest.raises(ValueError):
            ChatStore(7, pool=owner)
        store = ChatStore(42, pool=owner)
        other = ChatStore(7, pool=Pool(SQL(conn), "fixture", 7))
        hand = {"hero_hand": "AsQs"}
        hand_id = await store.save_hand_returning_id(42, hand, "text", "AQs")
        assert hand_id.startswith("H") and hand_id[1:].isdigit()
        with pytest.raises(asyncpg.InsufficientPrivilegeError):
            await other.save_hand_returning_id(42, hand, "text", "AQs")
        assert (await store.find_hand(42, hand_id))["hero_hand"] == "AsQs"
        assert not await other.find_hand(7, hand_id)
        await store.save_snapshot(hand_id, 42, "text", "AQs", None, hand, "check")
        assert (await store.get_last_hand(42))["hand"] == hand
        assert not await other.get_last_hand(7)
        with pytest.raises(ValueError):
            await store.find_hand(7, hand_id)
        assert not await store.find_hand(42, "%")
    fresh_postgres(scenario)
