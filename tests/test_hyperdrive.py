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


def test_probe_is_removed_even_on_failure(monkeypatch, tmp_path):
    import httpx
    import time
    import subprocess
    monkeypatch.setattr(time, 'sleep', lambda _: None)
    monkeypatch.setattr(subprocess,'check_output',lambda *a, **kw:b'bundle')
    removed = []
    def send(self, request, **kw):
        if request.url.host == 'api.cloudflare.com':
            assert request.headers['Authorization']=='Bearer deployment'
            if request.method=='DELETE':
                removed.append(request.url.path)
            return httpx.Response(200, json={'result':{'subdomain':'fixture'}},request=request)
        assert request.url.host.endswith('.fixture.workers.dev')
        assert request.headers['Authorization']!='Bearer deployment'
        return httpx.Response(503,request=request)
    monkeypatch.setattr(httpx.Client,'send',send)
    with pytest.raises(RuntimeError,match='transaction check'):
        hyperdrive.verify('https://api.cloudflare.com',{'Authorization':'Bearer deployment'},'id',tmp_path)
    assert len(removed)==1
