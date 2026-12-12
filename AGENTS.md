# AI Poker Wizard 開發指南

Codex 與 Claude Code 共用此檔。`CLAUDE.md` 指向本檔，`.codex/skills` 指向 `.claude/skills`。按[任務索引](.claude/skills/README.md)讀對應的 `SKILL.md`。

## 產品與資料不變量

規劃新功能前先讀 [North Star](docs/NORTH_STAR.md) §2、3、7、13、14。提案須通過 §13，與不變量衝突就修改提案。只做賽後教練與訓練，成效看真實對局每 100 次決策的期望值損失（EV loss）能否按情境可歸因地下降。

- Ledger 統計查詢必須限制 `ledger_hands.source='online'`，過濾低信心與排除項，附樣本數。線下 `live` 是選擇性樣本，限線下復盤與 queue。
- 依 `spot_taxonomy.py` 的行動線（`spot_leaf`、`spot_category`）分組，以平均或總 `ev_loss_bb` 排序。頻率只供解釋。`deviations` 僅存快照，週報統一用 `scorecard.py`。
- GTOW（GTO Wizard）憑證限本人。瀏覽器 access 到期前即使收到 401 也不得 refresh。到期後由 `gto_credentials.py` 以每人 PostgreSQL advisory lock 與持久化 keypair 更新。原始憑證不進 Chrome storage、Git 或日誌。Ingest 子程序只傳 `GTOW_USER_ID` 作身分識別。

## 依任務找入口

- [技術總覽](docs/TECHNICAL_OVERVIEW.md) 收錄模組、資料流與操作文件。Telegram 入口在 `src/main.py`，`src/poker_session.py` 協調 OpenAI 解析與教練流程。
- [手牌分析](.claude/skills/ai-poker-wizard/SKILL.md) 涵蓋輸入與 E2E。[賽後 MCP](docs/POST_SESSION_MCP.md) 說明獨立的授權與查詢邊界。
- [資料庫](.claude/skills/db-query/SKILL.md) schema 變更寫入 `supabase/migrations/`，只用 `supabase db push` 套用，禁止直接用 psql 改 schema。[部署](.claude/skills/deploy/SKILL.md) 入口為 `bash scripts/deploy.sh`。

## 精簡與模組邊界

- 預設刪除。保留行為要能指出產品入口、現役排程、維運操作，或能抓出具體錯誤的獨立驗證。追到註冊表、動態載入、CLI、部署及外部資料契約。只有舊測試、歷史文件或未來可能用到，連同專用依賴一起刪。一次性實驗放在暫存檔。
- 同一條規則只維護一份。依變更原因拆分解析、領域計算、資料存取與呈現，讓入口負責串接。共用函式收斂到擁有規則的模組，呼叫方直接引用。刪掉只轉呼的包裝、相容別名與循環依賴。
- 單檔超過 600 行、函式超過 100 行或開始混合不同職責時，先檢查能刪掉和提取的行為。這是審查提示，禁止靠壓行、切成編號檔案或搬到通用雜物模組達標。PR 計入所有拆出的檔案，分列實作與測試淨增減。
- 每個測試要說得出會攔下的錯誤。單元測試涵蓋規則邊界，整合測試驗證模組間的資料與狀態，端到端測試從公開入口驗證使用者結果。每個錯誤放到能抓到它的最低層，矩陣只跑一次。比較決策、數值、權限與副作用，避開 prompt 全句、SQL 空白、內部呼叫順序和浮動模型信心值。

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
   - `src/poker_session.py` 及以上核心檔案拆出的解析、求解與教練模組
3. [手牌修復](.claude/skills/fix-hand/SKILL.md) 必須逐欄符合使用者提供的期望值，含點數、花色、牌面、行動、位置與人數。用 `scripts/snapshot_test.py` 查原始資料、修正 expected、驗證解析與 solver 輸出，跑指定手牌及完整 snapshot suite。不得放寬預期或略過錯誤。
4. 收尾必跑 `uv run python scripts/agent_change_guard.py --base origin/main`。

## 精簡實作與測試

- 刪除前查清楚產品入口、CLI、排程、動態註冊、設定與文件。只有舊測試呼叫的內部路徑，連同專用設定、假物件與測試一起移除。公開介面或外部整合須先確認使用者與相容性。
- 同一條業務規則只維護一份。讓文字、圖片、批次等入口共用核心，在各自邊界驗證輸入轉換、權限與失敗處理。只有一個呼叫點的轉傳函式，若沒有隔離依賴或表達領域意義就直接內聯。
- 寫測試前先說出它能抓到哪種錯誤。以可觀察結果驗證，例如同一手牌的動作、頻率、尺寸、EV 損失、工具選擇或送信失敗後的歷史狀態。提示詞改寫不應讓測試失敗。精確字串比對留給協定、指定格式與有明確需求的固定文案。
- 用能抓到錯誤的最小範圍測一次。單元測試（預設）驗證單一規則與邊界。整合測試（`pytest.mark.integration`）驗證跨模組的資料、身分、狀態與失敗傳遞。端到端測試（`pytest.mark.e2e`）從公開入口走到可見結果，只替換外部依賴。每案只屬一層，上層避免重跑下層的輸入矩陣。用 `uv run python -m pytest --layer=unit` 分層執行，可替換為 `integration` 或 `e2e`。
- 同規則的不同輸入用參數化案例，保留真實手牌編號、邊界值與反例。用 pytest fixture、monkeypatch 或注入管理外部依賴。外部標記直接放在案例上，避免另維護測試名稱清單。測試不得自行寫入預期答案。
- 大規模精簡要分列實作與測試的淨變化，說明刪掉的行為由哪條現行路徑或哪項測試保障，列出未驗證範圍。行數是追蹤指標，禁止靠壓行、移到資料檔、放寬斷言或排除失敗案例達標。
