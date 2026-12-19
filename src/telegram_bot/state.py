"""Portable Telegram session snapshots shared by both delivery adapters."""
import base64
import json
import zlib

_PRIVATE = {"access_token", "refresh_token", "token", "authorization", "api_key",
            "keypair", "private_key", "_followup_inflight"}


def _clean(value):
    if isinstance(value, dict):
        return {k: _clean(v) for k, v in value.items() if str(k).lower() not in _PRIVATE}
    if isinstance(value, (tuple, list, set)):
        return [_clean(v) for v in value]
    return value


def encode(session, chat, *, live=False, resend=None):
    """Store the latest solved hand for button callbacks. HH uploads already live in DB."""
    pending = session.pending_images.get(chat)
    state = {
        "history": session.histories.get(chat),
        "range": [base64.b64encode(pending[-1][0]).decode(), pending[-1][1]] if pending else None,
        "context": session.hand_contexts.get(chat),
        "last": session.last_hand_ids.get(chat),
        "live": live,
        "resend": resend,
    }
    if not any(state.values()):
        return None
    return zlib.compress(json.dumps(_clean(state), ensure_ascii=False, separators=(",", ":")).encode(), 1)


def decode(session, chat, packed):
    if not packed:
        return False, None
    state = json.loads(zlib.decompress(packed))
    if chart := state.get("range"):
        session.pending_images[chat] = [(base64.b64decode(chart[0]), chart[1])]
    if history := state.get("history"):
        session.histories[chat] = [tuple(pair) for pair in history]
    if context := state.get("context"):
        if "_followup_answered" in context:
            context["_followup_answered"] = set(context["_followup_answered"])
        session.hand_contexts[chat] = context
    if last := state.get("last"):
        session.last_hand_ids[chat] = last
    return state.get("live"), state.get("resend")
