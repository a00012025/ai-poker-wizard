import asyncio
import json
from types import SimpleNamespace

import pytest


@pytest.mark.integration
def test_only_owner_can_embed_a_query_without_forwarding_session_data():
    from src.worker_hands import dispatch

    sent = []

    async def fetch(url, **kw):
        sent.append(json.loads(kw["body"]))
        assert url == "https://api.openai.com/v1/embeddings"

        async def text():
            return json.dumps({"data": [{"index": 0, "embedding": [1.0] + [0.0] * 511}]})

        return SimpleNamespace(status=200, text=text)

    env = SimpleNamespace(APW_ALLOWED_TELEGRAM_ID="42", OPENAI_API_KEY="fixture")
    event = {
        "path": "mcp/strategy_embedding",
        "access": "",
        "uid": 51,
        "body": {"query": "ICM bubble", "other": "private"},
    }
    assert asyncio.run(dispatch(event, fetch, env))[0] in (400, 403)
    assert not sent
    code, response = asyncio.run(dispatch(dict(event, uid=42), fetch, env))
    assert code == 200 and response["result"]["embedding"][0] == 1
    assert sent[0]["input"] == ["ICM bubble"] and "private" not in str(sent)


def test_batched_vectors_are_reordered_and_incomplete_batches_rejected():
    from src.strategy.embeddings import vectors

    first = {"index": 0, "embedding": [1.0] + [0.0] * 511}
    last = {"index": 1, "embedding": [0.0, 1.0] + [0.0] * 510}
    assert vectors({"data": [last, first]}, 2) == [first["embedding"], last["embedding"]]
    for rows in [[first], [first, first], [first, dict(last, embedding=[0.0] * 512)]]:
        with pytest.raises(ValueError):
            vectors({"data": rows}, 2)
