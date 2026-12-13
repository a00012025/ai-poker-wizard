"""Solver cache persistence, authentication boundaries and negative responses."""

import json
import os
from unittest.mock import Mock

import pytest

from src.gtow import cache as gto_cache
from tests.regression.harness import REPO_ROOT


@pytest.fixture
def cache_file(tmp_path, monkeypatch):
    monkeypatch.setattr(gto_cache, "_CACHE_DIR", tmp_path)
    monkeypatch.setattr(gto_cache, "_mem", {})
    return tmp_path / (gto_cache._cache_key("spot_solution", {}) + ".json")


def test_gto_cache_reads_persistent_local_file(cache_file):
    cache_file.write_text(json.dumps({"is_null": False, "response": {"source": "local"}}))
    assert gto_cache.entry_count() == 1
    assert gto_cache.get("spot_solution", {}) == {"source": "local"}
    cache_file.unlink()
    assert gto_cache.get("spot_solution", {}) == {"source": "local"}


@pytest.mark.parametrize("invalid", ["not-json", '{"is_null": true}'])
def test_gto_cache_repairs_corrupt_or_undated_entries(cache_file, invalid):
    cache_file.write_text(invalid)
    assert gto_cache.get("spot_solution", {}) is gto_cache.SENTINEL
    gto_cache.put("spot_solution", {}, {"source": "api"})
    assert json.loads(cache_file.read_text()) == {"is_null": False, "response": {"source": "api"}}


def test_negative_cache_reload_preserves_original_expiry(cache_file, monkeypatch):
    monkeypatch.setattr(gto_cache, "_NEGATIVE_TTL_SECONDS", 60)
    monkeypatch.setattr(gto_cache.time, "time", lambda: now)
    now = 100
    gto_cache.put("spot_solution", {}, None)
    gto_cache._mem.clear()
    now = 159
    assert gto_cache.get("spot_solution", {}) is None
    now = 160
    assert gto_cache.get("spot_solution", {}) is gto_cache.SENTINEL


def test_gto_cache_put_is_atomic_and_json_safe(cache_file, monkeypatch):
    gto_cache.put("spot_solution", {}, {"value": float("nan")})
    assert gto_cache.get("spot_solution", {}) == {"value": None}
    assert json.loads(cache_file.read_text()) == {"is_null": False, "response": {"value": None}}

    def fail_replace(src, dst):
        raise OSError("disk full")

    monkeypatch.setattr(os, "replace", fail_replace)
    gto_cache.put("spot_solution", {}, {"value": 1})
    assert json.loads(cache_file.read_text())["response"] == {"value": None}
    assert list(cache_file.parent.iterdir()) == [cache_file]


@pytest.mark.integration
def test_container_reuses_solver_and_ocr_data():
    import yaml

    config = yaml.safe_load((REPO_ROOT / "docker-compose.yml").read_text())
    mounts = {target: source for source, target in
              (mount.split(":") for mount in config["services"]["bot"]["volumes"])}
    assert mounts["/app/.gto_cache"] == "./.gto_cache"
    assert mounts["/root/.EasyOCR/model"] in config["volumes"]
    assert ".gto_cache/" in (REPO_ROOT / ".dockerignore").read_text().splitlines()


@pytest.mark.parametrize("previous,inner", [
    ((None, None, None), ("inner", "client-b", 2)),
    (("outer", "client-a", 1), ("inner", "client-b", 2)),
    (("outer", "client-a", 1), (None, None, None)),
])
@pytest.mark.parametrize("fails", [False, True])
@pytest.mark.integration
def test_solver_restores_caller_identity(monkeypatch, previous, inner, fails):
    import threading
    from contextlib import nullcontext
    from src.gtow import api

    monkeypatch.setattr(api, "_thread_local", threading.local())
    api.set_user_token(*previous)
    with pytest.raises(TimeoutError) if fails else nullcontext():
        with api.token_scope(*inner):
            assert api.current_identity() == inner
            if fails:
                raise TimeoutError
    assert api.current_identity() == previous


@pytest.mark.parametrize("explicit,expected", [(None, "42"), ("7", "7")])
def test_owner_cli_passes_identity_without_exporting_secrets(monkeypatch, explicit, expected):
    from src.gtow.owner_token import bootstrap_owner_db_token

    env = {"OWNER_CHAT_ID": "42", "SUPABASE_CONN": "postgresql://db"}
    if explicit:
        env["GTOW_USER_ID"] = explicit
    monkeypatch.setattr(os, "environ", env)
    monkeypatch.setattr("psycopg2.connect", lambda *a, **kw: pytest.fail("unneeded owner lookup"))
    assert bootstrap_owner_db_token()
    assert env["GTOW_USER_ID"] == expected and "GTOW_REFRESH_TOKEN" not in env


def test_icm_game_modes_fetch_uses_scoped_gto_request(tmp_path, monkeypatch):
    from src.solver import icm_modes

    request = Mock()
    request.return_value.json.return_value = [{"name": "ICM-test", "game_modes": []}]
    monkeypatch.setattr(icm_modes, "_CACHE_FILE", tmp_path / "modes.json")
    monkeypatch.setattr(icm_modes, "_game_modes_cache", None)
    monkeypatch.setattr(icm_modes, "_get_with_retry", request)
    assert icm_modes._load_game_modes()[0]["name"] == "ICM-test"
    assert request.call_args.kwargs["params"] == {}


@pytest.mark.integration
@pytest.mark.parametrize("status", [204, 403, 404])
def test_missing_solution_only_caches_unavailable_nodes(monkeypatch, status):
    """H2914 duplicate Ks produced 404. Access failures must remain retryable."""
    from src.gtow import api as gto_api

    response = Mock(status_code=status)
    write = Mock()
    monkeypatch.setattr(gto_api, "_get_with_retry", Mock(return_value=response))
    monkeypatch.setattr(gto_api, "cache_get", Mock(return_value=gto_api.SENTINEL))
    monkeypatch.setattr(gto_api, "cache_put", write)

    assert gto_api.get_spot_solution(
        gametype="MTTGeneral", depth=17.125, preflop_actions="F-F-F-F-R2-F-F-C",
        board="KhJsKsAdKs", flop_actions="X-R1.1-C", turn_actions="X-R4.25-C",
        river_actions="X",
    ) is None
    response.raise_for_status.assert_not_called()
    if status == 403:
        write.assert_not_called()
    else:
        write.assert_called_once()
        assert write.call_args.args[2] is None


@pytest.mark.integration
def test_next_actions_survive_a_cold_memory_cache(monkeypatch, cache_file):
    from src.gtow import api

    menu = {"next_actions": {"available_actions": [{"action": {"code": "X"}}]}}
    fetch = Mock()
    fetch.return_value.json.return_value = menu
    monkeypatch.setattr(api, "_get_with_retry", fetch)
    assert api.get_next_actions(board="6s7h6h") == menu
    gto_cache._mem.clear()
    assert api.get_next_actions(board="6s7h6h") == menu
    fetch.assert_called_once()
