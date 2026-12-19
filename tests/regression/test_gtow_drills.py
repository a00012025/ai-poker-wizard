"""GTOW Drill provisioning and practice-result regression tests."""

from datetime import datetime, timezone
from unittest.mock import AsyncMock, MagicMock, Mock

from src.telegram_bot import queue as bot_queue
import pytest
from types import SimpleNamespace
from urllib.parse import urlencode




class _Response:
    def __init__(self, payload, status=200):
        self._payload = payload
        self.status_code = status
        self.text = ""

    def json(self):
        return self._payload


@pytest.mark.parametrize("existing,label", [(True, "BB Defend"), (False, "RFI")])
def test_batch_drill_tags_are_created_or_merged(drill_service, existing, label):
    settings = drill_service.settings_from_trainer_url(_trainer_url())
    saved = dict(id="old", name="old name", settings=settings,
                 tags=[dict(id="weekly-id", name="weekly")])
    tag = dict(id="new-tag", name=label)
    writes = []

    def request(method, url, **kwargs):
        tags = url.endswith("/tags/")
        if method == "GET":
            return _Response([tag if tags else saved] if existing else [])
        writes.append((method, kwargs["json"]))
        return _Response(tag if tags else {"id": "old" if existing else "new", **kwargs["json"]})

    client = drill_service.GTOWDrillClient(7, "refresh", request)
    binding = client.ensure_drill(_trainer_url(), label, tags=(label,))
    assert binding.created is not existing
    assert [verb for verb, _ in writes] == (["PATCH"] if existing else ["POST", "POST"])
    if not existing:
        assert writes[0][1]["name"] == label
    payload = writes[-1][1]
    assert payload["tags"] == (["weekly-id", "new-tag"] if existing else ["new-tag"])
    assert payload["settings"] == settings


def _trainer_url(**overrides):
    params = {
        "solution_type": "gwiz",
        "gametype": "MTTGeneral",
        "depth": "20.125",
        "depth_list": "20.125",
        "fh_start_spot": "preflop",
        "fh_actions": "vs3bet",
        "fh_hero": "BB",
        "fh_groups_selection": "manual",
        "fh_trainer_session": "100",
        "gmfft_sort_key": "0",
        "dialogs": "",
    }
    params.update(overrides)
    return "https://app.gtowizard.com/practice/trainer?" + urlencode(params)


def test_gtow_drill_settings_match_ignores_display_only_query_params():
    from src.training.drill_service import (find_matching_drill,
                                    settings_from_trainer_url, settings_hash)

    settings = settings_from_trainer_url(_trainer_url())
    assert "gmfft_sort_key" not in settings
    assert "dialogs" not in settings
    assert settings["fh_actions"] == "vs3bet"
    assert len(settings["fh_groups"].split(",")) == 169
    drills = [{"id": "same", "settings": dict(reversed(list(settings.items())))},
              {"id": "other", "settings": {**settings, "fh_hero": "SB"}}]
    assert find_matching_drill(drills, settings)["id"] == "same"
    assert settings_hash(settings) == settings_hash(drills[0]["settings"])


@pytest.mark.integration
def test_repo_trainer_urls_pin_the_gtow_injected_169_group_default():
    from src.training.drill_service import settings_from_trainer_url
    from src.training.trainer_url import build_drill_url

    url = build_drill_url("vsOpen", "preflop", 20, ["BB"],
                          opponent_positions=["SB"], depths=[20, 25])
    settings = settings_from_trainer_url(url)
    assert len(settings["fh_groups"].split(",")) == 169
    assert settings["gmff_variant"] == "with_limps"
    btn_url = build_drill_url("vsOpen", "preflop", 20, ["BB"],
                              opponent_positions=["BTN"], depths=[20, 25])
    assert settings_from_trainer_url(btn_url)["gmff_variant"] == "no_limps"


@pytest.mark.integration
def test_mtt_limp_variant_is_part_of_drill_identity():
    from src.training.drill_service import settings_from_trainer_url, settings_hash
    from src.training.trainer_url import apply_trainer_defaults

    no_limp_url = _trainer_url(gmff_variant="no_limps", fh_actions="RFI",
                               fh_hero="SB")
    with_limp_url = apply_trainer_defaults(no_limp_url)
    no_limp = settings_from_trainer_url(no_limp_url)
    with_limp = settings_from_trainer_url(with_limp_url)
    assert no_limp["gmff_variant"] == "no_limps"
    assert with_limp["gmff_variant"] == "with_limps"
    assert settings_hash(no_limp) != settings_hash(with_limp)


@pytest.fixture
def drill_service(monkeypatch):
    from src.training import drill_service as svc

    monkeypatch.setattr("src.gtow.credentials.get_user_credentials", Mock(
        return_value=SimpleNamespace(access_token="access", client_id=None)))
    return svc


@pytest.mark.parametrize("bound,remote_name,local_name,upgrade,method", [
    (False, "target", None, False, None),
    (False, "old", None, False, "PATCH"),
    (True, "old", "old", False, "PATCH"),
    (True, "old", "target", False, "PATCH"),  # stale DB assumes remote rename succeeded
    (True, "target", "target", False, None),
    (True, "target", "target", True, "PATCH"),
    (True, None, "target", False, "PATCH"),  # paged list misses known UUID
    (False, None, None, False, "POST"),
])
def test_drill_binding_preserves_remote_identity_and_settings(
    drill_service, bound, remote_name, local_name, upgrade, method,
):
    svc = drill_service
    drill_id = "c8767ec9-bd78-434e-a0be-dfd0b01072dc"
    settings = svc.settings_from_trainer_url(_trainer_url())
    existing = {
        "id": drill_id, "name": remote_name, "settings": {**settings, "unused_empty": ""},
        "description": "keep me", "favorite": True, "tags": ["weekly"],
        "totals": {"total_hands": 10},
    }
    calls = []

    def request(verb, endpoint, **kwargs):
        payload = kwargs.get("json")
        calls.append((verb, endpoint, payload))
        if verb == "GET":
            return _Response([existing] if remote_name else [])
        return _Response({**payload, "id": drill_id})

    url = _trainer_url(fh_trainer_mode="stop_end_of_hand") if upgrade else _trainer_url()
    binding = svc.GTOWDrillClient(7, "refresh", request).ensure_drill(
        url, "APW - target", known_drill_id=drill_id if bound else None,
        known_drill_name=local_name, known_settings_hash=svc.settings_hash(settings) if bound else None,
    )
    assert [verb for verb, _, _ in calls] == (["GET", method] if method else ["GET"])
    assert binding.created is (method == "POST")
    assert binding.name == "target" and binding.drill_id == drill_id
    if remote_name:
        assert binding.stats.total_hands == 10
    if method:
        _, endpoint, body = calls[-1]
        assert body["name"] == "target"
        assert body["id"] == (drill_id if bound or remote_name else "")
        assert body["settings"]["fh_actions"] == "vs3bet"
        assert body["tags"] == (["weekly"] if remote_name else [])
        if method == "PATCH":
            assert endpoint.endswith(f"/drills/{drill_id}/")
        if remote_name:
            assert body["favorite"] and body["description"] == "keep me"
            if upgrade:
                assert body["settings"]["fh_trainer_mode"] == "stop_end_of_hand"
            else:
                assert body["settings"] == existing["settings"]


def test_gtow_attempt_stats_only_count_bound_drill_after_menu_open(drill_service):
    rows = [
        {"id": "new", "drill": "drill-a", "created_at": "2026-07-16T11:00:00Z",
         "total_hands": 12, "played_moves_sum": 20, "gto_score_avg": 0.95,
         "total_ev_loss_sum": 0.3},
        {"id": "old", "drill": "drill-a", "created_at": "2026-07-15T11:00:00Z",
         "total_hands": 50, "played_moves_sum": 90, "gto_score_avg": 0.99,
         "total_ev_loss_sum": 1.0},
        {"id": "other", "drill": "drill-b", "created_at": "2026-07-16T12:00:00Z",
         "total_hands": 99, "played_moves_sum": 99, "gto_score_avg": 1.0,
         "total_ev_loss_sum": 0.0},
    ]

    client = drill_service.GTOWDrillClient(
        7, "refresh", lambda *args, **kwargs: _Response({"results": rows}))
    stats = client.attempt_stats(
        "drill-a", datetime(2026, 7, 16, 10, 0, tzinfo=timezone.utc))
    assert stats.sessions == 1
    assert stats.total_hands == 12
    assert stats.played_moves == 20
    assert abs(stats.gto_score - 0.95) < 1e-9
    assert abs(stats.total_ev_loss_bb - 0.3) < 1e-9


def test_prescription_attempt_starts_when_prescription_was_surfaced():
    """Opening details after a 100-hand session must not move the baseline."""
    from src.telegram_bot.queue_drills import _prescription_attempt_started_at

    surfaced = datetime(2026, 8, 9, 13, 1, tzinfo=timezone.utc)
    detail_opened = datetime(2026, 8, 18, 12, 40, tzinfo=timezone.utc)
    assert _prescription_attempt_started_at({
        "last_surfaced_at": surfaced,
        "gtow_training_started_at": detail_opened,
    }) == surfaced


@pytest.mark.integration
def test_open_queue_drill_uses_persisted_url_without_rebuilding(monkeypatch):
    """Opening a saved prescription must not rerun slow solver URL discovery."""
    import asyncio
    import threading
    from src.training import queue_solver
    from src.training import drill_service as gtow_drill_service
    from src.telegram_bot.bot import PokerWizardBot

    item = {
        "id": 139, "kind": "drill", "spot_leaf": "BB_vsOpen_MP",
        "spot_category": "vsOpen", "label": "BB vs MP Open (≤20bb)",
        "drill_url": _trainer_url(gmff_variant="with_limps",
                                  depth_list="10.125,12.125,14.125,17.125,20.125,25.125"),
        "source_hands": [], "n_sources": 10, "total_ev_loss_bb": 3.2,
        "bias_direction": None, "bias_n": None, "bias_ev_loss_bb": None,
        "bias_share": None, "depth_scope": "short",
        "gtow_drill_id": "80af61e6-ac0b-4c38-9e2d-3d5855fc0c96",
        "gtow_drill_name": "BB vs MP Open (≤20bb)",
        "gtow_settings_hash": "saved", "gtow_target_hands": 30,
        "gtow_target_score": 0.9, "gtow_training_started_at": None,
        "last_surfaced_at": datetime(2026, 8, 29, tzinfo=timezone.utc),
    }

    pool = MagicMock()
    conn = pool.acquire.return_value.__aenter__.return_value
    conn.transaction = MagicMock()
    conn.fetchrow = AsyncMock(return_value=item)
    conn.fetchval = AsyncMock()
    query = AsyncMock()
    update = SimpleNamespace(callback_query=query, effective_chat=SimpleNamespace(id=7),
                             effective_user=SimpleNamespace(id=7))
    overlap = threading.Barrier(2, timeout=5)

    def read_stats(*_args):
        overlap.wait()
        return gtow_drill_service.AttemptStats()

    client = Mock()
    client.ensure_drill.return_value = gtow_drill_service.DrillBinding(
        item["gtow_drill_id"], item["gtow_drill_name"], "saved", False,
        gtow_drill_service.DrillStats(),
    )
    client.drill_totals.side_effect = client.attempt_stats.side_effect = read_stats
    monkeypatch.setattr(gtow_drill_service, "GTOWDrillClient", Mock(return_value=client))
    rebuild = AsyncMock(side_effect=AssertionError("unexpected solver URL discovery"))
    monkeypatch.setattr(queue_solver, "queue_drill_urls_from_sources", rebuild)

    bot = PokerWizardBot(session_manager=SimpleNamespace(), db=SimpleNamespace(pool=pool))
    bot._get_user_refresh_token = AsyncMock(return_value="refresh")
    asyncio.run(bot_queue._queue_drill_detail(bot, update, SimpleNamespace(), item["id"]))

    rebuild.assert_not_awaited()
    query.edit_message_text.assert_awaited_once()
    assert "BB vs MP Open" in query.edit_message_text.await_args.args[0]
    client.drill_totals.assert_called_once()
    client.attempt_stats.assert_called_once()
    assert not overlap.broken


@pytest.mark.integration
def test_display_only_trainer_upgrade_does_not_reset_attempt():
    """GTOW's dialogs state changes on every open but is not drill identity."""
    from src.telegram_bot.queue_drills import _trainer_upgrade_resets_attempt

    current = _trainer_url(dialogs="trainer-advanced-filter-dialog_namespace-x")
    upgraded = _trainer_url(dialogs="")
    assert not _trainer_upgrade_resets_attempt(current, upgraded)


def test_daily_reuse_preserves_personal_drill_name(drill_service):
    url = _trainer_url()
    def request(method, path, **kwargs):
        assert method == "GET"
        return _Response([dict(id="mine", name="XBB", settings=drill_service.settings_from_trainer_url(url))])

    binding = drill_service.GTOWDrillClient(7, "", request).ensure_drill(
        url, "Daily", preserve_name=True)
    assert binding.name == "XBB" and binding.drill_id == "mine"


def test_batch_retry_reuses_names_and_only_retries_failed_settings(drill_service):
    inventory, calls = [], []
    def request(method, path, **kwargs):
        calls.append(method)
        if method == "GET":
            return _Response(list(inventory))
        assert method == "POST"
        if len(calls) == 3:
            return _Response({}, 503)
        saved = {**kwargs["json"], "id": str(len(inventory))}
        inventory.append(saved)
        return _Response(saved)

    client = drill_service.GTOWDrillClient(7, "", request)
    for _ in range(2):
        batch = client.list_drills()
        client.ensure_drill(_trainer_url(), "A", inventory=batch, preserve_name=True)
        try:
            client.ensure_drill(_trainer_url(fh_hero="BTN"), "B", inventory=batch, preserve_name=True)
        except RuntimeError:
            assert len(inventory) == 1
    assert [s["name"] for s in inventory] == ["A", "B"]
    assert calls.count("GET") == 2
