"""Offline sessions and disposable local PostgreSQL scenarios."""

from unittest.mock import Mock

import pytest


@pytest.fixture
def offline_session(monkeypatch):
    from src.poker_session import PokerSession

    monkeypatch.setenv("OPENAI_API_KEY", "offline")
    monkeypatch.setattr("openai.AsyncOpenAI", Mock(return_value=object()))
    return PokerSession()


@pytest.fixture(scope="session")
def postgres():
    yield from _postgres_server(image="postgres:12")


@pytest.fixture
def fresh_postgres():
    """Migration replay commits transactions and needs a dedicated cluster."""
    yield from _postgres_server()


@pytest.fixture(scope="module")
def postgres_dsn():
    """Disposable database for migration tests using the Supabase CLI."""
    yield from _postgres_server(dsn_only=True)


def _postgres_server(*, image="pgvector/pgvector:0.8.0-pg17", dsn_only=False):
    """Share one local server, with a new connection per scenario and temporary tables."""
    import asyncio
    import shutil
    import subprocess
    import uuid

    import asyncpg

    if not shutil.which('docker') or subprocess.run(
            ['docker', 'image', 'inspect', image], capture_output=True).returncode:
        pytest.skip(f"local {image} Docker image unavailable")
    name = 'ledger-test-' + uuid.uuid4().hex[:12]
    subprocess.run(['docker','run','-d','--rm','--name',name,
                    '-e','POSTGRES_HOST_AUTH_METHOD=trust','-p','127.0.0.1::5432',image],
                   check=True,capture_output=True)
    port = subprocess.check_output(['docker','port',name,'5432'],text=True).strip().rsplit(':',1)[1]
    dsn = f"postgresql://postgres@127.0.0.1:{port}/postgres"

    async def check(scenario):
        for attempt in range(60):
            try:
                conn = await asyncpg.connect(dsn)
                break
            except (OSError, asyncpg.PostgresError):
                if attempt == 59:
                    raise
                await asyncio.sleep(.25)
        try:
            await scenario(conn)
        finally:
            await conn.close()

    try:
        if dsn_only:
            asyncio.run(check(lambda conn: conn.execute("SELECT 1")))
            yield dsn
        else:
            yield lambda scenario: asyncio.run(check(scenario))
    finally:
        subprocess.run(["docker", "rm", "-f", name], check=True, capture_output=True)


@pytest.fixture
def offline_credentials(monkeypatch):
    from types import SimpleNamespace

    def lookup(user_id, *, fallback_refresh):
        return SimpleNamespace(access_token=f"access:{user_id}:{fallback_refresh}", client_id="offline")

    monkeypatch.setattr("src.gtow.credentials.get_user_credentials", lookup)
