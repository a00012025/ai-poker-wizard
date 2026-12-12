"""Solver cache persistence, authentication boundaries and negative responses."""

import json
import os
from unittest.mock import MagicMock, Mock

import pytest

import gto_cache
from regression_tests.harness import REPO_ROOT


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


def test_gto_cache_export_repairs_and_verifies_local_rows(tmp_path):
    from export_gto_api_cache import _sync_row

    key = "d" * 64
    path = tmp_path / f"{key}.json"
    path.write_text("corrupt")
    row = {"answer": [1, 2]}
    assert _sync_row(tmp_path, key, row, False)
    assert json.loads(path.read_text()) == {"is_null": False, "response": row}
    assert not _sync_row(tmp_path, key, row, False)
    assert _sync_row(tmp_path, key, None, True)
    assert json.loads(path.read_text()) == {"is_null": True}


def test_gto_cache_drop_is_guarded_by_verified_export():
    """Deployment quiesces writers and exports again before dropping the table."""
    deploy = (REPO_ROOT / "scripts/deploy.sh").read_text()
    migration = (
        REPO_ROOT / "supabase/migrations/20260719090000_drop_gto_api_cache.sql"
    ).read_text()
    first_export = deploy.index("export_gto_api_cache.py --output-dir")
    stop = deploy.index("docker compose stop bot")
    second_export = deploy.index("export_gto_api_cache.py --output-dir", first_export + 1)
    migrate = deploy.index("supabase db push")
    assert first_export < stop < second_export < migrate
    assert "DROP TABLE IF EXISTS public.gto_api_cache" in migration


def test_gto_cache_is_persisted_into_bot_container():
    """Deploys must reuse the host cache instead of baking it into images."""
    compose = (REPO_ROOT / "docker-compose.yml").read_text()
    dockerignore = (REPO_ROOT / ".dockerignore").read_text().splitlines()
    assert "./.gto_cache:/app/.gto_cache" in compose
    assert ".gto_cache/" in dockerignore


# ── GTO auth context Tests ──


@pytest.mark.parametrize("previous", [(None, None, None), ("outer", "client-a", 1)])
@pytest.mark.parametrize("fails", [False, True])
@pytest.mark.integration
def test_solver_restores_caller_identity(monkeypatch, previous, fails):
    import threading
    import analyze_hand
    import gto_api

    monkeypatch.setattr(gto_api, "_thread_local", threading.local())
    gto_api.set_user_token(*previous)

    def identity():
        local = gto_api._thread_local
        return local.access_token, local.client_id, local.user_id

    def solver():
        assert identity() == ("inner", "client-b", 2)
        if fails:
            raise TimeoutError
        return "ok"

    def call():
        return analyze_hand._run_with_gto_token(
            "inner", solver, parent_client_id="client-b", parent_user_id=2,
        )

    if fails:
        with pytest.raises(TimeoutError):
            call()
    else:
        assert call() == "ok"
    assert identity() == previous


def test_owner_token_bootstrap_reads_configured_owner_from_db(monkeypatch):
    import gto_owner_token

    env = {"OWNER_CHAT_ID": "556028753", "SUPABASE_CONN": "postgresql://db"}
    monkeypatch.setattr(os, "environ", env)
    connect = MagicMock()
    cursor = connect.return_value.__enter__.return_value.cursor.return_value.__enter__.return_value
    cursor.fetchone.return_value = ("db-refresh",)
    monkeypatch.setattr(gto_owner_token.psycopg2, "connect", connect)

    assert gto_owner_token.bootstrap_owner_db_token(verbose=False)
    assert cursor.execute.call_args.args[1] == (556028753,)
    assert env["GTOW_REFRESH_TOKEN"] == "db-refresh"


def test_icm_game_modes_fetch_uses_scoped_gto_request(tmp_path, monkeypatch):
    import icm_modes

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
    import gto_api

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
