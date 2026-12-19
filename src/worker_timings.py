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
    finally:
        end = (monotonic_ns() - origin) // 1_000_000
        # Reserve the last slot for total. Keep the first of each kind even
        # when many SQL or solver calls precede the first visible reply.
        if len(spans) == 39 and not any(item[0] == name for item in spans):
            seen = set()
            for index, (kind, _, _) in enumerate(spans):
                if kind in seen:
                    del spans[index]
                    break
                seen.add(kind)
        if len(spans) < 39:
            spans.append([name, start, end - start])


async def measured(name, awaitable):
    with span(name):
        return await awaitable
