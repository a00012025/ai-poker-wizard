# AI Poker Wizard 開發指南

Codex 與 Claude Code 共用此檔。`CLAUDE.md` 指向本檔，`.codex/skills` 指向 `.claude/skills`。按[任務索引](.claude/skills/README.md)讀對應的 `SKILL.md`。

## 產品與資料不變量

規劃新功能前先讀 [North Star](docs/NORTH_STAR.md) §2、3、7、13、14。提案須通過 §13，與不變量衝突就修改提案。只做賽後教練與訓練，成效看真實對局每 100 次決策的期望值損失（EV loss）能否按情境可歸因地下降。

- Ledger 統計查詢必須限制 `ledger_hands.source='online'`，過濾低信心與排除項，附樣本數。線下 `live` 是選擇性樣本，限線下復盤與 queue。
- 依 `spot_taxonomy.py` 的行動線（`spot_leaf`、`spot_category`）分組，以平均或總 `ev_loss_bb` 排序。頻率只供解釋。`deviations` 僅存快照，週報統一用 `scorecard.py`。
- GTOW（GTO Wizard）憑證限本人。瀏覽器 access 到期前即使收到 401 也不得 refresh。到期後由 `gto_credentials.py` 以每人 PostgreSQL advisory lock 與持久化 keypair 更新。原始憑證不進 Chrome storage、Git 或日誌。Ingest 子程序只傳 `GTOW_USER_ID` 作身分識別。

## 依任務找入口

- [技術總覽](docs/TECHNICAL_OVERVIEW.md) 收錄模組、資料流與操作文件。Telegram 入口在 `src/main_gemini.py`，`src/gemini_session.py` 保留舊檔名，解析與教練使用 OpenAI。
- [手牌分析](.claude/skills/ai-poker-wizard/SKILL.md) 涵蓋輸入與 E2E。[賽後 MCP](docs/POST_SESSION_MCP.md) 說明獨立的授權與查詢邊界。
- [資料庫](.claude/skills/db-query/SKILL.md) schema 變更寫入 `supabase/migrations/`，只用 `supabase db push` 套用，禁止直接用 psql 改 schema。[部署](.claude/skills/deploy/SKILL.md) 入口為 `bash scripts/deploy.sh`。

## Worktree 與 PR

純讀取留在主目錄。所有修改（含 skill 與手牌修復）都先開獨立 worktree，從最新 main 建立對應的 `feat/`、`fix/`、`refactor/` 等分支。例如在主目錄執行

```bash
git fetch origin main
git pull --ff-only origin main
git worktree add -b fix/hand-parser ~/ai-poker-wizard-hand-parser origin/main
cd ~/ai-poker-wizard-hand-parser
ln -s ~/ai-poker-wizard/.env .env
```

- 使用 `uv` 建立或重用 Python 環境、安裝依賴及執行工具。臨時 Python 寫在 gitignored 的 `scripts/_tmp.py`，以 python-dotenv 載入環境，勿在 shell 載入 .env。完成後清掉本次臨時檔與專用環境。
- 在 worktree 修改、驗證、commit，然後 `git push -u origin HEAD` 與 `gh pr create` 發 PR review。
- 合併後確認已提交、無未存變更或相依程序，再從主目錄 `git worktree remove <path>` 移除本次所有 worktree（含 detached baseline），用 `git worktree list` 確認。仍在使用就保留並說明。勿強制刪除或清理他人 worktree。

## 測試與修復

1. 所有改變行為的修復、功能、重構、prompt、hook、skill 或 provider 整合先載入 [testable-change](.claude/skills/testable-change/SKILL.md)。先寫可重現失敗的離線行為測試，再改實作。每個 bug 都要加回歸測試。Telegram、LLM、DB、GTOW 留在 adapter，以注入或 fake 測核心，外部測試另標記。
2. 先跑相關測試。聊天行為變更必跑 `uv run python scripts/run_chat_contracts.py`。改到下列任一檔案，提交前必跑 `uv run python scripts/regression_test.py` 並全部通過。新增核心案例放入 [對應 pytest 模組](scripts/regression_tests/README.md)，保留 CLI 入口。
   - `scripts/analyze_hand.py`、`scripts/gto_api.py`、`scripts/gto_formatter.py`、`scripts/icm_modes.py`
   - `src/gemini_session.py`
3. [手牌修復](.claude/skills/fix-hand/SKILL.md) 必須逐欄符合使用者提供的期望值，含點數、花色、牌面、行動、位置與人數。用 `scripts/snapshot_test.py` 查原始資料、修正 expected、驗證解析與 solver 輸出，跑指定手牌及完整 snapshot suite。不得放寬預期或略過錯誤。
4. 收尾必跑 `uv run python scripts/agent_change_guard.py --base origin/main`。
