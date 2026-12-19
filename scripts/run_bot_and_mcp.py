"""Keep Telegram, MCP and the extension API in one container lifecycle."""

from __future__ import annotations

import os
import signal
import subprocess
import sys
import threading
import time
from collections.abc import Callable, Mapping, Sequence


REQUIRED_MCP_ENV = (
    "APW_MCP_RESOURCE",
    "APW_OAUTH_ISSUER",
    "APW_OAUTH_JWKS_URL",
    "APW_TELEGRAM_ID_CLAIM",
    "APW_OAUTH_CLIENT_IDS",
    "APW_ALLOWED_TELEGRAM_ID",
)


Service = tuple[tuple[str, ...], dict[str, str]]


def service_commands(env: Mapping[str, str], *, executable: str = sys.executable) -> tuple[Service, ...]:
    """Give each HTTP process only the settings needed by its own entry point."""
    cloudflare = "cloudflare" in env.get("COMPOSE_PROFILES", "").split(",")
    bot_env = dict(env)
    bot_env.pop("APW_ORIGIN_KEY", None)
    bot = ((executable, "-m", "src.main"), bot_env)
    if not cloudflare and not any(name in env for name in REQUIRED_MCP_ENV):
        return (bot,)
    missing = [name for name in REQUIRED_MCP_ENV if not env.get(name, "").strip()]
    if missing:
        raise ValueError("Incomplete MCP OAuth configuration; missing: " + ", ".join(missing))

    def settings(*keys: str) -> dict[str, str]:
        shared = ("PATH", "HOME", "LANG", "PYTHONPATH", "SUPABASE_CONN", "OPENAI_API_KEY")
        return {k: env[k] for k in (*shared, *keys) if k in env} | {"POKER_BOT_PROCESS": "1"}

    mcp = (executable, "-m", "src.post_session_mcp")
    oauth = settings(*REQUIRED_MCP_ENV, "APW_MCP_HOST")
    legacy = (mcp, oauth | {"APW_MCP_PORT": "8000"})
    if not cloudflare:
        return bot, legacy
    if len(env.get("APW_ORIGIN_KEY", "")) < 32:
        raise ValueError("APW_ORIGIN_KEY requires at least 32 characters")
    review = (mcp, oauth | {"APW_MCP_PORT": "8002",
                            "APW_MCP_RESOURCE": "https://mcp.ai-poker-wizard.app/mcp"})
    companion = (
        (executable, "-m", "uvicorn", "src.companion.api:create_app", "--factory",
         "--host", "0.0.0.0", "--port", "8001", "--no-access-log"),
        settings("OWNER_CHAT_ID", "GTOW_SYNC_PEPPER", "APW_ORIGIN_KEY", "APW_CRON_ENABLED"),
    )
    return bot, legacy, companion, review


def _stop_group(child: subprocess.Popen) -> None:
    if child.poll() is None:
        try:
            os.killpg(child.pid, signal.SIGTERM)
        except ProcessLookupError:
            pass


def run(
    commands: Sequence[Service] | None = None,
    *,
    launch: Callable = subprocess.Popen,
    stop: Callable = _stop_group,
    delay: Callable = time.sleep,
) -> int:
    """Stop all process groups when any service exits."""
    if commands is None:
        commands = service_commands(os.environ)
    shutting_down = threading.Event()
    previous = {}

    def on_signal(_signum, _frame):
        shutting_down.set()

    for signum in (signal.SIGTERM, signal.SIGINT):
        previous[signum] = signal.signal(signum, on_signal)
    children = []
    try:
        for command, env in commands:
            children.append(launch(command, env=env, start_new_session=True))
        failed = None
        while not shutting_down.is_set():
            for child in children:
                status = child.poll()
                if status is not None:
                    failed = status or 1
                    shutting_down.set()
                    break
            if not shutting_down.is_set():
                delay(0.2)
        return failed or 0
    finally:
        for child in children:
            stop(child)
        for child in children:
            try:
                child.wait(timeout=900)
            except subprocess.TimeoutExpired:
                if child.poll() is None:
                    os.killpg(child.pid, signal.SIGKILL)
                child.wait()
        for signum, handler in previous.items():
            signal.signal(signum, handler)


if __name__ == "__main__":
    raise SystemExit(run())
