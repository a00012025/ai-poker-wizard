# AI Poker Wizard 技術總覽

[啟動與 Bot 指令](../README.md) · [產品不變量](NORTH_STAR.md) · [開發與測試](../AGENTS.md)

## 賽後單手分析

| 要查的行為 | 程式入口 |
|---|---|
| Telegram 指令、訊息與按鈕 | `src/telegram_bot/bot.py` 註冊處理器，同目錄的 `delivery`、`uploads`、`live`、`queue`、`drills` 分工處理 |
| 文字與圖片解析、OCR 低信心回退 | `src/hand_parsing.py`、`image_hand_reader.py`、`image_hand_rules.py` 與 `openai_parse_provider.py` |
| OCR 牌局重建 | `scripts/ocr/n8_parser.py` 組裝牌局，`n8_actions` 重播動作，`n8_investments` 計算投入，`effbb` 估計有效籌碼 |
| 對話與工具 | `src/poker_session.py` 管理上下文，`solver_queries.py`、`icm_range.py`、`coach_data_tools.py` 執行查詢 |
| GGPoker 手牌歷史批次評分 | `scripts/hh_parser.py`、`hh_deviation_check.py`、`hh_deviation_report.py` |
| 下注規則重播、多街求解與格式化 | `scripts/analyze_hand.py` 串接 `hand_input`、`hand_betting`、`hand_depth`、`hand_multiway`、`hand_report` |
| 初次復盤與追問共用的提示、四花色顯示與 MCP 工具 | `scripts/coach_prompts.py`、`scripts/card_display.py`、`src/coach_mcp.py` |
| 首次教練回覆、事實檢查與失敗時的固定教學卡 | `scripts/coach_teaching.py` 組合 `coach_decisions`、`coach_ranges`、`coach_responses`，由 `coach_audit` 稽核 |
| 追問的證據規劃、工具次數上限、回答驗證與修正 | `scripts/coach_runtime.py`、`coach_evidence.py` |
| [Model Context Protocol（MCP）](POST_SESSION_MCP.md) 的獨立身分驗證、查詢、節點導覽與手牌分析 | `src/post_session_mcp.py`、`src/mcp_*.py` |

教練預設使用 `gpt-6.3-astra`，推理等級為 `medium`。初次復盤依序讀取每個 Hero 決策的手牌與範圍策略，同街多次決策分開編號。初次復盤與追問均可透過 Telegram 使用者身分呼叫 MCP 共用工具，HTTP 端沿用 OAuth。教練回覆依決策證據檢查組合、數字與判斷。數字比對無法保證每個頻率都對應正確的動作與節點。

MTT ChipEV 的下注尺寸由 `scripts/solver_tree_policy.py` 選擇。一般手牌預設 Multi。Telegram 可用「這手換成 Single Size」、分析結果下的切換按鈕或截圖說明指定，CLI 使用 `scripts/analyze_hand.py --solution-size single --json '…'`。切換會從原始手牌重播，後續查詢與 Study 連結沿用該手的解，新手牌重新選擇。MCP 參數見[單手選擇下注尺寸](POST_SESSION_MCP.md#單手選擇下注尺寸)。

Live 與自由文字明示至少兩個不同的開局籌碼時，自動選 Single。明確指定的模式優先。Single 使用 `MTTGeneral_8m` 和八個依座位排列的籌碼。等籌碼沿用既有分析深度表。不等籌碼沿用 ICM 的配置距離計算，僅比對已知座位並要求保留未棄牌玩家的覆蓋順序，整手鎖定同一配置。面對全下和跟注且翻前沒有其他加注時，最多檢查四個鄰近配置，跳過無解、無法到達或行動者不符的節點。找不到可用配置就回報無解。不等籌碼近似只供研究，不列入評分統計與訓練佇列。

位置順序依桌型讀 `scripts/position_constants.py`。ICM（獨立籌碼模型）由 `icm_modes.py` 配對賽事階段與籌碼，限翻牌前的配置在翻牌後改用 chip EV。依當前節點的 next-actions 選尺寸，回覆區分實戰尺寸與 solver 近似值。

指定花色時查精確組合，不可拿手牌類別平均代替。組合到達率為零時不能套用整體範圍的行動機率。對手主動下注的範圍與面對 Hero 下注後的回應屬於不同節點。

## 從同步到訓練

1. [Chrome Extension](../chrome-extension/README.md) 用可撤銷的裝置憑證呼叫 `gtow-sync`。`/token` 同步到 `users.gto_*`，`/ingest`、Telegram 與每日排程共用 `gtow_ingest_requests`。憑證更新規則見 [AGENTS.md](../AGENTS.md)，owner CLI 入口是 `scripts/gto_owner_token.py`。
2. `src/main.py` 以台北時間每日 05:00 排入增量攝取，每 5 秒由 `src/ingest_runner.py` 輪詢。`ledger_ingest.py` 保存原始資料，`ledger_distill.py` 產出決策，`backfill_spots.py` 回填分類，重評決賽桌 ICM，`ledger_sessions.py` 重建場次。驗證不符時依 24 小時重掃限制決定是否全量補齊。
3. `session_review.py` 與 `spot_leaderboard.py` 從線上決策產生復盤與排名。`played_depth_bb` 記牌桌深度，`solver_depth_bb` 記實際評分深度。[核對評分差異](analysis-fidelity-runbook.md)。
4. `live_shorthand.py` 與 `live_parser.py` 解析線下速記，`live_flow.py` 評分，`live_report.py` 產生報告，僅供線下復盤和練習。`queue_sources.py` 批次配對決策與去重，`queue_solver.py` 選取訓練節點與深度，`queue_feed.py` 合併練習項目，`scorecard.py`、`plan_scheduler.py` 管理週日 21:00 課表與完成狀態。`gtow_trainer_url.py` 建立連結，`gtow_drill_service.py` 建立或重用練習並讀回成績。[驗收訓練迴圈](phase1-loop-runbook.md)。

## 配置與部署

- [.env.example](../.env.example) 列出可覆寫的模型與工具上限。範例的 `OPENAI_COACH_MODEL` 會覆寫程式預設，未設定時的預期值見 [模型設定測試](../scripts/regression_tests/test_coach_model_defaults.py)。
- 配對、攝取與訓練需要 `SUPABASE_CONN`。裝置同步的 `GTOW_SYNC_PEPPER` 須與 Edge Function 相同且至少 32 字元。`OWNER_CHAT_ID` 可指定帳本使用者。
- [Compose](../docker-compose.yml) 使用 NVIDIA runtime。`scripts/run_bot_and_mcp.py` 在未提供 MCP 授權設定時只啟動 Bot，完整設定才同時啟動兩個程序，缺部分欄位會停止啟動。
- [部署流程](../.claude/skills/deploy/SKILL.md) 包含 migration、資料回填、Edge Function 與容器更新。[首次設定與復原](GTOW_TOKEN_SYNC_DEPLOY.md)。
