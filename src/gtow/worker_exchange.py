"""Use the Worker's Web Crypto implementation for the shared GTOW exchange."""
import asyncio
import base64
import json
import time

from src.gtow.signing import DEFAULT_APP_UID, refresh_body, signature_payload, signed_headers
from src.gtow.token import API_BASE


async def _sign(body, keypair):
    import js
    from pyodide.ffi import to_js

    crypto = js.crypto.subtle
    curve = to_js({"name": "ECDSA", "namedCurve": "P-256"}, dict_converter=js.Object.fromEntries)
    if not keypair:
        pair = await crypto.generateKey(curve, True, to_js(["sign", "verify"]))
        private, public = pair.privateKey, pair.publicKey
        keypair = {
            "privateJwk": (await crypto.exportKey("jwk", private)).to_py(),
            "publicJwk": (await crypto.exportKey("jwk", public)).to_py(),
        }
    else:
        async def load(field, usage):
            jwk = to_js(keypair[field], dict_converter=js.Object.fromEntries)
            return await crypto.importKey("jwk", jwk, curve, True, to_js([usage]))

        private = await load("privateJwk", "sign")
        public = await load("publicJwk", "verify")

    timestamp = int(time.time() * 1000)
    payload = signature_payload(body, timestamp, DEFAULT_APP_UID)
    algorithm = to_js({"name": "ECDSA", "hash": "SHA-256"}, dict_converter=js.Object.fromEntries)
    signature = await crypto.sign(algorithm, private, to_js(payload.encode()))
    spki = await crypto.exportKey("spki", public)

    def encoded(buffer):
        return base64.b64encode(buffer.to_py()).decode()

    return signed_headers(encoded(signature), encoded(spki), timestamp, DEFAULT_APP_UID), keypair


async def exchange(fetch, refresh, keypair):
    body = refresh_body(refresh)
    try:
        async with asyncio.timeout(15):
            headers, keypair = await _sign(body, keypair)
            response = await fetch(
                API_BASE + "/v1/token/refresh/", method="POST", headers=headers,
                body=body, redirect="manual",
            )
            data = json.loads(await response.text())
            if response.status == 200:
                return data["access"], keypair, None
            if data.get("code") == "FORCED_LOGOUT":
                return None, None, "FORCED_LOGOUT"
    except Exception:
        # Provider responses and request errors may contain credentials.
        pass
    return None, None, None
