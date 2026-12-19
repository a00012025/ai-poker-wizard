"""Telegram identities shared by the MCP server and Worker deployment."""
import re

USER = re.compile(r"[1-9][0-9]{0,18}")


def is_telegram_id(actor: str) -> bool:
    return USER.fullmatch(actor) is not None and int(actor) < 2**52
