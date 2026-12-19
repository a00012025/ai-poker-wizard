"""Prepare a source refresh offline and publish its changed articles atomically."""

from __future__ import annotations

import logging
import re
from dataclasses import dataclass, field

from psycopg2.extras import execute_values
from requests import RequestException

from src.strategy.embeddings import embed_texts
from src.strategy.sources import Article, Sources
from src.strategy.topics import derived_tags


def announcement(title: str, intro: str = "") -> bool:
    """Catch untagged news, results and promotions inside strategy categories."""
    return bool(
        re.search(
            r"\b(?:announc(?:ing|ement|es?)|patch notes|press release|product update|"
            r"become co-owners|poker news|grudge match rules|challenge faq|bankroll challenge goal|"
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
        or re.search(
            r"\b(?:launches on|compete for a .{1,20} prize pool|"
            r"upcoming .{1,45} match between|now available to .{1,24} members)\b",
            intro[:300],
            re.I,
        )
    )


_CASH = re.compile(r"\bcash(?: |-)(?:games?|tables?)\b|\bring games?\b", re.I)
_MTT = re.compile(
    r"\b(?:mtts?|multi[- ]table tournaments?|tournaments?|pkos?|mystery bounty|final tables?)\b", re.I
)
_OTHER = re.compile(r"\b(?:spin(?:s| & go)?|sit[- ](?:&|and|n)[- ]go|sngs?)\b", re.I)


def game_formats(article: Article) -> tuple[list[str], str]:
    """Never infer a cash game by default, or an MTT from ICM alone."""
    labels = " ".join(article.tags)
    native = []
    if _CASH.search(labels) or "cash" in {tag.lower() for tag in article.tags}:
        native.append("cash")
    if _MTT.search(labels):
        native.append("mtt")
    if native:
        return native, "tags"
    if _OTHER.search(labels + " " + article.title):
        return [], "unknown"
    rules = (("cash", _CASH), ("mtt", _MTT))
    by_title = [name for name, rule in rules if rule.search(article.title)]
    if by_title:
        return by_title, "title"
    counts = {name: len(rule.findall(article.body[:1800])) for name, rule in rules}
    if sum(n > 0 for n in counts.values()) == 1 and max(counts.values()) >= 2:
        return [max(counts, key=counts.get)], "body"
    return [], "unknown"


def excerpt(body: str) -> str:
    text = " ".join(body.split())
    if len(text) <= 420:
        return text
    sentence = text.rfind(". ", 220, 419)
    if sentence >= 0:
        return text[: sentence + 1]
    return text[:419].rsplit(" ", 1)[0] + "…"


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
            if article and announcement(article.title, article.body):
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


def prepare(result: Collection, embed) -> list[tuple]:
    """Pass only short public index entries to the embedding provider and database."""
    rows, inputs = [], []
    for change in result.changes:
        article = change.article
        if article is None:
            rows.append((change.origin, change.revision, "", "", "", [], [], [], "unknown"))
            continue
        formats, basis = game_formats(article)
        topics = derived_tags(article)
        intro = excerpt(article.body)
        tags = list(article.tags)
        rows.append(
            (
                change.origin,
                change.revision,
                article.title,
                article.author,
                intro,
                tags,
                topics,
                formats,
                basis,
            )
        )
        labels = ", ".join(tags + topics + formats)
        inputs.append(f"{article.title}\n{labels}\n{intro}")
    vectors = iter(embed(inputs) if inputs else [])
    return [(*row, next(vectors) if row[2] else None) for row in rows]


def publish(db, site: str, result: Collection, rows: list[tuple]):
    with db.cursor() as cur:
        if not result.failed and result.discovered:
            cur.execute(
                "delete from strategy_articles where source=%s and not (url=any(%s))",
                (site, list(result.discovered)),
            )
        execute_values(
            cur,
            """
            insert into strategy_articles (
                source,url,revision,title,author,excerpt,tags,derived_tags,formats,format_basis,embedding
            ) values %s
            on conflict (url) do update set
                title=excluded.title, author=excluded.author, revision=excluded.revision,
                excerpt=excluded.excerpt, tags=excluded.tags, derived_tags=excluded.derived_tags,
                formats=excluded.formats, format_basis=excluded.format_basis,
                embedding=excluded.embedding, indexed_at=now()
            """,
            ((site, *row) for row in rows),
        )


def refresh(connect, source: Sources, site: str, *, rebuild=False, embed=embed_texts) -> Collection:
    # Do not hold a database connection during the network crawl.
    with connect() as db, db:
        previous = revisions(db, site)
    result = collect(source, site, dict.fromkeys(previous) if rebuild else previous)
    rows = prepare(result, embed)
    with connect() as db, db:
        with db.cursor() as cur:
            cur.execute("select pg_advisory_xact_lock(hashtext(%s))", ("strategy:" + site,))
        if previous != revisions(db, site):
            raise RuntimeError(f"Concurrent {site} refresh, retry with fresh revisions")
        publish(db, site, result, rows)
    return result
