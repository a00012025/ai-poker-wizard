"""Exercise personal chat storage using the same Hyperdrive binding as the bot."""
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
        with pytest.raises(RuntimeError, match="42501"):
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


@pytest.mark.integration
def test_redelivery_reuses_hand_number_across_telegram_routes(fresh_postgres):
    from src.worker_telegram import ScopedDatabase

    async def scenario(conn):
        await migrate(conn)
        owner = Pool(SQL(conn), "fixture", 42)
        hand = {"hero_position": "HJ", "hero_hand": "Ah5h", "effective_bb": 16}
        initial = ChatStore(42, pool=owner, telegram_update_id=123)
        retry = ScopedDatabase(owner, telegram_update_id=123)
        await initial.log_message(42, "photo")
        await retry.log_message(42, "photo")
        assert await owner.fetchval("SELECT count(*) FROM message_logs") == 1
        await initial.save_telegram_receipt(42, "status", 71)
        first = await initial.save_hand_returning_id(42, hand, "image")
        assert await retry.telegram_receipts(42) == {"status": 71}
        assert retry.replayed_hand == hand
        assert await retry.save_hand_returning_id(42, dict(hand, effective_bb=15), "image") == first
        assert (await initial.find_hand(42, first))["effective_bb"] == 16
        assert await owner.fetchval("SELECT count(*) FROM hand_histories") == 1

        other = ChatStore(7, pool=Pool(SQL(conn), "fixture", 7), telegram_update_id=123)
        assert not await other.telegram_receipts(7)
        assert other.replayed_hand is None
        assert await other.save_hand_returning_id(7, hand, "image") != first
        retry = ScopedDatabase(owner, telegram_update_id=124)
        assert await retry.save_hand_returning_id(42, hand, "image") != first
        unkeyed = ScopedDatabase(owner)
        assert (await unkeyed.save_hand_returning_id(42, hand)
                != await unkeyed.save_hand_returning_id(42, hand))

    fresh_postgres(scenario)


@pytest.mark.integration
def test_retried_history_keeps_each_input_position_once(fresh_postgres):
    from src.worker_telegram import ScopedDatabase

    async def scenario(conn):
        await migrate(conn)
        owner = Pool(SQL(conn), "fixture", 42)
        ids = ["TM5600279272", "TM5600279273", "TM5600279272"]
        for update in (123, 123, 124):
            store = ScopedDatabase(owner, telegram_update_id=update)
            await store.log_message(42, "document")
            await store.save_hands(42, [{"hand_id": hand_id} for hand_id in ids])
        rows = await owner.fetch("SELECT hand_id FROM hand_histories ORDER BY id")
        assert [row["hand_id"] for row in rows] == ids * 2
        assert await owner.fetchval("SELECT count(*) FROM message_logs") == 2

    fresh_postgres(scenario)
