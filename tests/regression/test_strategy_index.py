"""Run the actual migration against an isolated, disposable PostgreSQL server."""

import os
from contextlib import closing, nullcontext
import shutil
import subprocess
from pathlib import Path

import psycopg2
import pytest

pytestmark = pytest.mark.integration


@pytest.fixture(scope="module")
def migrated(postgres_dsn, tmp_path_factory):
    if not shutil.which("supabase"):
        pytest.skip("Requires Supabase CLI to install the isolated migration")
    root = tmp_path_factory.mktemp("strategy")
    directory = root / "supabase/migrations"
    directory.mkdir(parents=True)
    (directory / "20260101000000_roles.sql").write_text(
        "create role anon; create role authenticated; create role service_role bypassrls;"
    )
    for migration in Path("supabase/migrations").glob("*_strategy_articles.sql"):
        shutil.copy(migration, directory)
    subprocess.run(
        ["supabase", "db", "push", "--db-url", postgres_dsn, "--yes"],
        cwd=root,
        check=True,
        env={**os.environ, "PGSSLMODE": "disable"},
    )
    return postgres_dsn


@pytest.fixture
def database(migrated):
    with closing(psycopg2.connect(migrated)) as conn:
        with conn, conn.cursor() as cur:
            cur.execute("delete from strategy_articles")
        yield conn


def rpc(db, sql, *args):
    with db.cursor() as cur:
        cur.execute("select " + sql, args)
        return cur.fetchone()[0]


def test_private_search_read_and_atomic_replacement(database):
    assert rpc(database, "search_strategy_articles('bubble',5)")["status"] == "empty_index"
    from src.strategy.index import Change, Collection, publish
    from src.strategy.sources import Article

    url = "https://upswingpoker.com/strategy-example/"
    article = Article(
        url=url,
        title="Bubble 3-bets",
        author="Ada",
        body=("Risk premium changes. " * 150) + "\nA rare blocker example.",
    )
    publish(database, "upswing", Collection({url}, [Change(url, "v1", article)]))
    with database.cursor() as cur:
        cur.execute("set local role service_role")
    hits = rpc(database, "search_strategy_articles('bubble 3bet',5)")["results"]
    assert len(hits) == 1
    assert hits[0]["url"] == url and hits[0]["author"] == "Ada"
    first = hits[0]["article_id"]
    (hit,) = rpc(database, "search_strategy_articles('blockers',5)")["results"]
    assert hit["section"] > 0
    part = rpc(database, "read_strategy_article(%s,%s)", first, hit["section"])
    assert part["url"] == url and "rare blocker" in part["text"] and part["next_section"] is None
    assert rpc(database, "read_strategy_article(%s,0)", first)["next_section"] == 1
    assert rpc(database, "read_strategy_article(%s,99)", first)["status"] == "not_found"
    assert rpc(database, "search_strategy_articles('abc',9)")["status"] == "invalid_input"
    with database.cursor() as cur:
        cur.execute("reset role")
    revised = Article(url=url, author="Ada", title="Revised", body="Single paragraph.")
    publish(database, "upswing", Collection({url}, [Change(url, "v2", revised)]))
    assert rpc(database, "search_strategy_articles('blockers',5)")["status"] == "no_results"
    assert rpc(database, "read_strategy_article(%s,0)", first)["title"] == "Revised"
    assert rpc(database, "read_strategy_article(%s,1)", first)["status"] == "not_found"


@pytest.mark.parametrize("role", ["anon", "authenticated"])
def test_no_direct_client_permissions(database, role):
    with database.cursor() as cur:
        cur.execute(
            "select has_table_privilege(%s, 'strategy_sections', 'SELECT'),"
            "has_function_privilege(%s, 'search_strategy_articles(text,integer)', 'EXECUTE'),"
            "has_function_privilege(%s, 'read_strategy_article(integer,integer)', 'EXECUTE')",
            (role, role, role),
        )
        assert cur.fetchone() == (False, False, False)


def test_sync_only_fetches_changes_and_preserves_last_good_version(database):
    from src.strategy.index import refresh
    from src.strategy.sources import Article

    urls = ["https://blog.gtowizard.com/" + slug + "/" for slug in ("first", "second")]

    class Source:
        updated_at = dict.fromkeys(urls, "1")
        calls = []

        def discover(self, site):
            return urls

        def fetch(self, url):
            self.calls.append(url)
            if self.updated_at[url] == "2":
                raise ValueError("Broken layout")
            return Article(url=url, title="Turn probes", body="An example", author="Ada")

    source = Source()
    refresh(lambda: nullcontext(database), source, "gtowizard")
    source.calls.clear()
    source.updated_at[urls[1]] = "2"
    result = refresh(lambda: nullcontext(database), source, "gtowizard")
    assert source.calls == [urls[1]] and result.failed == [urls[1]]
    assert {
        hit["url"] for hit in rpc(database, "search_strategy_articles('probe',5)")["results"]
    } == set(urls)


@pytest.mark.parametrize(
    "phrase,keyword",
    [
        ("3-betting", "3bet"),
        ("C bets", "c-bet"),
        ("Check-raising", "checkraise"),
        ("Node locking", "nodelocking"),
        ("Pre-flop", "preflop"),
    ],
)
def test_poker_spellings_match_in_search(database, phrase, keyword):
    assert rpc(database, "strategy_terms(%s) = strategy_terms(%s)", phrase, keyword)
