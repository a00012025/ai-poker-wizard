"""A paired user's saved post-session hands and trainer links."""
from uuid import UUID
from src.companion.errors import InputError


def _field(body, name, limit):
    value = body.get(name, "")
    if not isinstance(value, str) or len(value) > limit or "\0" in value:
        raise InputError("請確認收藏欄位與長度。")
    return value.strip()


def _fields(body):
    label = _field(body, "label", 120)
    note = _field(body, "note", 2000)
    done = body.get("done", False)
    kind = body.get("kind")
    if not label or type(done) is not bool or kind not in ("study", "drill"):
        raise InputError("請填寫收藏名稱與類型。")
    url = text = ""
    if kind == "drill":
        url = _field(body, "url", 8192)
        if not url.startswith("https://app.gtowizard.com/"):
            raise InputError("請使用 GTO Wizard 練習連結。")
    else:
        text = _field(body, "text", 4000)
        if not text:
            raise InputError("請提供手牌。")
    return label, note, kind, url, text, done


async def handle(pool, uid, path, body):
    if path != "/library":
        if "id" in body or path == "/library/delete":
            item = UUID(str(body.get("id")))
            if path == "/library/delete":
                result = await pool.fetchrow(
                    "DELETE FROM companion_library WHERE user_id=$1 AND id=$2 RETURNING id", uid, item)
            else:
                result = await pool.fetchrow(
                    """UPDATE companion_library SET label=$3, note=$4, kind=$5, url=$6,
                    hand_text=$7, done=$8, updated_at=now()
                    WHERE user_id=$1 AND id=$2 RETURNING id""", uid, item, *_fields(body))
            if not result:
                raise LookupError("找不到收藏")
        else:
            await pool.execute(
                """INSERT INTO companion_library (user_id,label,note,kind,url,hand_text,done)
                VALUES ($1,$2,$3,$4,$5,$6,$7)""", uid, *_fields(body))
    rows = await pool.fetch(
        """SELECT id::text, label, note, kind, url, hand_text AS text, done, updated_at::text
        FROM companion_library WHERE user_id=$1 ORDER BY updated_at DESC""", uid)
    return {"items": [dict(row) for row in rows]}
