"""Keep the Telegram bot and MCP server in one container lifecycle."""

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


def service_commands(env: Mapping[str, str], *, executable: str = sys.executable) -> tuple[tuple[str, ...], ...]:
    """Leave the existing bot available until the complete MCP config is supplied."""
    bot = (executable, "-m", "src.main_gemini")
    if not any(name in env for name in REQUIRED_MCP_ENV):
        return (bot,)
    missing = [name for name in REQUIRED_MCP_ENV if not env.get(name, "").strip()]
    if missing:
        raise ValueError("Incomplete MCP OAuth configuration; missing: " + ", ".join(missing))
    return (bot, (executable, "-m", "src.post_session_mcp"))


def _stop_group(child: subprocess.Popen) -> None:
    if child.poll() is None:
        try:
            os.killpg(child.pid, signal.SIGTERM)
        except ProcessLookupError:
            pass


def run(
    commands: Sequence[Sequence[str]] | None = None,
    *,
    launch: Callable = subprocess.Popen,
    stop: Callable = _stop_group,
    delay: Callable = time.sleep,
) -> int:
    """Exit if either service exits; relay shutdown to both process groups."""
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
        for command in commands:
            children.append(launch(command, start_new_session=True))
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
