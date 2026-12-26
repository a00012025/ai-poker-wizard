# AI Poker Wizard 開發指南

Codex 與 Claude Code 共用此檔。`CLAUDE.md` 指向本檔，`.codex/skills` 指向 `.claude/skills`。按[任務索引](.claude/skills/README.md)讀對應的 `SKILL.md`。

## 產品與資料不變量

規劃新功能前先讀 [North Star](docs/NORTH_STAR.md) §2、3、7、8、13、14。提案須通過 §13，與不變量衝突就修改提案。只做賽後教練與訓練，成效看真實對局每 100 次決策的期望值損失（EV loss）能否按情境可歸因地下降。

- Ledger 統計查詢必須限制 `ledger_hands.source='online'`，過濾低信心與排除項，附樣本數。線下 `live` 是選擇性樣本，限線下復盤與 queue。
- 依 `src/ledger/spot_taxonomy.py` 的行動線（`spot_leaf`、`spot_category`）分組，以平均或總 `ev_loss_bb` 排序。頻率只供解釋。`deviations` 僅存快照，週報統一用 `src/ledger/scorecard.py`。
- GTOW（GTO Wizard）憑證限本人。瀏覽器 access 到期前即使收到 401 也不得 refresh。Telegram 私訊 /settoken 設定本人的 refresh token。Worker 與本機 CLI 在缺少有效 access 時可自行換發，共用每人 PostgreSQL advisory lock 與持久化 keypair。原始憑證不進 Chrome storage、Git 或日誌。Ingest 子程序只傳 `GTOW_USER_ID` 作身分識別。

## 依任務找入口

- 新增或修改 MTT 學堂文章、圖表與互動工具前，先讀[寫作與共用用語表](docs/MTT_STYLE.md)。

- [技術總覽](docs/TECHNICAL_OVERVIEW.md) 收錄模組、資料流與操作文件。Telegram 由 `cloudflare/worker.js` 分派，快速回覆見 `cloudflare/telegram.ts`，佇列處理見 `src/worker_telegram.py` 和 `src/telegram_webhook.py`。
- [手牌分析](.claude/skills/analyze-poker-hand/SKILL.md) 涵蓋輸入與 E2E。[賽後 MCP](docs/POST_SESSION_MCP.md) 說明獨立的授權與查詢邊界。
- 查資料用[唯讀查詢](.claude/skills/query-supabase-readonly/SKILL.md)。Schema 變更寫入 `supabase/migrations/`，只用 `supabase db push` 套用，禁止直接用 psql 改 schema。[部署](.claude/skills/deploy-production/SKILL.md) 入口為 `bash scripts/deploy.sh`。

## 精簡與模組邊界

- `scripts/` 限 CLI 參數、環境、輸出與維運。業務規則由 `src/<領域>/` 擁有，入口與測試直接匯入 `src.*`。領域模組不反向匯入腳本、不修改搜尋路徑。回歸案例放 `tests/regression/`，共用資料放 `tests/fixtures/`。
- 截圖辨識由 OpenAI Vision 與撲克規則驗證。離線基準使用固定預測重播，實際圖片 API 會產生成本。更改快照須有原圖、原文或可重播的 solver 證據。

- 預設刪除。保留行為要能指出產品入口、現役排程、維運操作，或能抓出具體錯誤的獨立驗證。追到註冊表、動態載入、CLI、部署及外部資料契約。只有舊測試、歷史文件或未來可能用到，連同專用依賴一起刪。一次性實驗放在暫存檔。
- 同一條規則只維護一份。依變更原因拆分解析、領域計算、資料存取與呈現，讓入口負責串接。共用函式收斂到擁有規則的模組，呼叫方直接引用。刪掉只轉呼的包裝、相容別名與循環依賴。
- 單檔超過 600 行、函式超過 100 行或開始混合不同職責時，先檢查能刪掉和提取的行為。這是審查提示，禁止靠壓行、切成編號檔案或搬到通用雜物模組達標。PR 計入所有拆出的檔案，分列實作與測試淨增減。
- 每個測試要能指出攔下的錯誤。比較決策、數值、權限與副作用，避開 prompt 全句、SQL 排版、內部呼叫順序和浮動信心值。精確字串留給協定、指定格式與固定文案。
- 用能抓到錯誤的最小範圍測一次。單元測試（預設）驗證單一規則與邊界。整合測試（`pytest.mark.integration`）驗證跨模組的資料、身分、狀態與失敗傳遞。端到端測試（`pytest.mark.e2e`）從公開入口走到可見結果，只替換外部依賴。每案只屬一層，上層避免重跑下層的輸入矩陣。用 `uv run python -m pytest --layer=unit` 分層執行，可替換為 `integration` 或 `e2e`。
- 同規則的不同輸入用參數化案例，保留真實手牌編號、邊界值與反例。只在外部服務、時鐘或昂貴 I/O 邊界注入替身，保留被驗證的判斷與資料轉換。併發測試等實際事件或鎖狀態，逾時只用來防止掛起。測試不得自行寫入預期答案。
- 測試層級與所需資源分開標記。手牌來自截圖但只消費已解析資料時，依實際需要標記 GTOW 或留在離線套件。上層新增第二個案例前，先指出第一個無法攔下的串接錯誤。
- 大量刪測試時，先比對前後執行分支，再刻意反轉關鍵判斷確認保留案例會失敗。分列實作與測試的淨變化，說明刪掉的行為由哪條現行路徑或哪項測試保障，列出未驗證範圍。行數是追蹤指標，禁止靠壓行、移到資料檔、放寬斷言或排除失敗案例達標。
- 熱路徑先量測。批次查詢保留原順序、重複項與缺漏位置，快取限於同一使用者與操作。用相同資料比對輸出與查詢次數，記錄量測範圍，避免用固定耗時當測試門檻。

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
2. 先跑相關測試。聊天行為變更必跑 `uv run python scripts/run_chat_contracts.py`。改到下列任一檔案，提交前必跑 `uv run python scripts/regression_test.py` 並全部通過。新增核心案例放入 [對應 pytest 模組](tests/regression/README.md)，保留 CLI 入口。
   - `src/solver/analyze_hand.py`、`src/gtow/api.py`、`src/solver/gto_formatter.py`、`src/solver/icm_modes.py`
   - `src/poker_session.py` 及以上核心檔案拆出的解析、求解與教練模組
3. [手牌修復](.claude/skills/fix-hand/SKILL.md) 必須逐欄符合使用者提供的期望值，含點數、花色、牌面、行動、位置與人數。用 `scripts/snapshot_test.py` 查原始資料、修正 expected、驗證解析與 solver 輸出，跑指定手牌及完整 snapshot suite。不得放寬預期或略過錯誤。
4. 收尾必跑 `uv run python scripts/agent_change_guard.py --base origin/main`。
