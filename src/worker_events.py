"""Private deliveries with request-bound identity and durable job state."""
from contextlib import nullcontext
from functools import partial

from src.gtow.worker_binding import renew_access
from src.worker_pool import Pool
from src.gtow.api import request_scope


async def run(event, env, services, provider):
    uid, path, body = event["uid"], event["path"], event["body"]
    access = event.get("access")
    bot_import = (path == "jobs/ingest" and body.get("kind") == "ingest"
                  and body.get("source") == "telegram")
    if path == "telegram/update":
        actor = body.get("callback_query") or body.get("message") or {}
        if (actor.get("from") or {}).get("id") != uid:
            return 403, {}
    elif path == "jobs/live":
        if "index" in body and (type(body["index"]) is not int or body["index"] < 0):
            return 403, {}
        if type(body.get("update_id")) is not int or body["update_id"] <= 0:
            return 403, {}
    elif body.get("uid") != uid or (not access and not bot_import):
        return 403, {}

    pool = Pool(env.SQL, env.APW_DB_KEY, uid)
    if path in ("telegram/update", "jobs/live") or bot_import:
        provider.renew = partial(renew_access, pool, uid, services.exchange_gtow)
    if path == "jobs/live":
        from src.live.worker import advance
        with request_scope(uid, provider.solve):
            return 200, {"next": await advance(pool, services, body["update_id"], body.get("index"))}
    if bot_import and not await provider.ensure_access():
        return 200, {"deferred": True}

    with request_scope(uid, provider.solve) if access or bot_import else nullcontext():
        if path == "telegram/update":
            from src.worker_telegram import run
            next_job = await run(pool, env, services, body, provider=provider)
            return 200, {"next": next_job or None}
        if path == "jobs/weekly":
            from src.ledger.worker_weekly import run
            await run(pool, env, services, body["scheduled_at"], uid=uid, resumed=body.get("resumed") is True)
            return 200, {"next": None}
        if path == "jobs/ingest":
            from src.ledger.worker_ingest import run
            return 200, {"next": await run(pool, env, services, body, uid=uid)}
        return 400, {}
