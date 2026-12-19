"""Refresh derived Telegram payloads for archived Live reports."""
from src.live.report import telegram_menu
from src.telegram_bot.menu_backfill import backfill_menus


def _live_menu(data, row):
    if row["chat_id"] != row["user_id"]:
        raise ValueError("Not a private session")
    hands = data["hands"]
    if not hands or any(type(h["idx"]) is not int or h["idx"] != i for i, h in enumerate(hands, 1)):
        raise ValueError("Hand numbers do not match callback positions")
    return telegram_menu(data, row["id"])


async def backfill_live_menus(conn, *, apply=False) -> dict[str, int]:
    return await backfill_menus(conn, "live", _live_menu, apply=apply)
