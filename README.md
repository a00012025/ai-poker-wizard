# AI Poker Wizard

AI Poker Wizard 是整合 [GTO Wizard](https://www.gtowizard.com/) 的賽後撲克教練。透過 [Telegram Bot](https://t.me/ai_poker_wizard_bot) 或 [Chrome 擴充功能](chrome-extension/README.md) 復盤手牌、找出反覆犯錯的行動線，並在 GTOW Trainer 練習。禁止在對局中使用。

成效看同類情境在真實線上牌局中每 100 次決策的期望值損失（EV loss）是否下降。統計須附樣本數，排除低信心及不適合評分的決策。練習成績只用於追蹤訓練。

## 功能

### 1. 分析一手牌

- 直接用中文或英文描述手牌，取得 grounded GTO 分析。
- 上傳撲克回放截圖，自動辨識牌面、位置、籌碼與行動。
- 支援 preflop 到 river、多輪追問、range 與 combo-level 差異。
- 支援 MTT Chip EV、ICM preflop，以及現金桌常見配置。
- 解析結果會經過撲克規則驗證，避免不合法 action 靜默進入 solver。

### 2. 批次檢查 GGPoker 手牌

- 上傳 GGPoker `.txt` 或 `.zip`，逐 decision 比對 GTO 偏差。
- 回覆 hand ID 可回到單手詳細分析。
- 以 EV loss 呈現錯誤影響，不把單純 frequency 差異誇大成重大失誤。

### 3. 把 GTOW Analyze 變成 Decision Ledger

- Chrome Extension 一鍵同步新上傳的 Analyze hands。
- 保存每個 decision 的 EV loss、spot、stack depth、信心、近似標記與資料來源。
- 自動重建 sessions，完成後可立即復盤最近一場，而不是等到週報。
- 無效、低信心或無法誠實還原的 decision 會被隔離，不污染正式統計。

### 4. 從漏洞產生訓練處方

- `/review`：復盤最近 online session 最昂貴的決策。
- `/sessions`：查看近期 online sessions，點選後重新產生該場復盤。
- `/queue`：管理待練 drill 與待看的重大牌局，並可追溯到來源牌局。
- `/plan`：查看本週訓練計畫；每週日自動挑選新鮮焦點。
- 精確建立或重用 GTOW Drill，固定對應的 action line、位置與 stack scope。
- 讀回 GTOW practiced hands、GTO Score 與 EV loss，追蹤本次處方是否完成。

#### 每日 100 手（本人私訊）

1. 直接輸入 `/today` 只會建立當天缺少的題目。想預先建立可用 `/training` →「重建整套」，選擇本輪 42 組或完整 48 組。同設定會沿用原名。舊題保留，重新開啟 `/today` 會同步未完成的翻前題並把已練手數帶到新設定。
2. 每天從 `/today` 的按鈕開新場，翻前與翻後各 50 手。同步前可分次完成，已記入手數的題目會鎖定。只有指派後開始、GTOW 回報相同 drill ID 的場次才會計入。
3. 練完按「更新進度」或再開 `/today`。台北時間 23:55 也會同步。以兩組都同步達標的日期為準，隔日推進。漏練可接續，超額手數不跨組抵扣。
4. `/training` 顯示當輪每日配對、達標主題數和按手數加權的 GTO Score。「訓練計畫」說明排課原則，「歷輪統計」列出各題累計手數、加權分數、建議複習日、最近兩次滿 50 手的間隔與分數變化。分數變化會受到抽題與變體影響。
5. 每輪 21 個主課日，翻前七種 spot 各練等碼 ChipEV、非對稱 ChipEV、非對稱 ICM 一次。既有指派保留，若選到後面才排的主題，原主題移到該日。每七個訓練日插入一天弱項複習，跨輪連續計數，第一輪 24 天、第二輪 25 天。休息不消耗課表。
6. 弱項按翻前、翻後分別從歷輪已達標的題目挑選，最近 GTO Score 低於 75%、75–未滿 85%、85–未滿 90%、90–未滿 95%、95% 以上分別建議隔 3、7、14、24、36 個日曆日。優先避開兩天內剛練過的主題，依逾期天數、退步幅度、近期與歷史低分排序，同分參考近 90 天線上 ChipEV 同類實戰每百次決策 EV loss（至少 50 筆）。建議日僅供排序。
7. 翻後 10 種主題各練兩次，最後混練 20–100bb 單次加注與 3bet 底池翻牌。七種翻牌第二次聚焦 30–50bb。三條轉牌行動線每輪各用兩個變體，第一輪 30、20bb，第二輪 50、80bb，之後循環。複習沿用最近主課變體。
8. RFI、短碼 RFI、Facing Open 和 BB Defense 各自合併該題所有位置、碼深和有效開池尺寸的 GTOW 策略。只要任一情境有非零繼續頻率就保留，純棄牌則保留到最近可繼續牌兩格內（13×13 牌表，上下左右各算一步）。Facing Open + Call 和 BvB 保留全表。Facing 3bet 混合首次決策與開池後的再決策，維持原設定。
9. 等碼 RFI 練 30–100bb，等碼短碼 RFI 練 10–25bb。非對稱題由 GTOW 混抽 Near、Far 和 Big stack 三類八人桌，ICM 使用千人賽剩 15.2% 的泡沫期。非對稱 RFI 按 GTOW 均碼分組，30、40bb 共 10 種分布，短碼 20bb 共 5 種分布，其餘五題合併這 15 種。均碼不限制 Hero 實際籌碼，50 手也不保證抽遍所有分布。

### 5. 記錄與訓練線下 MTT 手牌

- `/live` 接收一批 shorthand hands，解析、修補、評分並寫入 Ledger。
- 每手可打開 GTOW Study、詢問教練、加入練習或重傳修正。
- `/lives` 可找回最近保存的線下 sessions。
- 線下手是選擇性樣本，只用於復盤與 queue，不會混入 online leak 統計。

## 快速開始

依[擴充功能安裝與配對說明](chrome-extension/README.md#安裝)綁定自己的 GTOW 帳號。配對後可直接傳手牌給 Bot。也可在 GTOW Analyze 上傳手牌後，從擴充功能選「同步手牌到 DB」。

### 分析單手

直接傳文字或截圖，例如：

```text
有效 50bb，CO open 2bb，hero SB AcTh raise 7.5bb，CO call
flop KsKhQd，SB bet 1/4，CO call
turn 3h，SB bet 60%，CO fold
打得合理嗎？
```

訊息提到 `cash`、`現金桌` 或 `ring game` 時會切換到現金桌分析；其餘預設為 MTT。

### 匯入線下手牌（owner）

輸入 `/live`，下一則訊息貼上一批手牌；每手以 `Eff <有效籌碼>` 開頭：

```text
Eff 25bb co raise hero bb call As2s
AhQhJh x b1.2 c
2h x b1.5 f
```

ICM 批次中，每手在 header 寫明階段與已知籌碼；`avg` 會約束 GTOW
config metadata 的 `avg_stack`，未知座位不會被偽造成對稱籌碼：

```text
Icm 30% avg 25bb hero has 28bb hj open ATo btn has 14bb all in hero call
Icm 10% avg 18bb hero has 12bb co open 77 sb has 8bb all in hero call
```

## 常用指令

一般功能：

| 指令 | 說明 |
|---|---|
| `/help` | 使用說明 |
| `/pair` | 配對 Chrome Extension（私訊） |
| `/devices` | 查看同步裝置（私訊） |
| `/revoke <ID>` | 撤銷同步裝置（私訊） |
| `/logout` | 移除 GTOW session 並撤銷裝置 |
| `/clear` | 清除對話上下文 |

在本人私訊中使用個人帳本與訓練。只有管理員能用 `/report` 查看全站彙總。

| 指令 | 說明 |
|---|---|
| `/schedule [on 或 off]` | 查詢、開啟或關閉每日匯入、訓練進度同步與週報。首次成功同步 GTOW 授權時自動開啟，手動關閉後不會再自動開啟 |
| `/ingest` | 增量攝取 GTOW Analyze hands |
| `/fullingest` | 確認後重掃 ledger epoch（2026-03）以來的完整歷史 |
| `/review [session_id]` | 復盤最近或指定 online session |
| `/sessions` | 查看近期 online sessions 並重傳復盤 |
| `/live` | 匯入線下 shorthand hands |
| `/lives` | 查看最近線下 sessions |
| `/today` | 開啟今日訓練、換題及同步進度 |
| `/training` | 查看本輪課表、訓練計畫與歷輪統計 |
| `/drill <GTOW 連結>` | 選擇決策點並建立練習 |
| `/drills` | 批次建立練習 |
| `/queue` | 查看 drill／復盤工作清單 |
| `/plan` | 重送最新每週訓練計畫 |

## 部署

在已完成授權與網域設定的部署主機依[部署流程](.claude/skills/deploy-production/SKILL.md)執行 `bash scripts/deploy.sh`。服務分工、排程、歷史資料維護和回退見[正式環境維運](docs/PRODUCTION.md)。

## 文件

- [`docs/NORTH_STAR.md`](docs/NORTH_STAR.md) — 願景、四層迴圈、指標與不變量
- [`docs/TECHNICAL_OVERVIEW.md`](docs/TECHNICAL_OVERVIEW.md) — 模組、資料流與部署
- [`docs/POST_SESSION_MCP.md`](docs/POST_SESSION_MCP.md) — 賽後 MCP 查詢與授權
- [`docs/phase1-loop-runbook.md`](docs/phase1-loop-runbook.md) — Ledger 與週訓練迴圈驗收
- [`docs/analysis-fidelity-runbook.md`](docs/analysis-fidelity-runbook.md) — Analyzer／grader 保真檢查
- [`docs/GTOW_TOKEN_SYNC_DEPLOY.md`](docs/GTOW_TOKEN_SYNC_DEPLOY.md) — Extension／Edge Function 部署
- [`chrome-extension/README.md`](chrome-extension/README.md) — Extension 安裝、安全與測試
- [`AGENTS.md`](AGENTS.md) — 專案結構、開發流程與測試規範
- [`TODOS.md`](TODOS.md) — 尚未完成的後續工作

## License

MIT
