<p align="center">
  <a href="https://ai-poker-wizard.app/"><img src="cloudflare/deck.webp" width="300" alt="AI Poker Wizard 官網"></a>
</p>

# AI Poker Wizard

**最懂你的個人化撲克成長系統**

從第一張起手牌表到自己的每週訓練計畫，AI Poker Wizard 陪你學策略、問原因、練決策。打完牌，把牌局帶回來，讓 AI 教練和實戰數據幫你決定下一步該練什麼。

[官網](https://ai-poker-wizard.app/) · [免費 MTT 學堂](https://ai-poker-wizard.app/study) · [Telegram 教練](https://t.me/ai_poker_wizard_bot) · [Chrome 側欄](chrome-extension/README.md#安裝) · [MCP 設定](#在-chatgpt-或-claude-設定賽後複盤-mcp) · [常用指令](#常用指令)

**僅供賽後學習與訓練。** 請勿在對局進行中查詢策略。

## 同樣是大盲防守，你該練哪一段？

你和另一位牌手都在大盲位損失不少籌碼。你可能面對按鈕位加注時跟得太寬，他卻是在跟注後遇到翻牌圈小注時棄牌太多。先把這兩個決策拆開，才知道時間該花在哪裡。

| 你想解決的問題 | 可以怎麼做 |
| --- | --- |
| **學觀念**　按鈕位能開多寬？ | 在多桌錦標賽（MTT）學堂切換位置、碼量與賽段，從[按鈕位開池的實例](https://ai-poker-wizard.app/study/lesson/approach-open-button)讀起。 |
| **查策略**　這手跟注和加注差多少？ | 用自己的 [GTO Wizard（GTOW）](https://www.gtowizard.com/) 帳號查詢求解器（Solver）結果，比較各打法的頻率與期望值（EV）。 |
| **做練習**　哪些牌剛好在跟注邊界？ | 在 Chrome 側欄選取決策點，建立同類情境的專項練習（Drill），到 GTOW Trainer 反覆作答。 |
| **問教練**　我的推理漏掉了什麼？ | 把賽後截圖和當時的想法傳給 Telegram 教練，逐街檢討，再追問對手換個下注尺度會怎樣。 |
| **找漏洞**　這是偶發失誤，還是反覆出現的問題？ | 把線上手牌匯入個人決策帳本，依行動路線分組，對照樣本數與累積 EV 損失。 |
| **排課表**　下週先練翻牌前還是翻牌後？ | 用 `/plan` 看每週訓練重點，從 `/queue` 回到待練的牌局，搭配 `/today` 每天兩組各 50 手的練習。 |

**怎麼知道練習有用？** 用 `/training` 追蹤練習成績。新的線上牌局匯入後，再看週報中同類情境每 100 次決策的 EV 損失是否下降。對照訓練內容和樣本數，判斷改善能否歸因於練習。統計排除低信心、不適合評分的決策及線下手牌。

## 快速開始

- **先讀一課**　[公開學堂](https://ai-poker-wizard.app/study)免登入，收錄超過 1,200 篇教材（含歸檔）。想知道圖表怎麼來的，可看[資料口徑與更新方式](docs/MTT_STUDY.md)。
- **先找教材問 AI**　按下方 [MCP 設定](#在-chatgpt-或-claude-設定賽後複盤-mcp)連接 ChatGPT 或 Claude。搜尋文章只需本人 Telegram 授權。
- **用自己的手牌訓練**　準備 Telegram、桌面版 Chrome 和本人 GTOW 帳號。解庫範圍和練習功能依訂閱而定。

### 配對 Telegram 與 Chrome 側欄

1. 在桌面版 Chrome 116 以上前往 [Chrome 線上應用程式商店安裝擴充功能](https://chromewebstore.google.com/detail/ai-poker-wizard/aacckacipmcdnfnoejembkeneabeaeof)，私訊 [@ai_poker_wizard_bot](https://t.me/ai_poker_wizard_bot) 輸入 `/pair`。五分鐘內將 12 碼配對碼貼到擴充功能，按「配對並自動同步」，再登入自己的 GTOW。
2. 確認「帳號與同步」顯示同步成功。傳一手已結束的牌給 Bot，或開啟側欄，輸入手牌與自己的判斷後查詢。
3. 要復盤整場，先將手牌歷史上傳到 GTOW Analyze。待 GTOW 處理完成後，按「同步手牌到 DB」或私訊 `/ingest`。收到完成通知後，用 `/review` 查看最近一場的關鍵決策。
4. 用 `/today` 開始今日練習，或在側欄從分享的手牌建立練習。用 `/training` 查看進度。

### 在 ChatGPT 或 Claude 設定賽後複盤 MCP

MCP（Model Context Protocol）讓聊天助手用唯讀工具搜尋教材、查詢賽後策略，以及讀取本人已同步的線上場次、底牌和行動。只授權信任的客戶端。名稱填 `AI Poker Wizard`，伺服器網址填 `https://mcp.ai-poker-wizard.app/mcp`。兩者都選 **OAuth**，使用平台的用戶端身分文件（CIMD）自動設定，不需填 Client ID 或 Client Secret。

- **[ChatGPT](https://developers.openai.com/plugins/deploy/connect-chatgpt)** 開啟 Plugins → ＋ → Add custom MCP server，輸入名稱與網址，選 OAuth，若有註冊方式選 CIMD。閱讀風險提示後按 Create as a plugin，確認工具並安裝。新對話中輸入 `@` 選取 AI Poker Wizard。
- **[Claude](https://support.claude.com/en/articles/11175166-get-started-with-custom-connectors-using-remote-mcp)** 開啟 Connectors → ＋ Add → Add custom connector，輸入名稱與網址，選 OAuth → Claude’s OAuth client (CIMD)，新增後按 Connect。在對話的 ＋ → Connectors 啟用。

依畫面提示用自己的 Telegram 登入並授權。若沒有新增選項，請確認帳號方案與工作區權限。可先問「請用 AI Poker Wizard 搜尋翻牌圈持續下注的策略文章」測試連線。搜尋文章不需 GTOW，查詢解庫則需先依上方步驟同步自己的 GTOW 授權。

同步手牌後可問「列出我最近三場線上牌局，讓我挑一場，再逐頁看手牌」。選好一手並說明當時思路後，可請 AI 依實際籌碼重算 ChipEV。[分頁、單手詳情與重評限制](docs/POST_SESSION_MCP.md#線上場次與單手復盤)

### 個人排程與授權

首次成功同步 GTOW 授權會自動開啟以下排程。單純取得配對碼不會啟用。時間均為台北時間。

| 時間 | 工作 |
|---|---|
| 每日 05:00 | 增量匯入 GTOW Analyze 手牌 |
| 每日 23:55 | 同步訓練進度 |
| 週日 21:00 | 私訊個人週報與訓練計畫 |

用 `/schedule` 查詢狀態。`/schedule off` 停用自動排程，保留資料與手動匯入功能。後續同步仍維持停用，直到你輸入 `/schedule on`。

Telegram 私訊與從 Bot 發起的匯入可在授權到期後按需換發。自動排程依賴有效授權，過期時工作可能延後。請在登入 GTOW 的瀏覽器中[重新同步](chrome-extension/README.md#同步失敗)，再查看進度。[各入口授權差異](docs/GTOW_TOKEN_SYNC_DEPLOY.md#gtow-授權入口盤點) · [隱私說明](https://ai-poker-wizard.app/privacy)

## 功能

### 1. 分析一手牌

- 直接用中文或英文描述手牌，依據求解器結果分析決策。
- 上傳撲克回放截圖，自動辨識牌面、位置、籌碼與行動。
- 支援 preflop 到 river、多輪追問、range 與 combo-level 差異。
- 支援 MTT Chip EV、ICM preflop，以及現金桌常見配置。
- 解析結果會經過撲克規則驗證，避免不合法 action 靜默進入 solver。

### 2. 批次檢查 GGPoker 手牌

- 上傳 GGPoker `.txt` 或 `.zip`，逐 decision 比對 GTO 偏差。
- 回覆 hand ID 可回到單手詳細分析。
- 以 EV loss 呈現錯誤影響，不把單純 frequency 差異誇大成重大失誤。

### 3. 從 GTOW Analyze 建立決策帳本

- Chrome Extension 一鍵同步新上傳的 Analyze hands。
- 保存每個 decision 的 EV loss、spot、stack depth、信心、近似標記與資料來源。
- 自動重建場次，完成後可立即復盤最近一場。
- 無效、低信心或無法誠實還原的 decision 會被隔離，不污染正式統計。

### 4. 從實戰漏洞安排專項訓練

- `/review`：復盤最近 online session 最昂貴的決策。
- `/sessions`：查看近期 online sessions，點選後重新產生該場復盤。
- `/queue`：管理待練 drill 與待看的重大牌局，並可追溯到來源牌局。
- 用 `/plan` 查看最新的週訓練計畫。週報依行動線分組，按期望值損失排序，頻率用於解釋。
- 精確建立或重用 GTOW Drill，固定對應的 action line、位置與 stack scope。
- 讀回 GTOW practiced hands、GTO Score 與 EV loss，追蹤本次處方是否完成。

#### 每日 100 手

1. 直接輸入 `/today` 只會建立當天缺少的題目。想預先建立可用 `/training` →「重建整套」，選擇本輪 42 組或完整 48 組。同設定會沿用原名。舊題保留，重新開啟 `/today` 會同步未完成的翻前題並把已練手數帶到新設定。
2. 每天從 `/today` 的按鈕開新場，翻前與翻後各 50 手。同步前可分次完成，已記入手數的題目會鎖定。只有指派後開始、GTOW 回報相同 drill ID 的場次才會計入。
3. 練完按「更新進度」或再開 `/today`。已開啟排程時也會自動同步。以兩組都同步達標的日期為準，隔日推進。漏練可接續，超額手數不跨組抵扣。
4. `/training` 顯示當輪每日配對、達標主題數和按手數加權的 GTO Score。「訓練計畫」說明排課原則，「歷輪統計」列出各題累計手數、加權分數、建議複習日、最近兩次滿 50 手的間隔與分數變化。分數變化會受到抽題與變體影響。

<details>
<summary>課表週期、弱項複習與出題設定</summary>

1. 每輪 21 個主課日，翻前七種 spot 各練等碼 ChipEV、非對稱 ChipEV、非對稱 ICM 一次。既有指派保留，若選到後面才排的主題，原主題移到該日。每七個訓練日插入一天弱項複習，跨輪連續計數，第一輪 24 天、第二輪 25 天。休息不消耗課表。
2. 弱項按翻前、翻後分別從歷輪已達標的題目挑選，最近 GTO Score 低於 75%、75–未滿 85%、85–未滿 90%、90–未滿 95%、95% 以上分別建議隔 3、7、14、24、36 個日曆日。優先避開兩天內剛練過的主題，依逾期天數、退步幅度、近期與歷史低分排序，同分參考近 90 天線上 ChipEV 同類實戰每百次決策 EV loss（至少 50 筆）。建議日僅供排序。
3. 翻後 10 種主題各練兩次，最後混練 20–100bb 單次加注與 3bet 底池翻牌。七種翻牌第二次聚焦 30–50bb。三條轉牌行動線每輪各用兩個變體，第一輪 30、20bb，第二輪 50、80bb，之後循環。複習沿用最近主課變體。
4. RFI、短碼 RFI、Facing Open 和 BB Defense 各自合併該題所有位置、碼深和有效開池尺寸的 GTOW 策略。只要任一情境有非零繼續頻率就保留，純棄牌則保留到最近可繼續牌兩格內（13×13 牌表，上下左右各算一步）。Facing Open + Call 和 BvB 保留全表。Facing 3bet 混合首次決策與開池後的再決策，維持原設定。
5. 等碼 RFI 練 30–100bb，等碼短碼 RFI 練 10–25bb。非對稱題由 GTOW 混抽 Near、Far 和 Big stack 三類八人桌，ICM 使用千人賽剩 15.2% 的泡沫期。非對稱 RFI 按 GTOW 均碼分組，30、40bb 共 10 種分布，短碼 20bb 共 5 種分布，其餘五題合併這 15 種。均碼不限制 Hero 實際籌碼，50 手也不保證抽遍所有分布。

</details>

### 5. 記錄與訓練線下 MTT 手牌

- `/live` 接收一批 shorthand hands，解析、修補、評分並寫入 Ledger。
- 每手可打開 GTOW Study、詢問教練、加入練習或重傳修正。
- `/lives` 可找回最近保存的線下 sessions。
- 線下手是選擇性樣本，只用於復盤與 queue，不會混入 online leak 統計。

## 手牌輸入範例

### 分析單手

直接傳文字或截圖。以下是一手可直接送出的牌例。

```text
有效 50bb，CO open 2bb，hero SB AcTh raise 7.5bb，CO call
flop KsKhQd，SB bet 1/4，CO call
turn 3h，SB bet 60%，CO fold
打得合理嗎？
```

訊息提到 `cash`、`現金桌` 或 `ring game` 時會切換到現金桌分析；其餘預設為 MTT。

### 匯入線下手牌

輸入 `/live`，下一則訊息貼上一批手牌。一般手牌以 `Eff <有效籌碼>` 開頭。

```text
Eff 25bb co raise hero bb call As2s
AhQhJh x b1.2 c
2h x b1.5 f
```

ICM 批次中，每手開頭寫明階段與已知籌碼。`avg` 指定 GTOW 配置的平均籌碼，未知座位保留為未知。

```text
Icm 30% avg 25bb hero has 28bb hj open ATo btn has 14bb all in hero call
Icm 10% avg 18bb hero has 12bb co open 77 sb has 8bb all in hero call
```

## 常用指令

請私訊 Bot 使用以下指令。`/report` 僅供管理員查看全站用量彙總。

### 帳號與對話

| 指令 | 說明 |
|---|---|
| `/start`、`/help` | 開始使用、查看說明 |
| `/pair` | 配對 Chrome Extension |
| `/settoken <refresh_token>` | 私訊手動綁定本人的 GTOW 授權。憑證會經過 Telegram，Bot 會嘗試刪除原訊息。建議優先使用擴充功能 |
| `/devices` | 查看同步裝置 |
| `/revoke <ID>` | 撤銷同步裝置 |
| `/logout` | 清除 Bot 端 GTOW 憑證並撤銷所有已配對裝置 |
| `/clear` | 清除對話上下文 |

### 個人帳本與訓練

| 指令 | 說明 |
|---|---|
| `/schedule [on 或 off]` | 查詢、開啟或關閉每日匯入、訓練進度同步與週報 |
| `/ingest` | 增量匯入 GTOW Analyze 手牌 |
| `/fullingest` | 確認後重掃 2026-03-01（台北時間）以來的 GTOW Analyze 歷史 |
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
- [`docs/ROADMAP.md`](docs/ROADMAP.md) — 實作進度與待驗收項目
- [`docs/TECHNICAL_OVERVIEW.md`](docs/TECHNICAL_OVERVIEW.md) — 模組、資料流與部署
- [`docs/POST_SESSION_MCP.md`](docs/POST_SESSION_MCP.md) — 賽後 MCP 查詢、授權與策略文章搜尋
- [`docs/phase1-loop-runbook.md`](docs/phase1-loop-runbook.md) — Ledger 與週訓練迴圈驗收
- [`docs/analysis-fidelity-runbook.md`](docs/analysis-fidelity-runbook.md) — Analyzer／grader 保真檢查
- [`docs/GTOW_TOKEN_SYNC_DEPLOY.md`](docs/GTOW_TOKEN_SYNC_DEPLOY.md) — Extension／Edge Function 部署
- [`chrome-extension/README.md`](chrome-extension/README.md) — Extension 安裝、安全與測試
- [`AGENTS.md`](AGENTS.md) — 專案結構、開發流程與測試規範
- [`TODOS.md`](TODOS.md) — 尚未完成的後續工作

## License

MIT
