# 賽後複盤 MCP

Model Context Protocol（MCP）服務在 `/mcp` 提供唯讀 Streamable HTTP，僅供賽後研究，禁止對局中使用。已驗證的 Telegram 使用者可使用 MCP 工具（含 `search_strategy_articles` 和 `search_strategy_videos`）。每次 solver 查詢都綁定該使用者的 `users.gto_*` 未過期 access，不得借用 owner 憑證、跨使用者快取或回傳權杖。

## MCP 使用統計

管理員私訊 Telegram `/report` 可看今日、近 7 天（含今日）與上線以來的去重人數及呼叫次數，另列近 7 天失敗次數、前 10 個工具與前 8 個主題。台北時間每日結算，按已驗證的 Telegram 帳號去重。同一帳號用不同客戶端仍算一人。每次正式 HTTP 入口收到已註冊工具的呼叫（參數為物件或省略）算一次，含重試與失敗。排除探索、未授權請求、本機及 Telegram 教練內部呼叫。失敗指 MCP 工具錯誤、協定錯誤或服務例外，正常回傳的查無解答仍算成功。

Worker 只將日期、帳號、工具、標準主題與次數彙整至 `private.mcp_usage`。文章搜尋比對標準英文標籤及賽制，節點依提供的街道、有效籌碼區間、首入位置等分類。單次可有多個或零個主題，主題次數不可相加推算總量。統計不保留搜尋原文、手牌、權杖或回傳內容。背景寫入失敗時只記警告，可能少計。使用量供檢查賽後研究工具的使用與故障情況，訓練成效仍以實戰 EV loss 評估。

## 錯誤判讀與工具入口

正式 HTTP 與本機 FastMCP 提供以下 25 個工具。Telegram 教練可用其中 19 個，影片配對由教練程式在本機執行。登入、探索與讀取資源在工具呼叫前處理。

- **連線與授權**　正式入口的 HTTP 401 請重新連接 MCP 並用 Telegram 登入。若已能呼叫工具，卻收到 GTO Wizard 同步提示，請確認本人已登入、Extension 已配對並完成同步。指定解樹的 `access_denied` 還需核對訂閱涵蓋範圍。
- **協定**　呼叫 `initialize` 取得支援版本，使用 `tools/list` 的工具名稱與輸入規格、`resources/list` 的 URI。正式入口只接受 POST，`Content-Type` 與 `Accept` 應含 `application/json`，JSON 本文上限 32 KiB。
- **執行錯誤**　先檢查 HTTP 與 JSON-RPC 的 `error`，再檢查工具結果的 `isError` 和文字內容。參數錯誤先按提示修改。服務逾時可縮小查詢或稍後重試。授權問題先確認帳號，禁止使用別人的憑證。
- **資料覆蓋**　工具正常回傳後仍須看 `status`、`reason`、`hint` 和逐列狀態。查無資料、部分解答或牌組不在範圍內都不能視為零 EV 損失。這些領域結果不會自動算作 `/report` 的工具失敗。

| 入口 | 遇到問題時的檢查方式 |
|---|---|
| `get_coaching_guide` | 不帶參數先看流程名稱和工具順序。用 `workflow` 取一頁，例如 `strategy_videos`、`spot_fields` 或 `evidence`。不需 GTOW。 |
| `search_strategy_articles` | 提供關鍵字或標準標籤，核對賽制、來源和筆數。若 `semantic_available=false`，說明只做關鍵字或條件搜尋。 |
| `search_strategy_videos` | 用中英文提問，搭配 `game_format` 限定賽制。核對片段的情境、時間與驗證範圍。`no_results` 表示該問題未找到合適片段。 |
| `parse_hand_text`、`validate_hand` | 每次提交一手，核對 `refusal`、`validation_hard` 或 `validation.hard`，修正行動與籌碼矛盾。 |
| `evaluate_hand` | 翻牌後提供兩張有花色的底牌及完整牌面。分類結果不代表勝率。 |
| `analyze_text_hand`、`analyze_structured_hand` | 檢查文字分析的 `grading_status` 與 `solver_coverage`，結構化分析若為 `ungraded`，先核對籌碼和解樹。 |
| `query_hand_decision` | 用原始解析結果，依街道從 1 數 Hero 的行動，核對 `available_decisions` 及 `followup_spot`。給定 `hand` 時保留節點策略、指定手牌與可用的花色比較。需要完整範圍時加 `include_ranges=true`，或省略 `hand`。 |
| `resolve_icm_spot`、`query_icm_pressure` | 確認賽段、座位、籌碼順序。缺配對時查看 `missing_pairs`，不要補推壓力值。 |
| `search_solver_solutions` | 核對桌型與格式。ChipEV 省略賽段、參賽人數與賽事篩選，無結果時放寬選填條件。 |
| `normalize_preflop_node` | 核對座位。首入情境和明確的先前行動只能選一種。 |
| `query_next_actions`、`advance_solver_node` | 確認街道與牌面吻合，取可用行動，再指定行動代碼、bb 尺寸或底池比例其中之一。 |
| `query_spot_solution`、`query_range_chart` | 給定 `hand` 時，文字工具保留節點策略、指定手牌與可用的花色比較。需要完整範圍時加 `include_ranges=true`，或省略 `hand`。圖像無法載入可查文字策略，無解時不可沿用上一張圖。 |
| `compare_action_ev`、`compare_solver_spots` | 使用可用行動代碼。逐列核對結果與單手狀態，缺資料時不推論 EV 差。 |
| `query_range_breakdown`、`query_aggregate_report` | 核對街道、分組與可用篩選值。先查未篩選結果，再逐步限縮。 |

### 線上場次與單手復盤

完成對局並同步手牌後，使用 `get_coaching_guide(workflow="online_review")`。連線的 AI 客戶端可透過既有 `review:read` 授權讀取本人線上場次、底牌及行動。資料庫依登入的 Telegram 身分隔離，不接受指定其他會員。訓練計畫和線下紀錄不在此流程。

| 工具 | 用法 |
|---|---|
| `list_online_sessions` | 最近結束的場次優先。預設 5 場，上限 20 場。相鄰手牌相隔超過 60 分鐘分場，跨桌可在同一場。 |
| `list_online_hands` | 傳入 `session_id`，依時間由新到舊列出底牌、位置、牌面與詳情狀態。預設 15 手，上限 50 手。 |
| `get_online_hand` | 傳入 `hand_id`，查看各席起始籌碼與逐街行動。若 `reason=missing_detail`，列表的尺寸可能經過取整，可用 `fetch_missing=true` 從本人帳號補查。 |
| `analyze_online_hand` | 先問玩家當時的思路，再傳入同一 `hand_id`，必要時補查原始資料，逐決策重算多席 MTT 的 ChipEV。 |

兩種列表都將 `next_cursor` 原樣填入下一次的 `cursor`，直到回傳 null。手牌翻頁須沿用同一場次。同步重建場次後，重新列出場次以取得新的 ID。時間含時區。一般瀏覽無須 GTOW，補查及重評需本人有效 access。工具不回寫資料庫。

重評用 Single Size。翻前只有一名明確對手且雙方籌碼不同時，以兩人的起始籌碼配對，保留誰能覆蓋誰，沿同一解樹分別評估開池和後續回應。其餘座位仍顯示實際與近似籌碼，會影響策略。多人底池保留全桌配對。七人桌原始 `UTG+1` 在解析結果中按座次轉為 `UTG`。九人桌無法安全映射至八人解樹、籌碼不全或無解時，不推定損失。

核對 `solver_coverage` 的實際與求解行動、`solver_frequencies`（比例）、`approximation_flags` 和 `approximation_note`。逐街的 `decision_index` 從 0 起算。沿用手牌評分器的混合策略規則，有 EV 且採用頻率至少 1% 的行動記為零可改善損失。按 `spot_category` 和 `spot_leaf` 找同類情境。近似值只放在 `approximate_ev_loss_bb`，不可將近似、排除或缺值納入統計。

匯入新詳情時，若開池的 ChipEV 解深度與後續全下者相差至多 3 BB，而 Hero 和當時尚未棄牌的另一位玩家都比解深超過 3 BB，該開池保留原值並標記 `short_shove_open_depth`，排除於統計。後續跟注、棄牌仍單獨判斷。既有歷史紀錄不會自動重寫。

### 控制每回合的資料量

公開端的 `tools/list` 保留所有 25 個工具及型別約束，客戶端可將註冊表留在模型外。優先提供工具名稱和用途，在選定流程後才載入對應參數。支援結構化輸出的客戶端只送 `structuredContent` 給模型，保留 `content` 供相容或顯示用。另有圖片、圖表等非重複內容時按需求提供。若客戶端每輪送出整份工具清單，仍會付出這部分 token。

第一方教練先取出本次身分能用的工具，再從中選出指南、常用查詢和問題指定的操作。查看一頁指南會開放該流程的工具，僅限本次問答。私人紀錄和已儲存手牌另依使用者身分與本輪需求處理。若只問一般概念，不把舊手牌的範圍表送入教材選擇。下輪可依最近對話找回相關求解流程，不能因此取用其他人的資料。

`get_coaching_guide` 的預設回覆只列工作流程及工具名。先判斷是否需要額外說明，再請求單一頁面。影片用 `{"workflow":"strategy_videos"}`，查節點欄位用 `{"workflow":"spot_fields"}`，核對求解狀態與可採用的證據用 `{"workflow":"evidence"}`。用預設值或 `overview` 取得最新清單。

## 正式流量與回退

`apw-mcp` 透過 Cloudflare Workers Route `mcp.ai-poker-wizard.app/*` 驗證 Auth0 簽章、身分與 `review:read` scope（固定 audience `https://mcp.ai-poker-wizard.app/mcp`），依 FastMCP 註冊表產生工具與資源目錄。教練指南由入口回傳；`search_strategy_articles` 直接呼叫 Supabase RPC，有搜尋詞時請 `apw-hands` 產生查詢向量；手牌工具（`src/post_session/hand_tools.py`）與節點查詢（`src/post_session/worker_nodes.py`）經私有服務綁定執行。

`search_strategy_articles`、`search_strategy_videos`、`normalize_preflop_node`、`parse_hand_text`、`evaluate_hand`、`validate_hand` 與 `resolve_icm_spot` 無需 GTOW 授權；其餘 solver 工具需本人尚未過期的 access，到期由 Chrome Extension 重新同步。Python Worker 依賴鎖定在 `cloudflare/pylock.toml`，升級相容日期時以 `pywrangler sync` 更新並重播案例。保留 `mcp.ai-poker-wizard.app` 的代理 DNS 與 zone route，不將 Bearer token 轉送外部來源；回退依[故障與回退](PRODUCTION.md#故障與回退)還原相容 Worker 版本。

## 按需取得證據

外部 MCP 用戶端透過 `tools/list` 取得完整型別與參數限制。知道工具名就直接呼叫。有工具搜尋能力的用戶端可先讓模型看工具名與用途，再按需載入輸入規格。服務端無法決定外部用戶端每輪送入模型的內容。

- 不確定入口時，呼叫 `get_coaching_guide` 取得工作流程和工具名的對應。提供 `workflow` 後才會回這條流程的輸入方式與判讀步驟，例如 `strategy_videos`、`completed_hand` 或 `decision_research`。
- 需要確認評分限制時選 `evidence`。手動組節點前可查 `spot_fields`。已有求解器回傳的節點時，完整複製 `spot` 並保留 `mode_id`。
- Telegram 教練平常只收到五個 MCP 工具，含指南、查節點、查已打決策、查下一步和驗證牌型。明確要求報表、ICM 壓力或動作 EV 時才載入相應工具。成功讀取特定流程後，下一輪可用該流程的工具，限本次問答和既有權限。個人帳本等問題由獲授權的本機工具處理。
- 偵測到明確的局中求助時停止。外部用戶端也須獨立判斷，僅憑一個結構化節點無法得知對局是否已結束。

## 影片教學

已驗證的使用者可透過 `search_strategy_videos` 研究賽後問題，無須 GTOW 登入。本機 FastMCP 與私有 Python Worker `apw-hands` 共用[概念搜尋](../src/strategy/videos.py)。這個工具本身只查本機索引，不讀取牌譜、資料庫或外部模型。

先分開使用者的兩種需求。查本手的策略、頻率、行動差值，或問為何這個組合這樣打，都直接用求解器。另問能移用到下次的判斷方法時，先保留本手答案，只查通用問題。局中、等待學員作答、只查個人統計或已拒絕教材時略過影片。

用戶端只傳一個學習問題。可將口語整理成中英文撲克術語，保留賽制、誰做決定、街道、前序行動與待比較的選項。保留不確定的條件，勿自行補牌面或假設答案。`query` 限 1 至 160 字，勿傳原始手牌、個資或憑證。已知賽制時填 `game_format`（`cash`、`mtt`、`sng`、`spins` 或 `plo`）。第一次只取得候選的 `id`、概念和適用情境，`limit` 為整數 1 至 3，預設 3。

```json
{"name":"search_strategy_videos","arguments":{"query":"怎麼只練兩個選項 EV 接近的題目？"}}
```

比對賽制、角色、街道與行動線，保留原問題與賽制，把選中的 `id` 放進 `concept` 再取一段。若 `id` 不在該問題的前三筆，回傳 `no_results`。收不到合適教材就略過，勿反覆搜尋或猜來源。

```json
{"name":"search_strategy_videos","arguments":{"query":"怎麼只練兩個選項 EV 接近的題目？","concept":"trainer@418"}}
```

先用題目的選項與數字獨立作答。核對 `context` 後，只補一個原答缺少的判準或檢查步驟，說明 `boundary`。第二次回覆預設包含 `takeaway`、`application` 和精確來源，原答已完整就不附。若指定要示範或出題，在第二次直接加上 `include_example=true`，一次取回 `example` 片中實例與可用的 `exercise` 教練另擬練習。舊版以候選的完整概念標題指定 `concept` 時仍可取得完整段落。實際複盤與訓練須先取得玩家思路並核對求解器，不能用教材推斷本手的行動、頻率或期望值。

只在真正用到教材時，於回答末尾附一段可選原片，使用 `title`、`at_sec` 至 `end_sec` 和 `reference_url`。上例跳到 [06:58–07:34](https://www.youtube.com/watch?v=dJoqBaRrZxg&t=418s)。另一例「如何量化下注讓對手放棄多少反超機會」可取 `protection@2385`，跳到 [39:45–41:19](https://www.youtube.com/watch?v=dVZ1CdESSTw&t=2385s)。完整段落另含 `start_sec` 與 `url`，兩者指較長章節的起點，練習題那支會提早到 04:04。`seek_supported=false` 時標記手動跳轉，原站可能需要登入。[全庫濾選、檢索與回答實驗](evals/video-library.md)

## 策略文章索引

`search_strategy_articles` 開放所有已驗證 MCP 使用者賽後研究，無需 GTOW 登入。正式入口呼叫 Supabase RPC 並透過私有 Worker 產生查詢向量；本機 FastMCP 使用 `SUPABASE_CONN` 與 `OPENAI_API_KEY`。支援關鍵字 `query`（≤160 字元，向量服務只收 `query`）、標準標籤 `tags`（1–6 個）、`game_format`（`cash`／`mtt`）與 `source` 篩選；省略 `query` 時只按標籤篩選不呼叫向量服務。引用前須開啟原站網址核對內容與圖片，`link_only=true` 須讀原文，具體決策與 EV 仍以 solver 證據為準。

Supabase 的 `strategy_articles` 只存書目、最多 420 字元摘錄、原站與標準標籤（[taxonomy](../src/strategy/taxonomy.py)）、賽制與 512 維向量，不存全文或圖片。來源定義於 `src/strategy/sources.py`，由 `gpt-6-luna`（高推理、`store=false`）分類並以 `text-embedding-3-large` 向量化，pgvector 搭配 PostgreSQL 全文檢索混合排序。

### 每週更新與維運

在設有 `.env`（`SUPABASE_CONN`、`OPENAI_API_KEY`）與 `uv` 的主機以使用者層級 systemd 排程（須開 linger），每週一台北時間 04:15 執行並遵守 robots／403／429 停止規則；每站獨立交易，只重算變動文章，篇數異常下降逾一成即中止該站。

同步失敗時，systemd 每隔 12 小時重試，四天內最多啟動五次（含首次）。已成功提交的版本會略過。OpenAI 請求遇到暫時性錯誤最多重試兩次，限額耗盡或授權失敗會停止該站待處理的分類。用 `journalctl --user -u apw-strategy.service --since "7 days ago"` 查各站結果、請求階段及 HTTP 狀態碼。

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

需要流程說明時才呼叫 `get_coaching_guide`（[工具實作](../src/post_session_mcp.py)、[研究流程](../src/post_session/study_tools.py)），各工具參數與輸出細節以已註冊的輸入規格與指南為準。

- **實戰手牌**：先走 `analyze_text_hand`，核對 `grading_status` 與逐決策 `solver_coverage`（`status=ok` 僅表示解析成功），保留近似說明且不臆測未評分節點。ICM 先確認階段並用 `resolve_icm_spot` 配對籌碼。
- **原生桌型、ICM／PKO 與節點比較**：HU 與 3–9 人桌先用 `search_solver_solutions`，原樣傳遞含 `mode_id` 的 `spot` 並按原生 `positions` 走節點，不補八人桌；搭配 `query_icm_pressure`、`compare_action_ev`、`query_range_breakdown` 與 `compare_solver_spots` 做局部與跨樹研究，實戰判定沿用原始評分。
- **跨牌面研究**：`query_aggregate_report` 沿用同一解樹與行動線（翻牌省略 `board`，轉牌固定翻牌與翻牌行動並可查單手組合）；`filters` 先於 `group` 生效，排序、選列與分頁不改變總計，整體範圍數據不可推斷單手 EV 損失。

### ICM 解的 EV 單位

`query_spot_solution` 和已打決策的 `range_ev` 是行動者的範圍 EV。指定手牌時，讀取 `hand_ev` 和依行動代碼分組的 `hand_action_evs`。`compare_action_ev` 的行動、`delta_ev` 和 `simplification_cost` 也使用相同後綴。`compare_solver_spots` 請逐列讀取單位。ICM 實戰損失改讀 `ev_loss_*`，MCP 的 `ev_loss_bb` 留空，近似節點只在 coverage 提供 `approximate_ev_loss_*`。

| 欄位 | 意義 |
| --- | --- |
| `ev`、`ev_unit` | 原值與單位。現有翻前 ICM 預解用 `table_equity_pct`，附 GTOW 換算器時用 `cste`，ChipEV 用 `bb`。 |
| `ev_table_equity_pct` | [全桌獎金權益](https://blog.gtowizard.com/understanding-which-mistakes-cost-you-the-most-money/)的變化，單位為百分點，棄牌基準為零。 |
| `ev_cste` | [Chip-Scaled Tournament Equity](https://blog.gtowizard.com/the-limitations-of-nash-equilibrium-in-icm-spots/)，將獎金 EV 除以剩餘獎金，再乘全場籌碼總量（以 bb 計）。 |
| `ev_pot_pct` | 100 × CSTE ÷ 當前底池 `pot_bb`。保留正負號，允許超過 100%。 |

`cste_source=provider` 採用供應商的 CSTE，換算差值時消去截距。`final_table` 用全桌起始籌碼（含前注）乘全桌權益百分點再除以 100。多桌缺乏全桌獎金權益占比時，`estimated_table_chip_share` 以全桌籌碼占比替代，**CSTE 與 Pot % 均須標為估算**，尤其泡沫期或籌碼分布不均可能有偏差。缺少分母時保留空值。估值只用於研究，不寫入 Ledger。

### 單手選擇下注尺寸

新手牌預設 Multi；非單挑 MTT ChipEV 明示多名不同籌碼時可自動改用 Single，回覆須說明 `solution_size` 與 `stack_context.approximation_note`。明確指定時在手牌工具頂層或節點工具的 `spot` 傳入 `"solution_size": "single" | "multi"`；接續查詢原樣保留 `parsed_hand`、`solver_spot`（含 `solver_depth` 與 `stacks`），切換模式須重跑原手牌或從翻前重建。

## 部署

1. 在 BotFather 與 Auth0 broker 設定 Telegram OIDC 登入，將固定數字 ID **以字串**寫入指定 claim（不得寫死 owner 或用可編輯欄位）。Broker 公布 OAuth metadata、支援 authorization code + S256 PKCE，簽發短效 RS256 JWT（`kid`、`typ=at+jwt`，含 `iss`、`aud`、`exp`、`iat`、`sub`、`client_id`、`review:read` scope 與 Telegram ID）。每人須先[同步自己的 GTOW session](GTOW_TOKEN_SYNC_DEPLOY.md) 才可查解庫。
2. 複製[環境範本](../.env.mcp.example)至私有 `.env.mcp` 填齊六項必填值（`APW_ALLOWED_TELEGRAM_ID` 維持單一 owner）。正式環境固定 `APW_MCP_RESOURCE=https://mcp.ai-poker-wizard.app/mcp`，須與 Auth0 API Identifier 與 JWT `aud` 一致，並為核准 client 設 `review:read` grant。
3. 依[部署技能](../.claude/skills/deploy-production/SKILL.md)部署 Workers 並核對[路由邊界](PRODUCTION.md#部署邊界)。保留 `Host`、`Authorization`，僅允許 POST、限制 body 32 KiB，停用 bearer 與 body 日誌。

### ChatGPT 與 Claude 自助連線

[使用者設定](../README.md#在-chatgpt-或-claude-設定賽後複盤-mcp)。Auth0 啟用 `client_id_metadata_document_supported`、RFC 8707 compatibility 與 RFC 9207，保持動態註冊關閉。用 Import from URL 手動匯入下列 CIMD，核對 callback 和驗證方式。

| 平台 | CIMD | Callback | Token endpoint 驗證 |
|---|---|---|---|
| ChatGPT | `https://chatgpt.com/oauth/client.json` | `https://chatgpt.com/connector_platform_oauth_redirect` | `private_key_jwt` |
| Claude | `https://claude.ai/oauth/mcp-oauth-client-metadata` | `https://claude.ai/api/mcp/auth_callback` | `none`，搭配 PKCE |

所有 MCP 應用只開放 `telegram-oidc` 連線，沿用 Auth0 Universal Login 的品牌設定。用 Auth0 內部 Client ID 對正式 MCP API 個別核發 user grant，僅授予 `review:read`。保留現有預註冊應用，將兩個新應用的內部 ID 和完整 CIMD URL 加到 [Post Login Action](../cloudflare/auth0_login.cjs) 的 `APW_CLIENTS` 及私有 `.env.mcp` 的 `APW_OAUTH_CLIENT_IDS`，用逗號分隔並精確比對。分別部署 Action 與 Worker。撤銷時移除該應用的 grant 及兩份清單中的 ID 和 URL，重新部署。

## 驗收

```sh
REVIEW_HOST=mcp.ai-poker-wizard.app
curl -fsS "https://${REVIEW_HOST}/.well-known/oauth-protected-resource/mcp"
curl -isS -X POST "https://${REVIEW_HOST}/mcp"
```

確認前者回傳 `resource=https://mcp.ai-poker-wizard.app/mcp`、後者回 401 challenge。逐一驗證 client 登入、列出工具、查手牌、搜尋文章、過期與登出；以兩位不同 Telegram 使用者交替查詢，確認各自皆可查文章、僅用本人 GTOW 授權，未同步 session 無法取得 solver 資料。

離線驗收（實際 OAuth、代理與瀏覽器 session 另測）：

```sh
uv run --no-project --with-requirements requirements-mcp.txt --with pytest \
  --with pillow --with python-dotenv --with openai \
  python -m pytest -q tests/test_mcp_*.py tests/test_worker_mcp_review.py
```
