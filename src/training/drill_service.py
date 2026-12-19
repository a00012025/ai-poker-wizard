"""GTO Wizard Drill provisioning and practice-result reads.

The Telegram queue uses this module as a thin orchestration layer over the
authenticated GTOW practice endpoints.  A Drill is identified by its complete
Trainer settings, not by its display name: opening an identical settings URL
causes GTOW itself to select that Drill and attach its UUID to the new session.
"""
from __future__ import annotations

import hashlib
import json
from dataclasses import asdict, dataclass
from datetime import datetime
from typing import Callable
from urllib.parse import parse_qsl, urlsplit


from src.gtow import api
from src.training.trainer_url import ALL_TRAINER_GROUPS


API_BASE = "https://api.gtowizard.com/v1/poker/practice"
ORIGIN = "https://app.gtowizard.com"
_TIMEOUT = 30

# These query parameters only control the Study/Trainer presentation.  GTOW
# omits them from Drill.settings, so including them would create false misses.
_NON_DRILL_KEYS = {
    "dialogs",
    "gmfft_sort_key",
    "gmfft_sort_order",
    "gmfs_solution_tab",
}


@dataclass(frozen=True)
class DrillStats:
    total_hands: int = 0
    played_moves: int = 0
    gto_score: float = 0.0
    total_ev_loss_bb: float = 0.0


@dataclass(frozen=True)
class DrillBinding:
    drill_id: str
    name: str
    settings_hash: str
    created: bool
    stats: DrillStats


@dataclass(frozen=True)
class AttemptStats:
    sessions: int = 0
    total_hands: int = 0
    played_moves: int = 0
    gto_score: float = 0.0
    total_ev_loss_bb: float = 0.0


def canonical_settings(settings: dict | None) -> dict[str, str]:
    """Normalize a GTOW Drill settings object for exact semantic matching."""
    out: dict[str, str] = {}
    for key, value in (settings or {}).items():
        if key in _NON_DRILL_KEYS or value is None or value == "":
            continue
        if isinstance(value, bool):
            value = "true" if value else "false"
        out[str(key)] = str(value)
    return dict(sorted(out.items()))


def settings_from_trainer_url(url: str) -> dict[str, str]:
    parts = urlsplit(url or "")
    if parts.scheme != "https" or parts.netloc != "app.gtowizard.com":
        raise ValueError("不是有效的 GTO Wizard Trainer URL")
    if parts.path.rstrip("/") != "/practice/trainer":
        raise ValueError("URL 不是 GTO Wizard Trainer 頁面")
    settings = dict(parse_qsl(parts.query, keep_blank_values=True))
    # Legacy queue URLs predate the explicit group parameter.  GTOW still
    # injects all 169 classes into the active settings/session; mirror that
    # client normalization before lookup/create so the Drill auto-selects.
    if (settings.get("fh_groups_selection") == "manual"
            and not settings.get("fh_groups")):
        settings["fh_groups"] = ALL_TRAINER_GROUPS
    return canonical_settings(settings)


def settings_hash(settings: dict | None) -> str:
    payload = json.dumps(
        canonical_settings(settings), sort_keys=True, separators=(",", ":"),
        ensure_ascii=True,
    )
    return hashlib.sha256(payload.encode()).hexdigest()


def preset_name(label: str | None) -> str:
    """Stable human name without a product prefix.

    Queue labels already carry the action-line description.  Strip legacy
    branding if it appears in old rows; identity remains settings-based.
    """
    name = " ".join((label or "Targeted poker drill").strip().split())
    for prefix in ("APW - ", "APW: ", "APW "):
        if name.upper().startswith(prefix.upper()):
            name = name[len(prefix):].lstrip()
            break
    return (name or "Targeted poker drill")[:120]


def find_matching_drill(drills: list[dict], settings: dict) -> dict | None:
    wanted = canonical_settings(settings)
    return next(
        (drill for drill in drills
         if canonical_settings(drill.get("settings")) == wanted),
        None,
    )


def stats_from_payload(payload: dict | None) -> DrillStats:
    raw = (payload or {}).get("totals") or payload or {}
    return DrillStats(
        total_hands=int(raw.get("total_hands") or 0),
        played_moves=int(raw.get("played_moves_sum") or 0),
        gto_score=float(raw.get("gto_score_avg") or 0.0),
        total_ev_loss_bb=float(raw.get("total_ev_loss_sum") or 0.0),
    )


class GTOWDrillClient:
    """Per-user authenticated client; request function is injectable in tests."""

    def __init__(self, user_id: int, refresh_token: str,
                 request_fn: Callable | None = None, *, scoped_request=None):
        self.user_id = int(user_id)
        self.refresh_token = refresh_token
        self.request_fn = request_fn
        self.scoped_request = scoped_request
        self._tag_provider = None
        self._tags = {}

    def _request(self, method: str, path: str, **kwargs):
        if api.has_scoped_transport():
            if api.current_identity()[2] != self.user_id:
                raise PermissionError("Mismatched practice account")
            request = self.scoped_request or api.scoped_provider().practice
            return request(method, path, kwargs.get("json"))
        if self.scoped_request is not None:
            raise PermissionError("Missing practice account")

        import requests
        from src.gtow.credentials import get_user_credentials, retry_after_unauthorized

        for attempt in range(2):
            credentials = get_user_credentials(
                self.user_id, fallback_refresh=self.refresh_token)
            access = credentials.access_token
            headers = {
                "authorization": f"Bearer {access}",
                "origin": ORIGIN,
                "content-type": "application/json",
            }
            if credentials.client_id:
                headers["gwclientid"] = credentials.client_id
            response = (self.request_fn or requests.request)(
                method,
                f"{API_BASE}{path}",
                headers=headers,
                timeout=_TIMEOUT,
                **kwargs,
            )
            if response.status_code == 401 and attempt == 0:
                if retry_after_unauthorized(self.user_id, access):
                    continue
            if response.status_code >= 400:
                body = getattr(response, "text", "")[:300]
                raise RuntimeError(
                    f"GTOW Drill API {response.status_code} {method} {path}: {body}")
            return response.json()
        raise RuntimeError("GTOW Drill API authentication failed")

    def list_drills(self) -> list[dict]:
        payload = self._request("GET", "/drills/?with_totals=true")
        if isinstance(payload, list):
            return payload
        return list(payload.get("results") or payload.get("data") or [])

    def ensure_tag(self, name: str) -> str:
        """Resolve a private practice tag to its UUID, creating it once."""
        provider = api.scoped_provider()
        if provider is not None:
            if api.current_identity()[2] != self.user_id:
                raise PermissionError("Mismatched practice account")
            if self._tag_provider is not provider:
                self._tag_provider = provider
                self._tags.clear()
            if name in self._tags:
                return self._tags[name]
        tags = self._request("GET", "/tags/")
        existing = next((tag for tag in tags
                         if tag.get("name") == name and not tag.get("public")), None)
        if existing is None:
            color = {"RFI": "#3b82f6", "BB Defend": "#f59e0b"}.get(name, "#64748b")
            existing = self._request("POST", "/tags/", json={
                "name": name, "color_hex": color,
            })
        if provider is not None:
            self._tags[name] = str(existing["id"])
        return str(existing["id"])

    def ensure_drill(self, trainer_url: str, name: str, *,
                     known_drill_id: str | None = None,
                     known_drill_name: str | None = None,
                     known_settings_hash: str | None = None,
                     preserve_name: bool = False,
                     inventory: list[dict] | None = None,
                     tags: tuple[str, ...] = ()) -> DrillBinding:
        settings = settings_from_trainer_url(trainer_url)
        fingerprint = settings_hash(settings)
        drill = None
        remote_verified = False
        if known_drill_id:
            # The detail GET currently returns 500, so verify the remote name
            # from the list response.  DB names may already have been migrated;
            # trusting them would leave an older GTOW display name untouched.
            drills = self.list_drills()
            drill = next((item for item in drills
                          if str(item.get("id")) == str(known_drill_id)), None)
            remote_verified = drill is not None
            if drill is None:
                # A paginated-list miss must not create a duplicate.  Keep the
                # bound UUID and PATCH it below to enforce the desired state.
                drill = {
                    "id": str(known_drill_id),
                    "name": str(known_drill_name or ""),
                    "settings": settings,
                }
        if drill is None:
            drill = find_matching_drill(self.list_drills() if inventory is None else inventory, settings)
        wanted_name = preset_name(name)
        existing_tag_ids = [str(tag["id"] if isinstance(tag, dict) else tag)
                            for tag in (drill.get("tags") or [])] if drill else []
        wanted_tags = list(dict.fromkeys([
            *existing_tag_ids, *(self.ensure_tag(tag) for tag in tags),
        ]))
        remote_settings_changed = (
            settings_hash(drill.get("settings")) != fingerprint
            if drill is not None else False)
        bound_settings_changed = bool(
            known_drill_id and known_settings_hash != fingerprint)
        created = False
        if drill is None:
            drill = self._request("POST", "/drills/", json={
                "id": "",
                "name": wanted_name,
                "description": "",
                "favorite": False,
                "settings": settings,
                "tags": wanted_tags,
            })
            created = True
            if inventory is not None:
                inventory.append({**drill, "settings": settings})
        elif (not remote_verified and known_drill_id
              or (not preserve_name and str(drill.get("name") or "") != wanted_name)
              or existing_tag_ids != wanted_tags
              or bound_settings_changed or remote_settings_changed):
            drill_id = str(drill["id"])
            payload = {
                "id": drill_id,
                "name": wanted_name,
                "description": str(drill.get("description") or ""),
                "favorite": bool(drill.get("favorite", False)),
                # Preserve the server's complete settings payload, including
                # empty keys that canonical matching intentionally ignores.
                "settings": (settings if (bound_settings_changed
                                           or remote_settings_changed)
                             else drill.get("settings") or settings),
                "tags": wanted_tags,
            }
            patched = self._request(
                "PATCH", f"/drills/{drill_id}/", json=payload)
            # PATCH responses may omit totals; retain them from the list row.
            drill = {**drill, **(patched or {}), "name": wanted_name}
        return DrillBinding(
            drill_id=str(drill["id"]),
            name=str(drill.get("name") or name),
            settings_hash=fingerprint,
            created=created,
            stats=stats_from_payload(drill),
        )

    def drill_totals(self, drill_id: str) -> DrillStats:
        payload = self._request(
            "GET", f"/practice-hands/totals/?drill={drill_id}")
        return stats_from_payload(payload)

    def _session_rows(self, since: datetime | None) -> list[dict]:
        """Practice sessions, newest first, paged back to ``since``."""
        rows = []
        limit = 100
        for offset in range(0, 1000, limit):
            payload = self._request(
                "GET", f"/sessions/?limit={limit}&offset={offset}"
                "&ordering=-created_at")
            page = payload.get("results", payload if isinstance(payload, list) else [])
            rows.extend(page)
            if len(page) < limit:
                break
            try:
                oldest = _parse_created_at(page[-1]["created_at"])
                if oldest < _align_tz(since, oldest):
                    break
            except (IndexError, KeyError, TypeError, ValueError):
                pass
        return rows

    def attempt_stats(self, drill_id: str,
                      started_at: datetime | None) -> AttemptStats:
        if started_at is None:
            return AttemptStats()
        return _aggregate_attempt(
            self._session_rows(started_at), drill_id, started_at)

    def attempts_by_drill(self, started_ats: dict[str, datetime | None]
                          ) -> dict[str, AttemptStats]:
        """Attempt stats for many bound drills off ONE session read.

        The weekly auto-close checks every bound queue row; asking per drill
        would re-page the same session list once per row.
        """
        wanted = {str(drill): started for drill, started in (started_ats or {}).items()
                  if started is not None}
        if not wanted:
            return {}
        rows = self._session_rows(min(wanted.values()))
        return {drill: _aggregate_attempt(rows, drill, started)
                for drill, started in wanted.items()}


def _parse_created_at(value) -> datetime:
    return datetime.fromisoformat(str(value).replace("Z", "+00:00"))


def _align_tz(value: datetime, reference: datetime) -> datetime:
    """Make a naive timestamp comparable with an API timestamp."""
    if value.tzinfo is None:
        return value.replace(tzinfo=reference.tzinfo)
    return value


def _aggregate_attempt(rows: list[dict], drill_id: str,
                       started_at: datetime) -> AttemptStats:
    """Sessions of one drill created at/after the attempt baseline."""
    selected = []
    for row in rows:
        if str(row.get("drill") or "") != str(drill_id):
            continue
        try:
            created = _parse_created_at(row["created_at"])
        except (KeyError, TypeError, ValueError):
            continue
        if created >= _align_tz(started_at, created):
            selected.append(row)
    hands = sum(int(row.get("total_hands") or 0) for row in selected)
    moves = sum(int(row.get("played_moves_sum") or 0) for row in selected)
    ev_loss = sum(float(row.get("total_ev_loss_sum") or 0.0) for row in selected)
    weighted_score = sum(
        float(row.get("gto_score_avg") or 0.0) * int(row.get("total_hands") or 0)
        for row in selected
    )
    return AttemptStats(
        sessions=len(selected),
        total_hands=hands,
        played_moves=moves,
        gto_score=(weighted_score / hands if hands else 0.0),
        total_ev_loss_bb=ev_loss,
    )


def stats_json(stats: DrillStats) -> dict:
    return asdict(stats)
