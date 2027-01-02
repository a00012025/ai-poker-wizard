"""The index uses only public link records, never an article or archived copy."""

import json
from urllib.parse import parse_qs, urlsplit

import pytest
import requests

from src.strategy.sources import Sources

BLOG = "https://www.pokercode.com/blog/"
LEARN = "https://www.pokerstars.com/poker/learn/strategies/"


def _response(data):
    response = requests.Response()
    response.status_code = 200
    response._content = json.dumps(data).encode()
    return response


class _Archive:
    def __init__(self, prefix, rows):
        self.prefix = prefix
        self.rows = rows

    def get(self, url, **kwargs):
        parts = urlsplit(url)
        assert parts.netloc == "web.archive.org"
        assert not kwargs["allow_redirects"]
        if parts.path == "/robots.txt":
            return _response("")
        assert parts.path == "/cdx/search/cdx"
        fields = parse_qs(parts.query)
        assert fields["fl"] == ["original"]
        assert fields["filter"] == ["statuscode:200"]
        assert fields["url"] == [self.prefix.removeprefix("https://") + "*"]
        return _response(self.rows)


def _search(monkeypatch, prefix, urls, status="completed"):
    def post(url, **kwargs):
        assert url == "https://api.openai.com/v1/responses"
        assert not kwargs["allow_redirects"]
        request = kwargs["json"]
        assert request["store"] is False
        assert request["max_tool_calls"] == 1
        (tool,) = request["tools"]
        assert tool["type"] == "web_search"
        assert tool["external_web_access"] is False
        assert tool["filters"] == {"allowed_domains": [urlsplit(prefix).netloc]}
        sources = [{"type": "url", "url": url} for url in urls]
        return _response(
            {
                "output": [
                    {"type": "message", "content": [{"text": prefix + "unverified-model-guess"}]},
                    {
                        "type": "web_search_call",
                        "status": status,
                        "action": {"type": "search", "sources": sources},
                    },
                ]
            }
        )

    monkeypatch.setenv("OPENAI_API_KEY", "offline")
    monkeypatch.setattr(requests, "post", post)


@pytest.mark.parametrize(
    "site,prefix,slash",
    [("pokercode", BLOG, ""), ("pokerstars", LEARN, "/")],
)
def test_merges_archive_and_search_without_copying_or_losing_links(
    monkeypatch, site, prefix, slash
):
    prior = prefix + "earlier-topic" + slash
    old = prefix + "gto-poker" + slash
    recent = prefix + "mtt-final-table-icm" + slash
    _search(
        monkeypatch,
        prefix,
        [
            recent + "?ref=tracking",
            old,
            "https://www.pokercode.com.evil/blog/bad",
            prefix + "../account",
            prefix + "%2Faccount",
            prefix + "page/3/",
        ],
    )
    rows = [["original"], [old], [prefix], ["https://other.com/blog/evil"]]
    source = Sources(_Archive(prefix, rows), interval=0)
    source.previous = {prior}
    urls = source.discover(site)
    assert set(urls) == {prior, old, recent}
    assert all(source.updated_at[url] for url in urls)
    article = source.fetch(recent)
    assert article.link_only and article.url == recent
    assert "MTT" in article.title and "ICM" in article.title
    assert article.body == article.author == article.published_at == ""
    assert not article.tags


def test_completed_search_with_no_hits_warns_and_keeps_archive_links(monkeypatch, caplog):
    _search(monkeypatch, BLOG, [])
    source = Sources(_Archive(BLOG, [["original"], [BLOG + "gto-poker"]]), interval=0)
    assert source.discover("pokercode") == [BLOG + "gto-poker"]
    assert any(record.levelname == "WARNING" for record in caplog.records)


def test_failed_search_does_not_count_as_an_up_to_date_catalog(monkeypatch):
    _search(monkeypatch, BLOG, [], status="failed")
    source = Sources(_Archive(BLOG, [["original"], [BLOG + "gto-poker"]]), interval=0)
    with pytest.raises(ValueError):
        source.discover("pokercode")


@pytest.mark.parametrize("failure", [503, requests.Timeout()])
def test_temporary_archive_outage_still_discovers_older_links(monkeypatch, failure):
    _search(monkeypatch, BLOG, [BLOG + "recent"])
    monkeypatch.setattr("time.sleep", lambda seconds: None)

    class RecoveringArchive(_Archive):
        unavailable = True

        def get(self, url, **kwargs):
            response = super().get(url, **kwargs)
            if self.unavailable and urlsplit(url).path == "/cdx/search/cdx":
                self.unavailable = False
                if isinstance(failure, Exception):
                    raise failure
                response.status_code = failure
            return response

    archive = RecoveringArchive(BLOG, [["original"], [BLOG + "older"]])
    assert set(Sources(archive, interval=0).discover("pokercode")) == {
        BLOG + "older",
        BLOG + "recent",
    }
