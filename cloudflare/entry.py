"""Authenticated service binding for the Python runtime and range calculations."""
import hmac
import logging
import json

from workers import WorkerEntrypoint, Response, fetch
from _handler import dispatch

logging.disable(logging.CRITICAL)


class Default(WorkerEntrypoint):
    async def fetch(self, request):
        provided = request.headers.get("X-APW-Hands") or ""
        if request.method != "POST" or not provided or not hmac.compare_digest(
                provided, self.env.APW_HAND_KEY):
            return Response("Forbidden", status=403)
        from src.solver.worker_catalog import binding
        binding.set(getattr(self.env, "SQL", None))
        status, result = await dispatch(json.loads(await request.text()), fetch, self.env)
        return Response(json.dumps(result, allow_nan=False), status=status,
                        headers={"Content-Type": "application/json", "Cache-Control": "no-store"})
