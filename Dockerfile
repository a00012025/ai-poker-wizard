ARG DEPS=dependencies
FROM python:3.12-slim AS dependencies
WORKDIR /app
COPY requirements.txt requirements-mcp.txt ./
RUN --mount=type=cache,target=/root/.cache/pip pip install -r requirements.txt

FROM ${DEPS}
COPY . .
ENV PYTHONPATH=/app
CMD ["python", "-m", "scripts.run_bot_and_mcp"]
