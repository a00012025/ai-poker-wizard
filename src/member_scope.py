"""Transaction-local identity shared by Workers and maintenance commands."""


def validate_user_id(uid):
    if type(uid) is not int or not 0 < uid < 2**53:
        raise ValueError("A positive Telegram user ID is required")


MEMBER_SQL = "SELECT set_config('role', 'apw_member', true), set_config('apw.user_id', $1, true)"


async def bind_member(conn, uid):
    """Call inside a transaction so pooled connections never retain an identity."""
    validate_user_id(uid)
    await conn.execute(MEMBER_SQL, str(uid))
