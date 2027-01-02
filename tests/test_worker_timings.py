def test_trace_bounds_noise_but_preserves_first_visible_operations():
    from src.worker_timings import trace_request, span

    with trace_request() as spans:
        for name in ["private"] + ["db_query"] * 80 + ["tg_send", "tg_edit", "complete"]:
            with span(name):
                pass
    assert len(spans) == 40
    assert {item[0] for item in spans} == {"db_query", "tg_send", "tg_edit", "complete", "total"}


def test_exhausted_delivery_keeps_tail_and_safe_limit_marker():
    from src.worker_timings import trace_request, span

    with trace_request() as spans:
        with span("db_open"):
            pass
        for _ in range(52):
            with span("gtow"):
                pass
        try:
            with span("complete"), span("db_open"):
                raise RuntimeError("Too many subrequests. private details")
        except RuntimeError:
            pass
    names = [name for name, _, _ in spans]
    assert names.count("db_open") == 2
    assert "subrequest_limit" in names and "complete" in names
    assert len(spans) == 40 and "private" not in str(spans)
