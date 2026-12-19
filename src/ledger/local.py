"""Identity for local maintenance commands. Worker requests never use environment fallback."""
import os


def member_id() -> int:
    from src.member_scope import validate_user_id

    uid = int(os.environ.get("GTOW_USER_ID", os.getenv("OWNER_CHAT_ID", "0")))
    validate_user_id(uid)
    return uid
