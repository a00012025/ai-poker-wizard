def test_compose_only_binds_browser_services_to_loopback():
    import yaml
    from pathlib import Path
    services = yaml.safe_load((Path(__file__).parents[1] / "docker-compose.yml").read_text())["services"]
    for host, port in ((8079, 8001), (8080, 8002)):
        assert [p for p in services["bot"]["ports"] if p.endswith(f":{port}")] == [f"127.0.0.1:{host}:{port}"]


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
