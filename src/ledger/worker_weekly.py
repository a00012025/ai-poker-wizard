"""Publish the scheduled training plan in memory, scoped to the requesting user."""
from datetime import datetime, timezone

from src import scheduled_jobs
from src.gtow import api
from src.ledger import archive, scorecard
from src.ledger.scorecard_render import weekly_tg_payload
from src.training.drill_service import GTOWDrillClient


async def run(pool, env, services, scheduled_at_ms, *, uid, resumed=False):
    if not api.has_scoped_transport() or api.current_identity()[2] != uid:
        raise PermissionError("Weekly report requires the requester's provider")

    async def publish(context):
        stamp = datetime.fromtimestamp(scheduled_at_ms / 1000, timezone.utc)
        client = GTOWDrillClient(uid, "")
        with archive.bind(pool):
            async with pool.acquire() as conn:
                week, html, data, _ = await scorecard.publish_week(
                    conn, 50, client=client, scheduled_at=stamp)

        payload = weekly_tg_payload(week, data)
        message = dict(chat_id=uid, text=payload["html"], parse_mode="HTML",
                       disable_web_page_preview=True)
        if payload["buttons"]:
            message["reply_markup"] = {"inline_keyboard": payload["buttons"]}
        await context.tg("sendMessage", message)
        await context.tg("sendDocument", dict(chat_id=uid, document=html.encode(),
                                              filename=f"training-plan-{week}.html"))
        await pool.execute("UPDATE scorecards SET pushed_at=NOW() WHERE week=$1", week)

    job = "weekly_scorecard"
    await scheduled_jobs.dispatch(services, pool, {job: publish}, job, scheduled_at_ms, uid=uid, resumed=resumed)
