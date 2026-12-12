# 賽後複盤 MCP

Model Context Protocol（MCP）服務在 `/mcp` 提供唯讀 Streamable HTTP，僅供賽後研究，禁止對局中使用。每次 solver 查詢都用已驗證 Telegram ID 對應的 `users.gto_*`。不得借用 owner 憑證、跨使用者快取結果或把 token 傳給客戶端。

## 部署

1. 在 BotFather 註冊 OAuth broker 的 Telegram 登入 callback。broker 須驗證 Telegram OIDC 身分，將固定數字 ID **以字串**寫入指定 claim。僅允許一位使用者，不能採用 username 或可編輯欄位。先[同步該帳號的 GTOW session](GTOW_TOKEN_SYNC_DEPLOY.md)。
2. Broker 公布 OAuth metadata，支援 authorization code 與 S256 PKCE。每個 client 分別註冊精確 callback。簽發短效 RS256 JWT，header 帶 `kid`、`typ=at+jwt`，claims 含 `iss`、`aud`（公開的 `https://<review-host>/mcp`）、`exp`、`iat`、`sub`、`client_id`、含 `review:read` 的 `scope` 和 Telegram ID。
3. 複製 [環境範本](../.env.mcp.example) 至私有 `.env.mcp`，填齊六項，client ID 以逗號分隔。六項皆未定義時只啟動 bot。一旦設定任一項，六項都必須有值。兩個程序共用容器，任一退出會終止另一程序並由 Docker 重啟。
4. 主機 HTTPS 反向代理將 `/mcp` 及 `/.well-known/oauth-protected-resource/mcp` 轉給 `127.0.0.1:8078`。保留 Host、Authorization，允許 POST，限制 body 為 32 KiB，停用 bearer 與 body 日誌。用 `bash scripts/deploy.sh` 部署。

## 驗收

```sh
docker compose ps
docker compose logs --tail=80 bot
curl -fsS "https://${REVIEW_HOST}/.well-known/oauth-protected-resource/mcp"
curl -isS -X POST "https://${REVIEW_HOST}/mcp"
```

將 `REVIEW_HOST` 設為公開主機名。確認第一個請求回傳 discovery，第二個收到 401 challenge。逐一驗證 client 登入、列出工具、查詢已完成手牌、過期及登出。其他 Telegram 帳號和未同步 session 都不可取得 solver 資料。

每段新對話先呼叫 `get_coaching_guide` 取得現行流程（[工具實作](../src/post_session_mcp.py)）。對 `analyze_text_hand` 的結果檢查 `grading_status` 與逐決策 `solver_coverage`，`status=ok` 只保證解析成功。保留近似說明，不對未評分節點推測策略。ICM 需先確認賽事階段並用 `resolve_icm_spot` 匹配籌碼，明示 chipEV 回退。

離線測試使用假資料，實際 OAuth、代理與瀏覽器 session 另行驗收。

```sh
uv run --no-project --with-requirements requirements-mcp.txt --with pytest \
  --with pillow --with python-dotenv --with openai \
  python -m pytest -q tests/test_mcp_*.py tests/test_bot_mcp_runtime.py
```
