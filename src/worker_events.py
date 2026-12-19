"""Private deliveries with request-bound identity and durable job state."""
from contextlib import nullcontext
from src.worker_pool import Pool
from src.gtow.api import request_scope


async def run(event, env, services, provider):
    uid, path, body = event["uid"], event["path"], event["body"]
    access = event.get("access")
    if path == "telegram/update":
        actor = body.get("callback_query") or body.get("message") or {}
        if (actor.get("from") or {}).get("id") != uid:
            return 403, {}
    elif not access or body.get("uid") != uid:
        return 403, {}

    pool = Pool(env.SQL, env.APW_DB_KEY, uid)
    with request_scope(uid, provider.solve) if access else nullcontext():
        if path == "telegram/update":
            from src.worker_telegram import run
            ingest = await run(pool, env, services, body)
            return 200, {"next": {"kind": "ingest"} if ingest else None}
        if path == "jobs/weekly":
            from src.ledger.worker_weekly import run
            await run(pool, env, services, body["scheduled_at"], uid=uid, resumed=body.get("resumed") is True)
            return 200, {"next": None}
        if path == "jobs/ingest":
            from src.ledger.worker_ingest import run
            return 200, {"next": await run(pool, env, services, body, uid=uid)}
        return 400, {}
