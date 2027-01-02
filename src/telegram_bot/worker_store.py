"""Private Telegram chat persistence on the delivery's member-scoped pool."""
import re

from src.database import Database


class ChatStore(Database):
    def __init__(self, uid, *, pool, telegram_update_id=None):
        if pool.uid != uid:
            raise ValueError("Wrong ledger identity")
        super().__init__(pool, telegram_update_id=telegram_update_id)

    async def find_hand(self, chat_id, hand_id_suffix):
        if type(chat_id) is not int or self.pool.uid != chat_id:
            raise ValueError("Mismatched private chat")
        if not isinstance(hand_id_suffix, str) or not re.fullmatch(r"[a-zA-Z0-9-]{1,64}", hand_id_suffix):
            return None
        return await super().find_hand(chat_id, hand_id_suffix)
