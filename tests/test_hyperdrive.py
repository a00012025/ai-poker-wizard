import pytest

from scripts import hyperdrive


def test_direct_connection_preserves_encoded_password_but_not_pooler():
    dsn='postgresql://postgres.example:x%40z%3F%23@aws-0-ap-southeast-1.pooler.supabase.com:6543/postgres'
    payload=hyperdrive.config(dsn,'example')
    assert payload['origin']==dict(host='db.example.supabase.co',port=5432,
        database='postgres',scheme='postgres',user='postgres',password='x@z?#')
    assert payload['caching']['disabled']
    assert payload['mtls']['sslmode']=='require'
    with pytest.raises(ValueError):
        hyperdrive.config(dsn,'other')


def test_existing_configuration_must_match_destination_and_disable_cache():
    expected=hyperdrive.config('postgres://postgres:fixture@db.example.supabase.co:5432/postgres','example')
    existing={**expected,'origin':dict(expected['origin']),'id':'binding-id'}
    del existing['origin']['password']
    assert hyperdrive.existing([existing],expected)=='binding-id'
    assert hyperdrive.existing([],expected) is None
    for wrong in [dict(existing, caching={'disabled':False}),
                  dict(existing, origin={**existing['origin'],'host':'other.example.com'})]:
        with pytest.raises(RuntimeError):
            hyperdrive.existing([wrong],expected)


@pytest.mark.parametrize("ready_after,status,body,success", [
    pytest.param(0, 200, "OK", True, id="immediate"),
    pytest.param(109, 200, "OK", True, id="late-workers-dev-route"),
    pytest.param(None, 404, "Page not found", False, id="never-published"),
    pytest.param(0, 503, "", False, id="transaction-failure"),
    pytest.param(0, None, "", False, id="transport-failure"),
    pytest.param(0, 200, "not the probe", False, id="unexpected-body"),
])
def test_probe_waits_for_route_and_always_removes_worker(
    monkeypatch, tmp_path, ready_after, status, body, success,
):
    import httpx
    import subprocess
    import time
    from contextlib import nullcontext

    elapsed = 0
    removed = []
    attempts = []

    def sleep(seconds):
        nonlocal elapsed
        elapsed += seconds

    def send(self, request, **kw):
        if request.url.host == 'api.cloudflare.com':
            assert request.headers['Authorization'] == 'Bearer deployment'
            if request.method == 'DELETE':
                removed.append(request.url.path)
            return httpx.Response(200, json={'result': {'subdomain': 'fixture'}}, request=request)
        assert request.url.host.endswith('.fixture.workers.dev')
        assert request.headers['Authorization'] != 'Bearer deployment'
        attempts.append(elapsed)
        if ready_after is None or elapsed < ready_after:
            return httpx.Response(404, request=request)
        if status is None:
            raise httpx.ConnectError("connection failed", request=request)
        return httpx.Response(status, text=body, request=request)

    monkeypatch.setattr(time, 'sleep', sleep)
    monkeypatch.setattr(time, 'monotonic', lambda: elapsed)
    monkeypatch.setattr(subprocess, 'check_output', lambda *a, **kw: b'bundle')
    monkeypatch.setattr(httpx.Client, 'send', send)
    with nullcontext() if success else pytest.raises(RuntimeError, match='transaction check'):
        hyperdrive.verify('https://api.cloudflare.com', {'Authorization': 'Bearer deployment'}, 'id', tmp_path)
    assert len(removed) == 1
    assert attempts[0] == 0
    if ready_after is None:
        assert elapsed == 120
    elif not success:
        assert len(attempts) == 3
