"""Shared embedding contract for the offline index and the two MCP transports."""

import math

ENDPOINT = "https://api.openai.com/v1/embeddings"
DIMENSIONS = 512


def payload(texts):
    return {"model": "text-embedding-3-large", "dimensions": DIMENSIONS, "input": texts}


def vectors(response, count):
    rows = sorted(response["data"], key=lambda row: row["index"])
    if [row["index"] for row in rows] != list(range(count)):
        raise ValueError("Incomplete article embeddings")
    result = []
    for row in rows:
        values = row["embedding"]
        if len(values) != DIMENSIONS or not 0.99 < math.hypot(*values) < 1.01:
            raise ValueError("Invalid article embedding")
        result.append(values)
    return result


def embed_texts(texts: list[str], *, retries=0) -> list[list[float]]:
    from src.strategy.provider import post

    result = []
    for start in range(0, len(texts), 64):
        batch = texts[start : start + 64]
        response = post(
            "embedding",
            ENDPOINT,
            json=payload(batch),
            timeout=(3, 6 if len(texts) == 1 else 45),
            retries=retries,
        )
        result.extend(vectors(response.json(), len(batch)))
    return result
