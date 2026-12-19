"""Private deliveries with request-bound identity and durable job state."""
from contextlib import nullcontext
from src.worker_pool import Pool
from src.gtow.api import request_scope


async def run(event,env,services,provider):
    owner=int(env.OWNER_CHAT_ID)
    uid,path,body=event['uid'],event['path'],event['body']
    access=event.get('access')
    if path!='telegram/update' and (uid!=owner or not access):
        return 403,{}
    pool=Pool(env.SQL,env.APW_DB_KEY)
    with request_scope(uid,provider.solve) if access else nullcontext():
        if path=='telegram/update':
            from src.worker_telegram import run
            ingest=await run(pool,env,services,body)
            return 200,{'next':{'kind':'ingest'} if ingest else None}
        if path=='jobs/weekly':
            from src.ledger.worker_weekly import run
            await run(pool,env,services,body['scheduled_at'],resumed=body.get('resumed') is True)
            return 200,{'next':None}
        if path=='jobs/ingest':
            from src.ledger.worker_ingest import run
            return 200,{'next':await run(pool,env,services,body)}
        return 400,{}
