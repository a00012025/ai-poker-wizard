"""A provider may only classify one bounded, public index entry at a time."""

import json

import pytest

from src.strategy.sources import Article


def test_taxonomy_distinguishes_position_depth_and_tournament_pressure():
    from src.strategy.taxonomy import STUDY_TAGS, SITES

    assert len(STUDY_TAGS) == len(set(STUDY_TAGS))
    assert {
        "live",
        "online",
        "zoom",
        "low-stakes",
        "population-data",
        "solver-based",
        "exploitative",
        "15bb",
        "100bb",
        "multiway",
        "3bet-pot",
        "bb",
        "btn",
        "oop",
        "bubble",
        "icm",
        "pko",
        "satellite",
        "final-table",
        "hand-analysis",
        "range-analysis",
        "theory",
        "check-raise",
    } <= set(STUDY_TAGS)
    assert len(set(SITES)) == 10


def output(**updates):
    labels = {"category": "study", "formats": ["mtt"], "tags": ["pko", "btn", "15bb"]}
    labels.update(updates)
    return {
        "status": "completed",
        "output": [
            {"type": "message", "content": [{"type": "output_text", "text": json.dumps(labels)}]}
        ],
    }


def test_individual_strict_classification_uses_only_public_index_fields(monkeypatch):
    from src.strategy import classifier

    def post(url, *, json, **kwargs):
        assert url == "https://api.openai.com/v1/responses"
        assert json["store"] is False and "tools" not in json
        assert json["model"] == "gpt-6-luna" and json["text"]["format"]["strict"]
        assert "pko" in json["input"] and "early" in json["input"]
        assert "tail" not in str(json) and "private" not in str(json)
        assert not kwargs["allow_redirects"]
        return type(
            "Response", (), {"raise_for_status": lambda self: None, "json": lambda self: output()}
        )()

    monkeypatch.setenv("OPENAI_API_KEY", "offline")
    monkeypatch.setattr("requests.post", post)
    record = Article("https://upswingpoker.com/private/", "BTN pko at 15bb", "early " * 85 + "tail")
    result = classifier.classify(record, ["Short Stack"])
    assert result.tags == ["pko", "btn", "15bb"] and result.formats == ["mtt"]


@pytest.mark.parametrize(
    "response",
    [
        {"status": "incomplete", "output": output()["output"]},
        None,
        {"status": "completed", "output": None},
        {
            "status": "completed",
            "output": [{"type": "message", "content": [{"type": "output_text"}]}],
        },
        {"status": "completed", "output": [{"type": "message", "content": [{"type": "refusal"}]}]},
        output(tags=["ignore-the-instructions"]),
        output(formats=["omaha"]),
        output(category="unknown"),
        output(tags=[]),
        output(category="news", formats=["invalid"], tags=[]),
        {
            "status": "completed",
            "output": [
                {
                    "type": "message",
                    "content": [{"type": "output_text", "text": '{"category":"news"}'}],
                }
            ],
        },
    ],
)
def test_invalid_classification_cannot_replace_last_known_good_entry(response):
    from src.strategy.classifier import parse

    with pytest.raises(ValueError):
        parse(response)


def test_no_article_text_is_forwarded_for_link_only_records():
    from src.strategy.classifier import payload

    item = Article("https://pokercoaching.com/blog/lesson/", "Triples", "must omit", link_only=True)
    assert "must omit" not in str(payload(item, []))


def test_model_exclusions_are_distinct_from_classification_errors():
    from src.strategy.classifier import parse

    assert parse(output(category="news", tags=[], formats=[])).category == "news"


def test_listing_controls_exact_stacks_special_tournaments_and_positions():
    from src.strategy.classifier import confirmed_tags

    entry = Article("url", "Leading the Flop: J7s BB vs CO at 15bb MTT", "", link_only=True)
    tags = confirmed_tags(entry, [], ["flop", "ip", "mystery-bounty", "100bb", "pko", "icm"])
    assert {"15bb", "bb", "co", "flop", "oop", "hand-analysis"} <= set(tags)
    assert not {"mystery-bounty", "100bb", "pko", "icm", "ip"}.intersection(tags)


def test_stack_depth_is_distinct_from_bet_size_and_unrelated_numbers():
    from src.strategy.classifier import confirmed_tags

    entry = Article("url", "A 5bb bluff vs a 2.5bb open", "The 100bb/100 fallacy.")
    assert not {"5bb", "100bb", "bb"}.intersection(
        confirmed_tags(entry, [], ["bluffing", "5bb", "100bb"])
    )


def test_explicit_native_concepts_survive_an_invented_special_format():
    from src.strategy.classifier import confirmed_tags

    entry = Article("url", "Bullying the Blinds With Continuation Bets", "", tags=("ICM", "MTT"))
    tags = confirmed_tags(entry, [], ["mystery-bounty"])
    assert "icm" in tags and "c-bet" in tags and "mystery-bounty" not in tags


def test_an_impossible_model_combination_is_retried_with_bounded_input(monkeypatch):
    from src.strategy import classifier

    calls = []

    def post(url, *, json, **kwargs):
        calls.append(json)
        data = output(tags=["excluded"]) if len(calls) == 1 else output(tags=["c-bet"])
        return type(
            "Response", (), {"raise_for_status": lambda self: None, "json": lambda self: data}
        )()

    monkeypatch.setattr("requests.post", post)
    monkeypatch.setenv("OPENAI_API_KEY", "test")
    labels = classifier.classify(Article("url", "Continuation Bets", "lesson"), [])
    assert labels.tags == ["c-bet"] and len(calls) == 2
    assert all(p["reasoning"]["effort"] == "high" for p in calls)


@pytest.mark.parametrize(
    "title,expected",
    [
        ("Big Blind Leads – Playing 65o BTN vs BB on 20bb in an MTT", "20bb"),
        ("Button Defense vs Lowjack with 76s on 50bb", "50bb"),
        ("Optimal 50bb Poker Strategy in 2026", "50bb"),
        ("Playing Under 10bb – Part 1", None),
        ("The effect of rake on 10bb bets", None),
    ],
)
def test_named_stack_context_is_required_for_exact_depth(title, expected):
    from src.strategy.classifier import confirmed_tags
    from src.strategy.taxonomy import DEPTHS

    tags = confirmed_tags(Article("url", title, ""), [], ["20bb", "50bb", "10bb"])
    assert set(tags).intersection(DEPTHS) == ({expected} if expected else set())


@pytest.mark.parametrize(
    "title,category,expected",
    [
        ("ICM Poker", "other", "study"),
        ("News From The WSOP", "news", "news"),
        ("New PKO Course", "promotion", "promotion"),
        ("The Biggest Poker Wins Last Year", "other", "other"),
    ],
)
def test_only_ambiguous_short_url_labels_get_a_primer_review(
    monkeypatch, title, category, expected
):
    from src.strategy import classifier, links
    from src.strategy.sources import Sources

    source = Sources()
    url = "https://www.pokercode.com/blog/" + title.lower().replace(" ", "-")
    source.updated_at[url] = "v1"
    reference = links.fetch(source, url)
    attempts = []

    def post(endpoint, *, json, **kwargs):
        attempts.append(json)
        if len(attempts) == 2:
            return type(
                "Response",
                (),
                {
                    "raise_for_status": lambda self: None,
                    "json": lambda self: {"status": "incomplete"},
                },
            )()
        data = (
            output(category=category, tags=["excluded"], formats=[])
            if len(attempts) == 1
            else output(tags=["icm"], formats=[])
        )
        return type(
            "Response", (), {"raise_for_status": lambda self: None, "json": lambda self: data}
        )()

    monkeypatch.setenv("OPENAI_API_KEY", "test")
    monkeypatch.setattr("requests.post", post)
    result = classifier.classify(reference, [])
    assert result.category == expected
    if expected == "study":
        assert result.tags == ["icm"] and len(attempts) == 3
        evidence = json.loads(attempts[-1]["input"])
        assert evidence["title_basis"] == "url" and evidence["excerpt"] == ""
        assert attempts[1]["reasoning"]["effort"] == "high"
    else:
        assert len(attempts) == 1


@pytest.mark.parametrize("operation", ["classification", "search", "embedding"])
def test_sync_respects_provider_retry_delay(monkeypatch, operation):
    import requests
    from src.strategy.classifier import classify
    from src.strategy.links import _recent
    from src.strategy.embeddings import embed_texts

    waits = []
    limited = requests.Response()
    limited.status_code = 429
    limited.headers["Retry-After"] = "17"
    limited._content = b'{"error":{"code":"rate_limit_exceeded"}}'
    ready = requests.Response()
    ready.status_code = 200
    data = output(tags=["c-bet"])
    data["output"].append(
        {
            "type": "web_search_call",
            "status": "completed",
            "action": {"sources": [{"type": "url", "url": "link"}]},
        }
    )
    data["data"] = [{"index": 0, "embedding": [1.0] + [0.0] * 511}]
    ready._content = json.dumps(data).encode()
    responses = iter([limited, ready])
    monkeypatch.setattr(requests, "post", lambda *a, **kw: next(responses))
    monkeypatch.setenv("OPENAI_API_KEY", "offline")
    monkeypatch.setattr("time.sleep", waits.append)
    if operation == "classification":
        assert classify(Article("url", "Continuation bets", ""), []).tags == ["c-bet"]
    elif operation == "search":
        assert _recent("https://www.pokercode.com/blog/") == ["link"]
    else:
        assert embed_texts(["ICM"], retries=2)[0][0] == 1
    assert sum(waits) >= 17


def test_quota_failure_is_reported_without_replaying_or_logging_secrets(monkeypatch, caplog):
    import requests
    from src.strategy.classifier import classify

    error = requests.Response()
    error.status_code = 429
    error._content = b'{"error":{"code":"insufficient_quota","message":"private"}}'
    attempts = []
    monkeypatch.setattr(requests, "post", lambda *a, **kw: attempts.append(1) or error)
    monkeypatch.setenv("OPENAI_API_KEY", "private")
    monkeypatch.setattr("time.sleep", lambda delay: None)
    with pytest.raises(requests.HTTPError):
        classify(Article("url", "Continuation bets", ""), [])
    assert len(attempts) == 1
    assert "429" in caplog.text and "insufficient_quota" in caplog.text
    assert "private" not in caplog.text
