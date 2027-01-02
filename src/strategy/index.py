"""Prepare a source refresh offline and publish its changed articles atomically."""

from __future__ import annotations

import logging
import re
from concurrent.futures import ThreadPoolExecutor
from dataclasses import dataclass, field, replace
from functools import partial
from threading import Event
from typing import NamedTuple

from psycopg2.extras import execute_values
from requests import RequestException

from src.strategy.classifier import CLASSIFIER, Labels, classify, confirmed_tags
from src.strategy.embeddings import embed_texts
from src.strategy.provider import ProviderUnavailable
from src.strategy.sources import Article, Sources
from src.strategy.topics import derived_tags, mentioned_tags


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
            r"what['’]s inside .{1,70}(?:course|bundle)|top gto wizard features|"
            r"unwrapping .{1,50} hidden gems for 20\d\d|"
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
    r"\b(?:mtts?|multi[- ]table tournaments?|tournaments?|pkos?|mystery bounty|final tables?|wsop main event|satellites?)\b",
    re.I,
)


def _single_table(article: Article) -> bool:
    labels = " ".join([article.title, *article.tags])
    return bool(re.search(r"\bspins?\b", labels, re.I) or "sit-and-go" in mentioned_tags(labels))


def game_formats(article: Article) -> tuple[list[str], str]:
    """Never infer a cash game by default, or an MTT from ICM alone."""
    labels = " ".join(article.tags)
    native = []
    live_blinds = any(
        re.fullmatch(r"\d+-\d+", tag) for tag in article.tags
    ) and article.url.startswith("https://crushlivepoker.com/articles/")
    if live_blinds or _CASH.search(labels) or "cash" in {tag.lower() for tag in article.tags}:
        native.append("cash")
    if _MTT.search(labels):
        native.append("mtt")
    if (
        _single_table(article)
        and "cash" not in native
        and not re.search(r"\b(?:mtts?|multi[- ]table)\b", article.title + " " + labels, re.I)
    ):
        # Broad publisher categories such as "Tournaments" also include SNGs.
        return [], "unknown"
    if native:
        return native, "tags"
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
    indexed: int = 0
    excluded: int = 0


def collect(source: Sources, site: str, previous: dict[str, str | None]) -> Collection:
    source.previous = set(previous)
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
        # Pre-migration entries have no classifier. Revisit those once without
        # discarding their old snapshot before a successful classification.
        cur.execute(
            """select url, case when embedding is null or classifier=%s then revision end
               from strategy_articles where source=%s""",
            (CLASSIFIER, site),
        )
        return dict(cur.fetchall())


class IndexRow(NamedTuple):
    url: str
    revision: str | None
    title: str
    author: str
    excerpt: str
    tags: list[str]
    topics: list[str]
    formats: list[str]
    basis: str
    study_tags: list[str]
    classifier: str | None = None
    published_at: str | None = None
    link_only: bool = False

    @property
    def embedding_text(self):
        labels = ", ".join(dict.fromkeys(self.tags + self.topics + self.formats + self.study_tags))
        return f"{self.title}\n{labels}\n{self.excerpt}"


def index_row(
    change: Change, topics: list[str], formats: list[str], basis: str, labels: Labels | None
) -> IndexRow:
    article = change.article
    if not article or not labels or labels.category != "study":
        return IndexRow(change.origin, change.revision, "", "", "", [], [], [], "unknown", [])
    if labels.formats and not _single_table(article):
        # Keep native tags verbatim, but handle e.g. a WSOP Main Event quiz
        # incorrectly filed as Cash Games by its publisher.
        if not formats:
            formats, basis = labels.formats, "model"
        elif formats != labels.formats and basis == "tags":
            title_formats, title_basis = game_formats(replace(article, tags=(), body=""))
            if title_formats == labels.formats:
                formats, basis = title_formats, title_basis
    tags = confirmed_tags(article, topics, labels.tags)
    return IndexRow(
        change.origin,
        change.revision,
        article.title,
        article.author,
        "" if article.link_only else excerpt(article.body),
        list(article.tags),
        topics,
        formats,
        basis,
        tags,
        CLASSIFIER,
        article.published_at or None,
        article.link_only,
    )


def embed_rows(rows: list[IndexRow], embed) -> list[tuple]:
    inputs = [row.embedding_text for row in rows if row.title]
    vectors = iter(embed(inputs) if inputs else [])
    return [(*row, next(vectors) if row.title else None) for row in rows]


def review_passage(article: Article, topics: list[str]) -> str:
    """An intro can announce a feature before the actual strategy lesson."""
    if article.link_only or len(article.body) <= 420:
        return ""
    labels = " ".join((article.title, *article.tags))
    if not (
        topics
        or mentioned_tags(labels)
        or re.search(r"\b(?:analysis|how to|mistakes)\b", labels, re.I)
    ):
        return ""
    sections = [line for line in article.body[420:].splitlines() if len(line) > 40]

    def score(line):
        return len(mentioned_tags(line)) + len(
            set(
                re.findall(
                    r"\b(?:fold|bet|rais[e]?|check|call|range|flop|turn|river|bluff|icm|ev|equity|frequency)(?:s|t?ing|ed)?\b",
                    line.lower(),
                )
            )
        )

    # Avoid selecting another call to action or the identical introductory hook.
    lesson = max(sections, key=score, default="")
    return excerpt(lesson) if lesson and score(lesson) >= 2 else ""


def prepare(result: Collection, embed, classifier) -> list[tuple]:
    """Classify changed entries independently. A failure must not become an exclusion."""

    unavailable = Event()

    def process(change: Change):
        if unavailable.is_set():
            return None
        article = change.article
        if not article:
            return index_row(change, [], [], "unknown", None)
        formats, basis = game_formats(article)
        topics = derived_tags(article)
        brief = replace(article, body="" if article.link_only else excerpt(article.body))
        try:
            labels = classifier(brief, topics)
            if labels.category != "study" and (passage := review_passage(article, topics)):
                brief = replace(brief, body=passage)
                labels = classifier(brief, topics)
        except ProviderUnavailable:
            unavailable.set()
            raise
        except (RequestException, RuntimeError, ValueError) as exc:
            logging.warning("Unable to classify %s (%s)", change.origin, type(exc).__name__)
            return None
        return index_row(replace(change, article=brief), topics, formats, basis, labels)

    rows = []
    with ThreadPoolExecutor(max_workers=8) as workers:
        for change, row in zip(result.changes, workers.map(process, result.changes), strict=True):
            if row is None:
                result.failed.append(change.origin)
                continue
            rows.append(row)
    result.indexed = sum(bool(row.title) for row in rows)
    result.excluded = len(rows) - result.indexed
    return embed_rows(rows, embed)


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
                source,url,revision,title,author,excerpt,tags,derived_tags,formats,format_basis,
                study_tags,classifier,published_at,link_only,embedding
            ) values %s
            on conflict (url) do update set
                title=excluded.title, author=excluded.author, revision=excluded.revision,
                excerpt=excluded.excerpt, tags=excluded.tags, derived_tags=excluded.derived_tags,
                formats=excluded.formats, format_basis=excluded.format_basis,
                study_tags=excluded.study_tags, classifier=excluded.classifier,
                published_at=excluded.published_at, link_only=excluded.link_only,
                embedding=excluded.embedding, indexed_at=now()
            """,
            ((site, *row) for row in rows),
        )


def refresh(
    connect,
    source: Sources,
    site: str,
    *,
    rebuild=False,
    embed=partial(embed_texts, retries=2),
    classifier=classify,
) -> Collection:
    # Do not hold a database connection during the network crawl.
    with connect() as db, db:
        previous = revisions(db, site)
    result = collect(source, site, dict.fromkeys(previous) if rebuild else previous)
    rows = prepare(result, embed, classifier)
    with connect() as db, db:
        with db.cursor() as cur:
            cur.execute("select pg_advisory_xact_lock(hashtext(%s))", ("strategy:" + site,))
        if previous != revisions(db, site):
            raise RuntimeError(f"Concurrent {site} refresh, retry with fresh revisions")
        publish(db, site, result, rows)
    return result
