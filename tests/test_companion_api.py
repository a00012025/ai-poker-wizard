def test_companion_solves_are_local_to_one_operation(monkeypatch, tmp_path):
    from src.gtow import cache
    monkeypatch.setattr(cache, "_CACHE_DIR", tmp_path)
    monkeypatch.setattr(cache, "_mem", {})
    params = {"depth": 20}
    cache.put("spot_solution", params, {"answer": "owner"})
    with cache.operation_cache():
        assert cache.get("spot_solution", params) is cache.SENTINEL
        cache.put("spot_solution", params, {"answer": "private"})
        assert cache.get("spot_solution", params) == {"answer": "private"}
    with cache.operation_cache():
        assert cache.get("spot_solution", params) is cache.SENTINEL
    assert cache.get("spot_solution", params) == {"answer": "owner"}
