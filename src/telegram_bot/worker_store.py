"""Private chat writes use per-chat REST filters. Ledger tools require a scoped pool."""
import re


class ChatStore:

    def __init__(self, uid, rest, *, pool=None):
        if pool is not None and pool.uid != uid:
            raise ValueError("Wrong ledger identity")
        self.pool = pool
        self.personal_only = pool is None
        self.uid = uid
        self.rest = rest

    def _owner(self, chat_id):
        if type(chat_id) is not int or self.uid != chat_id:
            raise ValueError("Mismatched private chat")

    async def save_hand_returning_id(self, chat_id, hand_data, source_type, user_input):
        self._owner(chat_id)
        return await self.rest("POST", "/rpc/save_chat_hand", {
            "p_chat": chat_id, "p_hand": hand_data, "p_source": source_type, "p_input": user_input,
        })

    async def _insert(self, table, row):
        self._owner(row["chat_id"])
        await self.rest("POST", "/" + table, row)

    async def log_token_usage(self, **row):
        await self._insert("token_usage", row)

    async def save_deviation(self, **row):
        await self._insert("deviations", row)

    async def save_snapshot(self, **row):
        if row["image_data"] is not None:
            row["image_data"] = "\\x" + row["image_data"].hex()
        await self._insert("analysis_snapshots", row)

    async def save_tool_call(self, **row):
        row["tool_result"] = (row["tool_result"] or "")[:10000]
        await self._insert("tool_calls", row)

    async def _latest(self, chat_id, query, suffix=""):
        self._owner(chat_id)
        if not isinstance(suffix, str) or not re.fullmatch(r"[a-zA-Z0-9-]{0,64}", suffix):
            return None
        path = f"/{query}&chat_id=eq.{chat_id}&limit=1"
        if suffix:
            path += "&hand_id=like.*" + suffix
        rows = await self.rest("GET", path, None)
        if not rows:
            return None
        row = rows[0]
        hand = row.get("hand_data") or row.get("expected_json") or row["parsed_json"]
        if hand.get("no_hero_hand"):
            hand["hero_hand"] = ""
        return {"hand": hand, "hand_id": row["hand_id"]}

    async def get_last_hand(self, chat_id, suffix=""):
        return await self._latest(chat_id, "analysis_snapshots?select=hand_id,expected_json,parsed_json"
                                  "&order=created_at.desc", suffix)

    async def find_hand(self, chat_id, suffix):
        if not suffix:
            return None
        result = await self._latest(chat_id, "hand_histories?select=hand_id,hand_data"
                                    "&order=uploaded_at.desc", suffix)
        result = result or await self.get_last_hand(chat_id, suffix)
        if result:
            result["hand"].setdefault("hand_id", result["hand_id"])
            return result["hand"]
