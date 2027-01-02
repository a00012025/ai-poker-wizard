# AI Poker Wizard 技術總覽

[啟動與 Bot 指令](../README.md) · [產品不變量](NORTH_STAR.md) · [開發與測試](../AGENTS.md) · [公開 MTT 學堂](MTT_STUDY.md)

業務模組集中在 `src/`。CLI 和維運入口在 `scripts/`，OCR 離線評估使用 `scripts/ocr_benchmark.py --replay predictions.jsonl`。Python 呼叫端直接匯入領域模組，例如 `from src.solver.analyze_hand import analyze_hand_full`。執行回歸測試見 [測試分層與案例索引](../tests/regression/README.md)。

## 賽後單手分析

| 要查的行為 | 程式入口 |
|---|---|
| Telegram 指令、訊息與按鈕 | `cloudflare/telegram.ts` 統一分派私訊指令。選單、場次清單、舊報告瀏覽、排程與對話清除由 TypeScript 處理。手牌、匯入及需分析的互動交給 `src/worker_telegram.py` 與 `src/telegram_bot/bot.py` 註冊的處理器。回填與延遲追蹤見[正式環境](PRODUCTION.md#telegram-回應時間) |
| 文字與圖片解析 | `src/hands/parsing.py`、`src/ocr/image_reader.py` 與 `src/openai_parse_provider.py` |
| 截圖驗證 | `src/ocr/comparison.py` 對照原始手牌，`scripts/ocr_benchmark.py --live` 會將圖片傳給 OpenAI 並產生費用。離線重播見 [ocr-benchmark](../.claude/skills/ocr-benchmark/SKILL.md)。|
| 對話與工具 | `src/poker_session.py` 管理上下文，`src/coach/session_tools.py` 分派工具，`src/solver/queries.py`、`src/solver/icm_range.py`、`src/coach/data_tools.py` 執行查詢 |
| GGPoker 手牌歷史批次評分 | `src/hands/hh_parser.py`、`src/hands/hh_deviation_check.py`、`src/hands/hh_deviation_report.py` |
| 下注規則重播、多街求解與格式化 | `src/solver/analyze_hand.py` 協調單街重播（`street`）和缺解重試（`recovery`），串接 `src/hands/` 的 `input`、`betting`、`depth`、`multiway`、`report` |
| 初次復盤與追問共用的提示、四花色顯示與 MCP 工具 | `src/coach/prompts.py`、`src/hands/card_display.py`、`src/coach/mcp.py` |
| 首次教練回覆與決策節點預查 | `src/coach/initial.py`、`src/coach/context.py` |
| 追問的上下文、工具呼叫與次數上限 | `src/coach/runtime.py`、`src/coach/evidence.py` |
| [策略文章分類、標籤與語意搜尋、每週同步](POST_SESSION_MCP.md#策略文章索引) | `src/strategy/`、`scripts/sync_strategy.py`、`scripts/systemd/` |
| [賽後影片預覽與單段展開](POST_SESSION_MCP.md#影片教學)、[多條件檢索驗證](evals/video-multi-condition.md) | `src/strategy/videos.py`、`src/strategy/video_library.py`、`src/post_session/study_tools.py` |
| [Model Context Protocol（MCP）](POST_SESSION_MCP.md) 的獨立身分驗證、查詢、節點導覽與手牌分析 | `src/post_session_mcp.py`、`src/post_session/` |
| [線上場次分頁、原始手牌與 ChipEV 重評](POST_SESSION_MCP.md#線上場次與單手復盤) | `src/ledger/online_review.py`、`src/post_session/online.py`、`src/solver/tree_policy.py` |
| [MCP 錯誤判讀與工具入口](POST_SESSION_MCP.md#錯誤判讀與工具入口) | `cloudflare/mcp.ts`、`src/post_session/argument_errors.py`、`src/post_session/solver_hints.py`、`src/coach/worker_tools.py` |
| [正式 MCP 使用統計與管理員 `/report`](POST_SESSION_MCP.md#mcp-使用統計) | `cloudflare/mcp.ts`、`src/worker_telegram.py`、`src/telegram_bot/commands.py` |

教練預設使用 `gpt-6.3-astra`，推理等級為 `medium`。初次復盤依序讀取每個 Hero 決策的手牌與範圍策略，同街多次決策分開編號。初次復盤與追問均可透過 Telegram 使用者身分呼叫 MCP 共用工具，HTTP 端沿用 OAuth。教練自行決定是否補查，每次回答預設最多 12 輪、共 24 次工具呼叫。追問附上每個已解決策的 `followup_spot`，沿用行動線換牌面時可直接替換 `board`，用 `query_spot_solution` 查該手牌的策略。系統直接採用模型回答，處理牌面顯示與追問按鈕。模型失敗或沒有產生回答時，由入口處理錯誤，對話歷史保持不變。

MTT ChipEV 的下注尺寸由 `src/solver/tree_policy.py` 選擇。一般手牌預設 Multi。Telegram 可用「這手換成 Single Size」、分析結果下的切換按鈕或截圖說明指定，CLI 使用 `scripts/analyze_hand.py --solution-size single --json '…'`。切換會從原始手牌重播，後續查詢與 Study 連結沿用該手的解，新手牌重新選擇。MCP 參數見[單手選擇下注尺寸](POST_SESSION_MCP.md#單手選擇下注尺寸)。

Live 與自由文字明示至少兩個不同的開局籌碼時，自動選 Single。明確指定的模式優先。Single 使用 `MTTGeneral_8m` 和八個依座位排列的籌碼。等籌碼沿用既有分析深度表。不等籌碼沿用 ICM 的配置距離計算，僅比對已知座位並要求保留未棄牌玩家的覆蓋順序，整手鎖定同一配置。面對全下和跟注且翻前沒有其他加注時，最多檢查四個鄰近配置，跳過無解、無法到達或行動者不符的節點。找不到可用配置就回報無解。不等籌碼近似只供研究，不列入評分統計與訓練佇列。

位置順序依桌型讀 `src/hands/position_constants.py`。ICM（獨立籌碼模型）由 `src/solver/icm_modes.py` 配對賽事階段與籌碼，限翻牌前的配置在翻牌後改用 chip EV。依當前節點的 next-actions 選尺寸，回覆區分實戰尺寸與 solver 近似值。

指定花色時查精確組合，不可拿手牌類別平均代替。組合到達率為零時不能套用整體範圍的行動機率。對手主動下注的範圍與面對 Hero 下注後的回應屬於不同節點。

## 從同步到訓練

1. [Chrome Extension](../chrome-extension/README.md) v3 用可撤銷的裝置憑證呼叫 Cloudflare Worker `apw-api`。`/token` 同步到 `users.gto_*`，`/ingest`、Telegram 與每日排程共用 `gtow_ingest_requests`。憑證更新規則見 [AGENTS.md](../AGENTS.md)，owner CLI 入口是 `src/gtow/owner_token.py`。
2. `cloudflare/cron.ts` 接收每日台北時間 05:00 的排程事件，透過 Supabase RPC 入列，交給 `src/ledger/worker_ingest.py` 認領增量攝取。`src/ledger/ingest.py` 保存原始資料，`src/ledger/distill.py` 產出決策，`src/ledger/ingest_spots.py` 分頁補齊分類，重評決賽桌 ICM，`src/ledger/sessions.py` 重建場次。驗證不符時依 24 小時重掃限制決定是否全量補齊。
3. `src/ledger/session_review.py` 與 `src/ledger/spot_leaderboard.py` 從線上決策產生復盤與排名。`played_depth_bb` 記牌桌深度，`solver_depth_bb` 記實際評分深度。[核對評分差異](analysis-fidelity-runbook.md)。
4. `src/live/shorthand.py` 與 `src/live/parser.py` 解析線下速記，`src/live/replay.py` 重播動作，`src/live/grading.py` 評分，`src/live/decisions.py` 組裝決策資料，`src/live/report.py` 產生報告，僅供線下復盤和練習。`src/training/queue_sources.py` 批次配對決策與去重，`src/training/queue_solver.py` 選取訓練節點與深度，`src/training/queue_feed.py` 合併練習項目，`src/training/queue_audit.py` 驗證與修復，`src/ledger/scorecard.py`、`src/training/plan_scheduler.py` 管理週日 21:00 課表與完成狀態。`src/training/trainer_url.py` 建立連結，`src/training/drill_service.py` 建立或重用練習並讀回成績。[驗收訓練迴圈](phase1-loop-runbook.md)。

## 配置與部署

- `src/gtow/cache.py` 在本機使用 `GTO_CACHE_DIR`（預設 `.gto_cache/`）。Worker 的記憶體快取在請求結束後丟棄。
- DB 快照先讀 Git 的固定 solver 節點。缺少的回應存放在 `${XDG_CACHE_HOME:-~/.cache}/ai-poker-wizard/snapshots`，與線上快取隔離。跨機器比對請使用同一份快取，重新求解可能造成組合數或頻率變化。

- [.env.example](../.env.example) 列出可覆寫的模型與工具上限。未設定時的預期值見 [模型設定測試](../tests/regression/test_coach_model_defaults.py)。
- 配對、攝取與訓練需要 `SUPABASE_CONN`。裝置同步的 `GTOW_SYNC_PEPPER` 須與 Worker 和舊版 Edge Function 相同且至少 32 字元。`OWNER_CHAT_ID` 是本機 CLI 的預設身分。Telegram 私訊以發送者或按鈕點擊者識別本人，`ADMIN_CHAT_ID` 僅控制 `/report`。Bot 會在授權過期時按需自動換發。各入口差異見 [GTOW 授權入口盤點](GTOW_TOKEN_SYNC_DEPLOY.md#gtow-授權入口盤點)。
- 公開 Worker 處理網站、API 和 MCP。私有 Python Worker 執行教練、求解、批次匯入與週報。私有資料庫服務使用 Hyperdrive 連接 Supabase。服務分工見[正式環境拓撲](PRODUCTION.md#部署邊界)。
- [部署流程](../.claude/skills/deploy-production/SKILL.md) 透過 `bash scripts/deploy.sh` 一次更新 Supabase、Cloudflare Workers、Queue、排程和 Telegram webhook。[同步設定與復原](GTOW_TOKEN_SYNC_DEPLOY.md)。
