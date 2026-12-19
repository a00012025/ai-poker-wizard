def test_trace_bounds_noise_but_preserves_first_visible_operations():
    from src.worker_timings import trace_request, span

    with trace_request() as spans:
        for name in ["private"] + ["db_query"] * 80 + ["tg_send", "tg_edit", "complete"]:
            with span(name):
                pass
    assert len(spans) == 40
    assert {item[0] for item in spans} == {"db_query", "tg_send", "tg_edit", "complete", "total"}
