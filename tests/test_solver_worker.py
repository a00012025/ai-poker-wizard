"""Run the same synchronous solver under an operation-local Worker adapter."""
import asyncio
import subprocess
import sys
from types import SimpleNamespace

import pytest

from src.gtow import api
from src.solver import icm_modes


def test_solver_runs_without_site_packages_or_threads(tmp_path):
    from pathlib import Path
    subprocess.run([sys.executable, "-S", "-c", """
import sys
from types import SimpleNamespace
sys.path.insert(0, sys.argv[1])
from src.gtow.api import request_scope
from src.solver.analyze_hand import analyze_hand_full
import threading
def no_threads(*args):
    raise AssertionError("Worker cannot start threads")
threading.Thread.start = no_threads

calls = []
def request(url, params, timeout, post_json):
    calls.append(url)
    return SimpleNamespace(status_code=204, raise_for_status=lambda: None, json=lambda: {})

with request_scope(17, request):
    result = analyze_hand_full(dict(gametype="MTTGeneral", players_at_table=8, hero_position="CO",
        hero_hand="AsQs", effective_bb=25, preflop_actions="F-F-F-F-F-F-F", streets=[]))
assert result["solutions"] == [None], result
assert any(url.endswith("/spot-solution/") for url in calls)
""", str(Path(__file__).resolve().parents[1])], cwd=tmp_path, check=True)
    assert not list(tmp_path.iterdir())


def test_interleaving_worker_calls_never_share_identity_or_solver_data():

    async def task(uid, barrier):
        calls = []

        def request(url, params, timeout, post_json):
            calls.append(url)
            return SimpleNamespace(status_code=200, raise_for_status=lambda: None,
                                   json=lambda: [{"uid": uid}])

        with api.request_scope(uid, request):
            await barrier.wait()
            assert api.current_identity() == (None, None, uid)
            for _ in range(2):
                assert api.get_next_actions() == [{"uid": uid}]
                assert api.get_spot_solution() == [{"uid": uid}]
            assert len(calls) == 2
            with pytest.raises(ValueError):
                await api.run_with_user_token(uid+1, None, api.get_next_actions)
            return await api.run_with_user_token(uid, None, api.get_next_actions)

    async def run():
        barrier = asyncio.Barrier(2)
        return await asyncio.gather(task(17, barrier), task(42, barrier))

    with api.token_scope("outer", None, 99):
        assert asyncio.run(run()) == [[{"uid": 17}], [{"uid": 42}]]
        assert api.current_identity() == ("outer", None, 99)


def test_transport_scope_cannot_be_rebound_through_legacy_token_api():
    with api.token_scope("outer", None, 42):
        with api.request_scope(17, lambda *args: None):
            with pytest.raises(ValueError):
                with api.token_scope("foreign", None, 42):
                    pass
            with api.token_scope(None, None, 17):
                assert api.current_identity() == (None, None, 17)
        assert api.current_identity() == ("outer", None, 42)


def test_packaged_catalog_chooses_first_visible_tie_and_inflates_only_selected_mode(tmp_path, monkeypatch):
    import json
    from types import ModuleType
    from src.solver.mode_catalog import build_catalog

    rows = [
        {"name":"MTTGeneral_ICM"+name, "players":2,
         "info":{"tournament_phase":"FT", "tournament_players":1000},
         "game_modes":[{"depth":"15.125", "stacks":["20.125","10.125"],
                        "info":{"hidden":hidden, "extra":[name]}}]}
        for name, hidden in (("hidden",True),("B",False),("A",False))
    ]
    monkeypatch.setattr(icm_modes,"_game_modes_cache",rows)
    expected = icm_modes.find_gametype(2,phase="FT")
    assert expected.endswith("B")
    match = icm_modes.find_stacks(expected,[20,10],return_metadata=True)
    path = tmp_path / "catalog.json"
    path.write_text(json.dumps(rows))
    module = ModuleType("src.solver._catalog")
    exec(build_catalog(path),vars(module))
    monkeypatch.setitem(sys.modules,module.__name__,module)
    module.ROWS[rows[2]["name"]] = b"must not inflate"
    with api.request_scope(17, lambda *_: pytest.fail("packaged modes must stay offline")):
        assert icm_modes.find_gametype(2,phase="FT") == expected
        assert icm_modes.find_stacks(expected,[20,10],return_metadata=True) == match
        with pytest.raises(ValueError, match="Missing asymmetric"):
            icm_modes.find_stacks("unknown",[20,10],unequal_only=True)


def test_worker_never_requests_full_solver_catalog_when_bundle_is_missing(monkeypatch):
    monkeypatch.setitem(sys.modules, "src.solver._catalog", None)
    with api.request_scope(17, lambda *_: pytest.fail("19MB game modes download")):
        with pytest.raises(ModuleNotFoundError):
            icm_modes.find_gametype(8, phase="FT")
