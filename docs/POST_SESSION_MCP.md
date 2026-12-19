# 賽後複盤 MCP

Model Context Protocol（MCP）服務在 `/mcp` 提供唯讀 Streamable HTTP，僅供賽後研究，禁止對局中使用。所有已驗證的 Telegram 使用者與啟用的審核帳號皆可使用 MCP 工具（含 `search_strategy_articles`）。每次 solver 查詢都綁定該使用者的 `users.gto_*` 未過期 access，不得借用 owner 憑證、跨使用者快取或回傳權杖。

## 正式流量與回退

`apw-mcp` 透過 Cloudflare Workers Route `mcp.ai-poker-wizard.app/*` 驗證 Auth0 簽章、身分與 `review:read` scope（固定 audience `https://mcp.ai-poker-wizard.app/mcp`），依 FastMCP 註冊表產生工具與資源目錄。教練指南由入口回傳；`search_strategy_articles` 直接呼叫 Supabase RPC，有搜尋詞時請 `apw-hands` 產生查詢向量；手牌工具（`src/post_session/hand_tools.py`）與節點查詢（`src/post_session/worker_nodes.py`）經私有服務綁定執行。

`search_strategy_articles`、`normalize_preflop_node`、`parse_hand_text`、`evaluate_hand`、`validate_hand` 與 `resolve_icm_spot` 無需 GTOW 授權；其餘 solver 工具需本人尚未過期的 access，到期由 Chrome Extension 重新同步。Python Worker 依賴鎖定在 `cloudflare/pylock.toml`，升級相容日期時以 `pywrangler sync` 更新並重播案例。保留 `mcp.ai-poker-wizard.app` 的代理 DNS 與 zone route，不將 Bearer token 轉送外部來源；回退依[故障與回退](PRODUCTION.md#故障與回退)還原相容 Worker 版本。

## 策略文章索引

`search_strategy_articles` 開放所有已驗證 MCP 使用者賽後研究，無需 GTOW 登入。正式入口呼叫 Supabase RPC 並透過私有 Worker 產生查詢向量；本機 FastMCP 使用 `SUPABASE_CONN` 與 `OPENAI_API_KEY`。支援關鍵字 `query`（≤160 字元，向量服務只收 `query`）、標準標籤 `tags`（1–6 個）、`game_format`（`cash`／`mtt`）與 `source` 篩選；省略 `query` 時只按標籤篩選不呼叫向量服務。引用前須開啟原站網址核對內容與圖片，`link_only=true` 須讀原文，具體決策與 EV 仍以 solver 證據為準。

Supabase 的 `strategy_articles` 只存書目、最多 420 字元摘錄、原站與標準標籤（[taxonomy](../src/strategy/taxonomy.py)）、賽制與 512 維向量，不存全文或圖片。來源定義於 `src/strategy/sources.py`，由 `gpt-6-luna`（高推理、`store=false`）分類並以 `text-embedding-3-large` 向量化，pgvector 搭配 PostgreSQL 全文檢索混合排序。

### 每週更新與維運

在設有 `.env`（`SUPABASE_CONN`、`OPENAI_API_KEY`）與 `uv` 的主機以使用者層級 systemd 排程（須開 linger），每週一台北時間 04:15 執行並遵守 robots／403／429 停止規則；每站獨立交易，只重算變動文章，篇數異常下降逾一成即中止該站。

```bash
cd ~/ai-poker-wizard
install -Dm644 scripts/systemd/apw-strategy.{service,timer} -t ~/.config/systemd/user/
systemctl --user daemon-reload && systemctl --user enable --now apw-strategy.timer
systemctl --user start apw-strategy.service && journalctl --user -u apw-strategy.service -n 20
```

分站重建（規則或模型異動時）：

```bash
uv run --no-project --python 3.12 --with-requirements requirements-strategy.txt python -m scripts.sync_strategy --site gtowizard --rebuild
```

## 工具與研究邊界

每段對話先呼叫 `get_coaching_guide`（[工具實作](../src/post_session_mcp.py)、[研究流程](../src/post_session/study_tools.py)），各工具參數與輸出細節以已註冊的輸入規格與指南為準。

- **實戰手牌**：先走 `analyze_text_hand`，核對 `grading_status` 與逐決策 `solver_coverage`（`status=ok` 僅表示解析成功），保留近似說明且不臆測未評分節點。ICM 先確認階段並用 `resolve_icm_spot` 配對籌碼。
- **原生桌型、ICM／PKO 與節點比較**：HU 與 3–9 人桌先用 `search_solver_solutions`，原樣傳遞含 `mode_id` 的 `spot` 並按原生 `positions` 走節點，不補八人桌；搭配 `query_icm_pressure`、`compare_action_ev`、`query_range_breakdown` 與 `compare_solver_spots` 做局部與跨樹研究，實戰判定沿用原始評分。
- **跨牌面研究**：`query_aggregate_report` 沿用同一解樹與行動線（翻牌省略 `board`，轉牌固定翻牌與翻牌行動並可查單手組合）；`filters` 先於 `group` 生效，排序、選列與分頁不改變總計，整體範圍數據不可推斷單手 EV 損失。

### 單手選擇下注尺寸

新手牌預設 Multi；非單挑 MTT ChipEV 明示多名不同籌碼時可自動改用 Single，回覆須說明 `solution_size` 與 `stack_context.approximation_note`。明確指定時在手牌工具頂層或節點工具的 `spot` 傳入 `"solution_size": "single" | "multi"`；接續查詢原樣保留 `parsed_hand`、`solver_spot`（含 `solver_depth` 與 `stacks`），切換模式須重跑原手牌或從翻前重建。

## 部署

ChatGPT 套件與送審案見[送審草稿](CHATGPT_SUBMISSION.md)。

1. 在 BotFather 與 Auth0 broker 設定 Telegram OIDC 登入，將固定數字 ID **以字串**寫入指定 claim（不得寫死 owner 或用可編輯欄位）。Broker 公布 OAuth metadata、支援 authorization code + S256 PKCE，簽發短效 RS256 JWT（`kid`、`typ=at+jwt`，含 `iss`、`aud`、`exp`、`iat`、`sub`、`client_id`、`review:read` scope 與 Telegram ID）。每人須先[同步自己的 GTOW session](GTOW_TOKEN_SYNC_DEPLOY.md) 才可查解庫。
2. 複製[環境範本](../.env.mcp.example)至私有 `.env.mcp` 填齊六項必填值（`APW_ALLOWED_TELEGRAM_ID` 維持單一 owner；選填 `APW_MCP_ADDITIONAL_TELEGRAM_IDS` 僅列審核帳號）。正式環境固定 `APW_MCP_RESOURCE=https://mcp.ai-poker-wizard.app/mcp`，須與 Auth0 API Identifier 與 JWT `aud` 一致，並為核准 client 設 `review:read` grant。
3. 依[部署技能](../.claude/skills/deploy-production/SKILL.md)部署 Workers 並核對[路由邊界](PRODUCTION.md#部署邊界)。保留 `Host`、`Authorization`，僅允許 POST、限制 body 32 KiB，停用 bearer 與 body 日誌。

### ChatGPT 與 Claude 自助連線

[使用者設定](../README.md#在-chatgpt-或-claude-設定賽後複盤-mcp)與公開上架分開。Auth0 啟用 `client_id_metadata_document_supported`、RFC 8707 compatibility 與 RFC 9207，保持動態註冊關閉。用 Import from URL 手動匯入下列 CIMD，核對 callback 和驗證方式。

| 平台 | CIMD | Callback | Token endpoint 驗證 |
|---|---|---|---|
| ChatGPT | `https://chatgpt.com/oauth/client.json` | `https://chatgpt.com/connector_platform_oauth_redirect` | `private_key_jwt` |
| Claude | `https://claude.ai/oauth/mcp-oauth-client-metadata` | `https://claude.ai/api/mcp/auth_callback` | `none`，搭配 PKCE |

只有 Telegram 連線開放給第三方應用。用 Auth0 內部 Client ID 對正式 MCP API 個別核發 user grant，僅授予 `review:read`。保留現有預註冊應用，將兩個新應用的內部 ID 和完整 CIMD URL 加到 Action 的 `APW_CLIENTS` 及私有 `.env.mcp` 的 `APW_OAUTH_CLIENT_IDS`，用逗號分隔並精確比對。分別部署 Action 與 Worker。審核專用的 `APW_CHATGPT_CLIENT` 維持原值。撤銷時移除該應用的 grant 及兩份清單中的 ID 和 URL，重新部署。

### Auth0 審核帳號

[Post Login Action](../cloudflare/auth0_login.cjs) 於 Auth0 獨立部署，secrets 設 `APW_CLIENTS`、`APW_CHATGPT_CLIENT`、`APW_ACTOR_CLAIM`、`APW_REVIEWER_SUB`、`APW_REVIEWER_ID`。帳密連線限 ChatGPT 審核用途，Auth0 `app_metadata` 設 `apw_role=chatgpt_reviewer` 與相符 `apw_user_id` 並加入 `APW_MCP_ADDITIONAL_TELEGRAM_IDS`。Telegram ID `< 2^52`，審核帳號用 `2^52` 至 `2^53−1`，不得沿用真人帳號；撤銷時移除該 ID 重新部署並停用帳號。

## 驗收

```sh
REVIEW_HOST=mcp.ai-poker-wizard.app
curl -fsS "https://${REVIEW_HOST}/.well-known/oauth-protected-resource/mcp"
curl -isS -X POST "https://${REVIEW_HOST}/mcp"
```

確認前者回傳 `resource=https://mcp.ai-poker-wizard.app/mcp`、後者回 401 challenge。逐一驗證 client 登入、列出工具、查手牌、搜尋文章、過期與登出；以兩位不同 Telegram 使用者交替查詢，確認各自皆可查文章、僅用本人 GTOW 授權，未同步 session 無法取得 solver 資料；移除審核 ID 重部署後舊權杖應被拒。

離線驗收（實際 OAuth、代理與瀏覽器 session 另測）：

```sh
uv run --no-project --with-requirements requirements-mcp.txt --with pytest \
  --with pillow --with python-dotenv --with openai \
  python -m pytest -q tests/test_mcp_*.py tests/test_worker_mcp_review.py
```
