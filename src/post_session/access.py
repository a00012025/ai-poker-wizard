"""Telegram identities shared by the MCP server and Worker deployment."""
import re

USER = re.compile(r"[1-9][0-9]{0,18}")


def is_telegram_id(actor: str) -> bool:
    return USER.fullmatch(actor) is not None and int(actor) < 2**52


def allowed_telegram_ids(owner: str, additional: str = "") -> frozenset[str]:
    """Validate configured IDs. Only reviewer IDs require explicit approval."""
    if not is_telegram_id(owner):
        raise ValueError("Invalid MCP Telegram ID")
    invited = [item.strip() for item in additional.split(",")] if additional.strip() else []
    ids = frozenset([owner, *invited])
    # The edge converts signed string claims to JavaScript numbers.
    if any(not USER.fullmatch(uid) or int(uid) >= 2**53 for uid in ids):
        raise ValueError("Invalid MCP Telegram ID")
    return ids
