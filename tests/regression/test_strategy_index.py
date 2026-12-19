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


def label(article, topics):
    from src.strategy.classifier import Labels

    return Labels("study", [], ["theory"])


def embed(texts):
    return [[1.0, *([0.0] * 511)] for text in texts]


def test_private_search_returns_only_index_and_replaces_stale_content(database):
    from src.strategy.index import Change, Collection, prepare, publish
    from src.strategy.sources import Article

    assert rpc(database, "search_strategy_articles('bubble',5)")["status"] == "empty_index"
    url = "https://upswingpoker.com/strategy-example/"
    article = Article(
        url=url,
        title="Bubble 3-bets",
        author="Ada",
        body=("Risk premium changes. " * 150) + " A private appendix.",
    )

    def provider(texts):
        assert "private appendix" not in str(texts)
        return embed(texts)

    result = Collection({url}, [Change(url, "v1", article)])
    publish(database, "upswing", result, prepare(result, provider, label))
    with database.cursor() as cur:
        cur.execute("set local role service_role")
    answer = rpc(database, "search_strategy_articles('bubble 3bet',5)")
    assert not answer["semantic_available"]
    (hit,) = answer["results"]
    assert hit["url"] == url and hit["author"] == "Ada" and hit["match_type"] == "keyword"
    assert "Risk premium" in hit["excerpt"] and len(hit["excerpt"]) <= 420
    assert "embedding" not in hit and "text" not in hit and "private appendix" not in str(hit)
    assert rpc(database, "search_strategy_articles('abc',9)")["status"] == "invalid_input"
    with database.cursor() as cur:
        cur.execute("reset role")
    revised = Article(url=url, author="Ada", title="Revised", body="Single paragraph.")
    result = Collection({url}, [Change(url, "v2", revised)])
    publish(database, "upswing", result, prepare(result, embed, label))
    assert rpc(database, "search_strategy_articles('bubble',5)")["status"] == "no_results"


@pytest.mark.parametrize("role", ["anon", "authenticated"])
def test_no_direct_client_permissions(database, role):
    with database.cursor() as cur:
        cur.execute(
            "select has_table_privilege(%s, 'strategy_articles', 'SELECT'),"
            "has_function_privilege(%s, 'search_strategy_articles(text,integer,text,real[],text[],text)', 'EXECUTE'),"
            "to_regprocedure('read_strategy_article(integer,integer)') is not null",
            (role, role),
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
    refresh(lambda: nullcontext(database), source, "gtowizard", embed=embed, classifier=label)
    source.calls.clear()
    source.updated_at[urls[1]] = "2"
    result = refresh(
        lambda: nullcontext(database), source, "gtowizard", embed=embed, classifier=label
    )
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


def test_semantic_and_keyword_matches_respect_format_before_ranking(database):
    from src.strategy.index import Change, Collection, prepare, publish
    from src.strategy.sources import Article

    def change(slug, tags):
        url = f"https://upswingpoker.com/{slug}/"
        return Change(
            url,
            "v1",
            Article(
                title="Range" if slug == "first" else "Study",
                url=url,
                author="Ada",
                body="Example range.",
                tags=tags,
            ),
        )

    changes = [change("first", ("CASH",)), change("second", ("MTT", "ICM")), change("third", ())]
    result = Collection({c.origin for c in changes}, changes)
    x, y = embed(["test"])[0], [0.0, 1.0] + [0.0] * 510
    publish(database, "upswing", result, prepare(result, lambda _: [x, y, y], label))
    (hit,) = rpc(database, "search_strategy_articles('range',1,'mtt')")["results"]
    assert hit["url"] == changes[1].origin and hit["tags"] == ["MTT", "ICM"]
    assert hit["formats"] == ["mtt"] and hit["format_basis"] == "tags"
    response = rpc(database, "search_strategy_articles('泡沫期',3,'mtt',%s::real[])", y)
    assert response["semantic_available"]
    (semantic,) = response["results"]
    assert semantic["match_type"] == "semantic" and semantic["url"] == changes[1].origin
    assert not rpc(database, "search_strategy_articles('泡沫期',3,'cash',%s::real[])", y)["results"]
    assert (
        rpc(database, "search_strategy_articles('range',1,'cash',%s::real[])", x)["results"][0][
            "match_type"
        ]
        == "hybrid"
    )
    assert len(rpc(database, "search_strategy_articles('range',5)")["results"]) == 3
    assert rpc(database, "search_strategy_articles('range',5,'bad')")["status"] == "invalid_input"


def test_format_specific_reference_wins_tie_over_cross_format(database):
    from src.strategy.index import Change, Collection, prepare, publish
    from src.strategy.sources import Article

    changes = []
    for slug, tags in (("mixed", ("CASH", "MTT")), ("specialist", ("MTT",))):
        url = f"https://blog.gtowizard.com/{slug}/"
        changes.append(Change(url, "1", Article(url, "Defending", "Against probes", tags=tags)))
    result = Collection({c.origin for c in changes}, changes)
    publish(database, "gtowizard", result, prepare(result, embed, label))
    hits = rpc(database, "search_strategy_articles('probes',2,'mtt')")["results"]
    assert [h["formats"] for h in hits] == [["mtt"], ["cash", "mtt"]]


def test_tag_filters_require_every_tag_and_filter_source_before_ranking(database):
    from src.strategy.classifier import Labels
    from src.strategy.index import Change, Collection, prepare, publish
    from src.strategy.sources import Article

    response = rpc(database, "search_strategy_articles('', 5, null, null, array['pko'], 'bbz')")
    assert response["status"] == "empty_index"
    for site, domain, tags in (
        ("pokercoaching", "pokercoaching.com/blog", ["pko", "bubble"]),
        ("bbz", "bbzpoker.com", ["pko", "bubble"]),
        ("bbz", "bbzpoker.com", ["pko"]),
    ):
        url = "https://" + domain + "/lesson" + str(len(tags)) + "/"
        article = Article(
            url,
            "Progressive knockout bubble strategy" if "bubble" in tags else "PKO opening ranges",
            "",
            tags=("Tournaments",),
            published_at="2026-02-17",
            link_only=True,
        )
        change = Change(url, "v1", article)
        result = Collection({url, "https://bbzpoker.com/lesson2/"}, [change])
        rows = prepare(result, embed, lambda *_: Labels("study", ["cash"], tags))
        publish(database, site, result, rows)

    filters = "array['bubble','pko'],'bbz'"
    reply = rpc(database, f"search_strategy_articles('', 5, 'mtt', null, {filters})")
    (hit,) = reply["results"]
    assert hit["source"] == "bbz" and hit["url"].endswith("/lesson2/")
    assert hit["study_tags"] == ["pko", "bubble"] and hit["tags"] == ["Tournaments"]
    assert hit["published_at"] == "2026-02-17" and hit["classifier"] == "gpt-6-luna/high"
    assert hit["match_type"] == "tags" and hit["link_only"] and not hit["excerpt"]
    assert hit["title_basis"] == "publisher"
    assert rpc(database, f"search_strategy_articles('pko',1,'mtt',null,{filters})")["results"]
    assert not rpc(database, f"search_strategy_articles('bubble',1,'cash',null,{filters})")[
        "results"
    ]
    for invalid in (
        "'',1",
        "'',1,null,null,array[]::text[]",
        "'',1,null,null,array_fill('foo'::text,array[7])",
    ):
        assert rpc(database, f"search_strategy_articles({invalid})")["status"] == "invalid_input"


def test_incomplete_model_response_preserves_previous_version_and_retries(database):
    from src.strategy.index import refresh
    from src.strategy.classifier import Labels
    from src.strategy.sources import Article

    urls = ["https://www.pokercode.com/blog/" + key for key in ("first", "second", "ad")]

    class Source:
        updated_at = dict.fromkeys(urls, "v1")

        def discover(self, site):
            return urls

        def fetch(self, url):
            return Article(url, "Approaching the money", "", link_only=True)

    calls = []
    source = Source()

    def classify(a, topics):
        calls.append(a.url)
        if a.url == urls[0] and source.updated_at[a.url] == "v2":
            raise ValueError("truncated")
        if a.url == urls[-1]:
            return Labels("promotion", [], [])
        return Labels("study", ["mtt"], ["bubble"])

    def sync():
        return refresh(
            lambda: nullcontext(database), source, "pokercode", embed=embed, classifier=classify
        )

    sync()
    assert set(calls) == set(urls)
    calls.clear()
    source.updated_at[urls[0]] = "v2"
    assert sync().failed == [urls[0]]
    assert calls == urls[:1] and source.previous == set(urls)
    assert rpc(database, "count(*) from strategy_articles where revision='v1'") == 3
    assert (
        rpc(database, "count(*) from strategy_articles where title='' and embedding is null") == 1
    )
    response = rpc(database, "search_strategy_articles('', 5,'mtt', null, array['bubble'])")
    assert {hit["url"] for hit in response["results"]} == set(urls[:2])
    assert all(hit["format_basis"] == "model" for hit in response["results"])
    assert all(hit["title_basis"] == "url" for hit in response["results"])
