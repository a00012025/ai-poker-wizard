"""Bounded, request-local timings for private Telegram deliveries."""
from contextlib import contextmanager
from contextvars import ContextVar
from time import monotonic_ns

_NAMES = frozenset({
    "db_open", "db_query", "db_finish", "tg_send", "tg_edit", "tg_ack", "tg_other",
    "openai", "gtow", "claim", "handler", "complete",
})
_current = ContextVar("worker_timings", default=None)


@contextmanager
def trace_request():
    origin = monotonic_ns()
    spans = []
    token = _current.set((origin, spans))
    try:
        yield spans
    finally:
        _current.reset(token)
        spans.append(["total", 0, (monotonic_ns() - origin) // 1_000_000])


@contextmanager
def span(name):
    trace = _current.get()
    if trace is None or name not in _NAMES:
        yield
        return
    origin, spans = trace
    start = (monotonic_ns() - origin) // 1_000_000
    try:
        yield
    except Exception as exc:
        # The runtime can throw before it returns an awaitable. Never copy
        # exception text, URLs or credentials into the trace.
        if ("too many subrequests" in str(exc).lower()
                and not any(item[0] == "subrequest_limit" for item in spans)):
            _append(spans, "subrequest_limit", start, 0)
        raise
    finally:
        end = (monotonic_ns() - origin) // 1_000_000
        _append(spans, name, start, end - start)


def _append(spans, name, start, duration):
    # Keep first occurrences and the latest operations, including cleanup.
    # The final slot belongs to the total duration.
    if len(spans) == 39:
        seen = set()
        for index, (kind, _, _) in enumerate(spans):
            if kind in seen:
                del spans[index]
                break
            seen.add(kind)
    spans.append([name, start, duration])


async def measured(name, awaitable):
    with span(name):
        return await awaitable
