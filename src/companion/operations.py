"""Short-lived companion tickets. A queue delivery carries only the opaque ticket."""
import json
import logging

from .errors import InputError

log = logging.getLogger(__name__)
READS = ("study/analyze", "study/followup", "drills/preview")


async def execute(pool, ticket, run):
    """Claim once, release the DB connection during external calls, fence late results."""
    async with pool.acquire() as conn, conn.transaction():
        row = await conn.fetchrow(
            """SELECT o.user_id, o.path, o.payload, o.attempts,
                      o.lease_until > now() AS busy, d.revoked_at IS NULL AS authorized
               FROM companion_operations o JOIN gtow_sync_devices d
                 ON o.device_id=d.id AND o.user_id=d.user_id
               WHERE ticket=$1 AND status IS NULL AND expires_at > now()
               FOR UPDATE OF o""", ticket)
        if not row:
            return
        if row["busy"]:
            raise RuntimeError("Operation lease still active")
        attempt = row["attempts"] + 1
        await conn.execute(
            """UPDATE companion_operations SET attempts=$2, lease_until=now()+interval '5 minutes'
               WHERE ticket=$1""", ticket, attempt)

    status, data = 503, {"error": "查詢中斷，請確認進度後重試"}
    if not row["authorized"]:
        status, data = 401, {"error": "請重新配對此裝置"}
    elif attempt == 1 or (row["path"] in READS and attempt == 2):
        try:
            answer = await run(pool, row["user_id"], row["path"], json.loads(row["payload"]))
            json.dumps(answer, allow_nan=False)
            status, data = 200, answer
        except InputError as exc:
            status, data = 400, {"error": str(exc)}
        except ValueError:
            status, data = 400, {"error": "請確認輸入內容與手牌格式"}
        except Exception as exc:
            log.error("Companion operation failed (%s)", type(exc).__name__)
    await pool.execute(
        """UPDATE companion_operations SET status=$3,result=$4::jsonb,payload=NULL,
                  lease_until=NULL,expires_at=now()+interval '5 minutes'
           WHERE ticket=$1 AND attempts=$2 AND status IS NULL""",
        ticket, attempt, status, json.dumps(data, allow_nan=False))
