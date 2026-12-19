"""Telegram identities shared by the MCP server and Worker deployment."""
import re

USER = re.compile(r"[1-9][0-9]{0,18}")


def allowed_telegram_ids(owner: str, additional: str = "") -> frozenset[str]:
    """Keep the owner separate from the optional, MCP-only invitation list."""
    invited = [item.strip() for item in additional.split(",")] if additional.strip() else []
    ids = frozenset([owner, *invited])
    # The edge converts signed string claims to JavaScript numbers.
    if any(not USER.fullmatch(uid) or int(uid) >= 2**53 for uid in ids):
        raise ValueError("Invalid MCP Telegram ID")
    return ids
