ARG DEPS=dependencies
FROM python:3.12-slim AS dependencies
WORKDIR /app
RUN apt-get update && apt-get install -y --no-install-recommends tesseract-ocr && rm -rf /var/lib/apt/lists/*
RUN --mount=type=cache,target=/root/.cache/pip pip install torch==2.5.1+cu121 torchvision==0.20.1+cu121 \
    --index-url https://download.pytorch.org/whl/cu121 \
    --extra-index-url https://pypi.org/simple
COPY requirements.txt requirements-mcp.txt ./
RUN --mount=type=cache,target=/root/.cache/pip pip install -r requirements.txt

FROM ${DEPS}
COPY . .
ENV PYTHONPATH=/app/scripts:/app
CMD ["python", "-m", "scripts.run_bot_and_mcp"]
