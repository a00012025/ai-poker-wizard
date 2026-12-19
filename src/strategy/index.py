"""Prepare a source refresh offline and publish its changed articles atomically."""

from __future__ import annotations

import logging
import re
from dataclasses import dataclass, field
from typing import TYPE_CHECKING

from psycopg2.extras import execute_values
from requests import RequestException

if TYPE_CHECKING:
    from src.strategy.sources import Article, Sources


def announcement(title: str) -> bool:
    """Catch untagged news, results and promotions inside strategy categories."""
    return bool(
        re.search(
            r"\b(?:announc(?:ing|ement|es?)|patch notes|press release|product update|"
            r"poker news|grudge match rules|challenge faq|bankroll challenge goal|"
            r"black friday|cyber monday|giveaway|sneak peek|launching on|now available|"
            r"new(?: \w+){0,3} module|lab module|in-depth module|bonus content month|"
            r"joins? (?:the )?(?:team )?upswing|on team upswing|acquires upswing|"
            r"new poker strategy advisor|newest world-class coach|adds bonus|"
            r"where to register|free entry|win a free|save up to|introducing tracks|"
            r"training course is made for you|take a tour of|launch pad course|"
            r"crushes poker series|wins (?:wpt|record-setting)|wins \$\d+K .* event)\b",
            title,
            re.I,
        )
    )


def sections(body: str) -> list[str]:
    """Prefer paragraph and word boundaries, even for long unbroken text."""
    chunks = []
    body = body.strip()
    if not body:
        raise ValueError("Empty strategy article")
    while len(body) > 2400:
        cut = body.rfind("\n", 1200, 2401)
        if cut < 0:
            cut = body.rfind(" ", 1200, 2401)
        if cut < 0:
            cut = 2400
        chunks.append(body[:cut].rstrip())
        body = body[cut:].lstrip()
    if body:
        chunks.append(body)
    return chunks


@dataclass
class Change:
    origin: str
    revision: str | None
    article: Article | None


@dataclass
class Collection:
    discovered: set[str]
    changes: list[Change] = field(default_factory=list)
    failed: list[str] = field(default_factory=list)


def collect(source: Sources, site: str, previous: dict[str, str | None]) -> Collection:
    urls = dict.fromkeys(source.discover(site))
    if not urls or len(urls) < len(previous) * 0.9:
        raise ValueError(f"Unexpected index size for {site}: {len(urls)} vs {len(previous)}")
    result = Collection(set(urls))
    for url in urls:
        revision = source.updated_at.get(url)
        if revision and previous.get(url) == revision:
            continue
        try:
            article = source.fetch(url)
            if article and announcement(article.title):
                article = None
            result.changes.append(Change(url, revision, article))
        except (RequestException, ValueError, RuntimeError) as exc:
            logging.warning("Unable to read %s (%s)", url, type(exc).__name__)
            result.failed.append(url)
    return result


def revisions(db, site: str) -> dict[str, str | None]:
    with db.cursor() as cur:
        cur.execute("select url, revision from strategy_articles where source=%s", (site,))
        return dict(cur.fetchall())


def publish(db, site: str, result: Collection):
    """Replace all sections of each changed article in the caller's transaction."""
    with db.cursor() as cur:
        if not result.failed and result.discovered:
            cur.execute(
                "delete from strategy_articles where source=%s and not (url=any(%s))",
                (site, list(result.discovered)),
            )
        if not result.changes:
            return
        rows = []
        for change in result.changes:
            article = change.article
            rows.append(
                (
                    site,
                    change.origin,
                    article.title if article else "",
                    article.author if article else "",
                    change.revision,
                    article is None,
                )
            )
        ids = dict(
            execute_values(
                cur,
                """
            insert into strategy_articles (source,url,title,author,revision,excluded)
            values %s on conflict (url) do update set
            title=excluded.title, author=excluded.author,
            revision=excluded.revision, excluded=excluded.excluded, indexed_at=now()
            returning url,id
        """,
                rows,
                fetch=True,
            )
        )
        cur.execute("delete from strategy_sections where article_id=any(%s)", (list(ids.values()),))
        execute_values(
            cur,
            """
            insert into strategy_sections (article_id, section, body, document)
            select v.id, v.n, v.body,
                setweight(to_tsvector('english', strategy_terms(v.title)), 'A') ||
                to_tsvector('english', strategy_terms(v.body))
            from (values %s) v(id,n,body,title)
        """,
            (
                (ids[change.origin], n, chunk, change.article.title)
                for change in result.changes
                if change.article
                for n, chunk in enumerate(sections(change.article.body))
            ),
        )


def refresh(connect, source: Sources, site: str, *, rebuild=False) -> Collection:
    # Do not hold a database connection during the network crawl.
    with connect() as db, db:
        previous = revisions(db, site)
    result = collect(source, site, dict.fromkeys(previous) if rebuild else previous)
    with connect() as db, db:
        with db.cursor() as cur:
            cur.execute("select pg_advisory_xact_lock(hashtext(%s))", ("strategy:" + site,))
        if previous != revisions(db, site):
            raise RuntimeError(f"Concurrent {site} refresh, retry with fresh revisions")
        publish(db, site, result)
    return result
