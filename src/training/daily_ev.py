"""ChipEV family evidence for review ties, independent of the training scenario."""
from src.ledger.service import resolve_owner_chat_id
from src.training.trainer_url import SHORT_MAX


async def review_losses(pool, uid) -> dict[str, tuple[float, int]]:
    """Owner-only online loss in bb per 100 decisions, with decision count."""
    if uid is None or uid != await resolve_owner_chat_id(pool):
        return {}
    rows = await pool.fetch("SELECT * FROM daily_review_losses($1,$2,$3)", uid, uid, SHORT_MAX)
    return {r["node"]: (float(r["per100"]), r["n"]) for r in rows}
