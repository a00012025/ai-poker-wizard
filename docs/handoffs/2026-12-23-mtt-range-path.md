# MTT 學堂閱讀路徑與交接

**第一次讀，從[開池的範圍怎麼建立](https://ai-poker-wizard.app/study/lesson/core-rfi)開始，依序走完七章 39 課。** 已經知道自己在哪裡卡住，可以直接查下表的決策。先固定一個情境，看雙方整段範圍，再改一個條件。牌例放在課末，需要核對某一手才點開。

[課程地圖](https://ai-poker-wizard.app/study) · [進階專題](https://ai-poker-wizard.app/study#advanced) · [給 AI 讀的目錄](https://ai-poker-wizard.app/study.md) · [待辦與 24 題對照](../MTT_STUDY_TODO.md) · [寫作規範](../MTT_STYLE.md)

## 七章怎麼讀

| 先讀哪一章 | 讀完要能換一個條件再判斷 | 想多看一組比較 |
| --- | --- | --- |
| 01 [對稱碼量翻前](https://ai-poker-wizard.app/study#chapter/1) · 7 課 | 從開池、面對開池、BB 防守，讀到 3bet、squeeze 和盲戰。換開池方後，哪些牌願意跟你的全下？哪些原本可以平跟的牌開始適合再加注？ | [30bb SB 面對不同位置](https://ai-poker-wizard.app/study/lesson/core-open) · [25bb 有人平跟，先看誰還沒行動](https://ai-poker-wizard.app/study/lesson/squeeze-quarter-price) |
| 02 [非對稱碼量](https://ai-poker-wizard.app/study#chapter/2) · 7 課 | 固定自己和開池方的籌碼，換身後的人。有人跟進來時，誰能贏主池、誰還能爭邊池？ | [兩盲有多少可以跟](https://ai-poker-wizard.app/study/lesson/core-chip-rfi) · [多一家跟注後再擠壓](https://ai-poker-wizard.app/study/lesson/core-chip-squeeze) |
| 03 [賽程中的 ICM](https://ai-poker-wizard.app/study#chapter/3) · 7 課 | 先看接近泡沫後，誰的棄牌率、平跟和全下變了。再回頭看哪些牌善用阻擋效果，哪些牌被跟注時還有優勢。 | [從 30bb UTG 開始](https://ai-poker-wizard.app/study/lesson/approach-open-ace) · [BB 只剩 4bb](https://ai-poker-wizard.app/study/lesson/bubble-four-blinds) |
| 04 [決賽桌](https://ai-poker-wizard.app/study#chapter/final-table) · 3 課 | 先看兩人打光後各剩多少，再比較失去籌碼的代價。最短碼換位置，能全下的牌和能跟注全下的牌都可能改變。 | [面對全下](https://ai-poker-wizard.app/study/lesson/core-final-catch) · [遇到 4bet](https://ai-poker-wizard.app/study/lesson/core-final-four) |
| 05 [PKO 賞金賽](https://ai-poker-wizard.app/study#chapter/pko) · 3 課 | 哪一家拿得到賞金？對手願意放寬跟注時，哪些牌要減少詐唬、哪些牌能拿更多價值？ | [100bb 的 TT 和 AA](https://ai-poker-wizard.app/study/lesson/core-pko-deep) · [BTN 4bet 後面對全下](https://ai-poker-wizard.app/study/lesson/ft-last-chip) |
| 06 [翻牌攻防](https://ai-poker-wizard.app/study#chapter/4) · 8 課 | 先區分單加注、3bet 和 4bet 底池。看兩邊怎麼到翻牌，再問願意跟小注、跟大注和過牌加注的牌各有哪些。 | [13 類翻牌](https://ai-poker-wizard.app/study#advanced/boards) · [CO 對 BB 的 A74 彩虹面](https://ai-poker-wizard.app/study/lesson/co-bb-a74-rainbow) |
| 07 [轉牌與綜合應用](https://ai-poker-wizard.app/study#chapter/5) · 4 課 | 翻牌都過、下注被跟、過牌加注被跟，兩家留下的牌不同。換一張轉牌，哪些強牌少了，誰有理由率先下注？ | [大盲主動下注](https://ai-poker-wizard.app/study/lesson/core-turn-xx) · [第二槍](https://ai-poker-wizard.app/study/lesson/core-turn-bc) · [過牌加注之後](https://ai-poker-wizard.app/study/lesson/core-turn-xrc) |

## 三條可以直接跟著讀的比較

### 接近泡沫時，哪一段開池範圍最容易記錯？

1. 固定全桌 30bb，讀 [UTG](https://ai-poker-wizard.app/study/lesson/approach-open-ace) → [中位](https://ai-poker-wizard.app/study/lesson/approach-open-connectors) → [CO、BTN](https://ai-poker-wizard.app/study/lesson/approach-open-button) → [小盲](https://ai-poker-wizard.app/study/lesson/approach-open-small)。每次先比較 Chip EV、剩 25%、18%、16% 和 15.2%，再換位置。A9o 只是一個例子，關鍵是不同花大牌、同花連張、小對子誰先離開，誰又回來。
2. 固定位置再換深度。[20bb 的 UTG 和 BTN](https://ai-poker-wizard.app/study/lesson/icm-20-open-by-seat)可能往不同方向調整。[BB 從 20bb 變成 25bb](https://ai-poker-wizard.app/study/lesson/icm-bb-vs-button-depth)後，再看 [CO 兩次都開約 34%](https://ai-poker-wizard.app/study/lesson/icm-cutoff-rebuild)卻換掉哪些牌。最後把 [UTG 的 A9o](https://ai-poker-wizard.app/study/lesson/icm-utg-depth)放回 20、25、30、35、40、50bb 比較。
3. 接著看[中位的同花連張](https://ai-poker-wizard.app/study/lesson/icm-mid-depth)和[50bb 兩盲反而少棄牌](https://ai-poker-wizard.app/study/lesson/icm-late-depth)。比較的是哪些牌進來、哪些牌換了打法。拿到小盲，再看[剩 160 人和 152 人時的 limp 範圍](https://ai-poker-wizard.app/study/lesson/icm-limp-depth)。
4. 換成[大盲拿 AKo](https://ai-poker-wizard.app/study/lesson/icm-big-blind-ace-king)，看不同位置的開池者會用什麼牌繼續。接著固定[全桌 30bb，比較 UTG 和 HJ 開池](https://ai-poker-wizard.app/study/lesson/icm-early-threebet)。BB 少用 JJ 加注，為什麼 UTG 的 QQ 和 TT 會受相反的影響？再換成[同桌的 LJ 28bb 和 HJ 38bb](https://ai-poker-wizard.app/study/lesson/icm-cover-threebet)，確認 BB 面對誰才擔心出局。換回開池方，分清楚 [BTN 遇到 3bet](https://ai-poker-wizard.app/study/lesson/icm-button-threebet-20)、[面對全下時的 77 與 AJo](https://ai-poker-wizard.app/study/lesson/icm-twenty-call-equity)和 [UTG 的 4bet](https://ai-poker-wizard.app/study/lesson/icm-ace-fourbet)。[50bb 走到 5bet](https://ai-poker-wizard.app/study/lesson/icm-bb-fivebet)時，CO 和 BTN 願意跟注的牌還剩哪些？先扣掉前面已經棄牌、平跟或直接全下的組合。
5. 回到[泡沫期短碼](https://ai-poker-wizard.app/study#advanced/decisions-icm-short-rfi)。BB 只剩 4bb，跟注後還能留 2bb。跟注最小加注和直接面對全下，是兩個不同的決定。換成 [SB 剩 10bb](https://ai-poker-wizard.app/study/lesson/approach-lojack-small)，看 UTG+1 的 KQo 遇到 4bb 為什麼比遇到 10bb 更常棄牌。

### 同樣有人平跟，為什麼換一個座位就要重算？

[25bb 做 squeeze](https://ai-poker-wizard.app/study/lesson/squeeze-quarter-price) → [面對全下誰還沒行動](https://ai-poker-wizard.app/study/lesson/squeeze-quarter-behind) → [第三家的冷 4b](https://ai-poker-wizard.app/study/lesson/squeeze-quarter-ten-block) → [平跟方再度面對加注](https://ai-poker-wizard.app/study/lesson/squeeze-quarter-twice) → [做 squeeze 的 BB 遇到全下](https://ai-poker-wizard.app/study/lesson/squeeze-quarter-open-stays) → [已經一推一跟](https://ai-poker-wizard.app/study/lesson/squeeze-quarter-paid-tens)。這六課按誰做決定來讀。再換成 [50bb LJ 的 ATs 和 AJs](https://ai-poker-wizard.app/study/lesson/field-squeeze-ten)，檢查哪一張牌會擋到 BTN 本來要棄的組合。如果你是先平跟的那一家，讀[40、50bb 面對 squeeze](https://ai-poker-wizard.app/study/lesson/core-squeeze-last-call)，比較前面還有人沒決定和自己最後行動的差別。

把「誰先跟」當成下一個變數。圖表有底線的列名或數字可以直接查到那一手的範圍與 EV。

1. [30bb，LJ 先跟，HJ 拿 99](https://ai-poker-wizard.app/study/lesson/squeeze-inside-nines#part-8)。跟注需要的勝率降了，為什麼拿 99 反而要棄？換成 TT，先數 LJ 和 BTN 的 99。
2. [35bb，拿 TT 的位置從 BTN 換到 BB](https://ai-poker-wizard.app/study/lesson/squeeze-middle-tens#part-2)。對照背後還有幾家能跟注，再比較對手的全下範圍。
3. [40bb，CO 的 88](https://ai-poker-wizard.app/study/lesson/squeeze-thirty-five-queen#part-9)。LJ 先跟，BTN 加到 8.1bb 或直接全下，CO 跟了以後還有沒有機會在翻牌向兩家拿價值？
4. [50bb，八個三人底池的 AKo](https://ai-poker-wizard.app/study/lesson/core-squeeze-last-call#part-9)。先數拿掉一張 A 和一張 K 之後還有多少大對子，再看有幾組 AQ 會跟。回到 [KQs 面對 4bet](https://ai-poker-wizard.app/study/lesson/squeeze-thirty-five-queen#part-11)，試著把勝率相近、跟注價格不同的兩個決定分開。

### 翻牌打大注，轉牌還能接著打嗎？

從 [A 高乾面](https://ai-poker-wizard.app/study/lesson/family-aceDry)看整類牌面的趨勢，再進 [30bb CO 對 BB 的 A74 彩虹面](https://ai-poker-wizard.app/study/lesson/co-bb-a74-rainbow)看不同尺寸各留下哪些牌。接著換成 [BB 防守](https://ai-poker-wizard.app/study/lesson/core-blinds-ip)和[轉牌第二槍](https://ai-poker-wizard.app/study/lesson/core-turn-bc)。如果翻牌雙方過牌，改從 [K72 的轉牌](https://ai-poker-wizard.app/study/lesson/core-turn-king-probe)看 BB 主動下注和 CO 延後下注。換牌面後重新確認底池和前一街行動，不能把不同牌局的數字接在一起。

想從同一張翻牌一路讀到轉牌，可以選[盲戰 A🔷6♠️2❤️](https://ai-poker-wizard.app/study/lesson/blind-flop-ace) → [轉牌 9☘️](https://ai-poker-wizard.app/study/lesson/blind-turn-king-nine)。注意前面是誰先下注，還有這一注篩掉了哪些手牌。小盲過牌跟注之後，20bb 和 50bb 都能走到 11.2bb 的底池，但跟進來的範圍和剩下的籌碼都不同。

## 怎麼查一手牌

在正文的 13×13 圖點一手牌，再切換位置或階段。矩陣會保留你點的那一格，斜線格可能是前面就沒走到這裡，也可能是權重低於收錄門檻。已有逐手明細時，點「看該位置的 EV」會另開同一個決策和同一手牌。從文章上方複製，會一併帶上條件、圖表文字和查核連結。

## 這次整併的範圍

**依 2026 年 12 月的課程目錄，主課及專題共 525 篇。** 七章主課 39 篇，進階 486 篇。另有 5 篇歷史牌局復盤與 3,008 則可查的牌例，兩者都不計入學習路徑的閱讀量。

| 主題 | 主課 | 進階 | 主文合計 | 其中待修 | 另附牌例 |
| --- | ---: | ---: | ---: | ---: | ---: |
| Chip EV 對稱碼量 | 7 | 133 | 140 | 0 | 678 |
| Chip EV 非對稱碼量 | 7 | 36 | 43 | 0 | 163 |
| ICM | 7 | 101 | 108 | 0 | 397 |
| 決賽桌 | 3 | 31 | 34 | 0 | 239 |
| PKO | 3 | 52 | 55 | 0 | 279 |
| 翻牌 | 8 | 66 | 74 | 0 | 961 |
| 轉牌 | 4 | 62 | 66 | 0 | 291 |
| 綜合反例 | 0 | 5 | 5 | 0 | 0 |
| **合計** | **39** | **486** | **525** | **0** | **3,008** |

「待修」只統計本輪已排入重寫的主文。解庫缺少的整批報表、極低頻的全下回應和無法獨立重現的數字，另列在[教材待辦](../MTT_STUDY_TODO.md#資料缺口)。每篇只按主要決策歸入一個主題，例如決賽桌談到賞金時，這裡只算在決賽桌。每則牌例都能連回對應段落。新增牌例時需明確標註適用的段落，或讓該段的範圍圖包含同一個決策。只有牌型相同，編目會報錯。

<details>
<summary>按決策查看 41 組進階專題，各組有幾篇？</summary>

下面只算 486 篇進階文章。點數字就能打開該組。對應的主課算在上表的主課欄，每篇只計一次。

| 翻前決策 | Chip EV 對稱碼量 | Chip EV 非對稱碼量 | ICM |
| --- | ---: | ---: | ---: |
| 開池 RFI | [3](https://ai-poker-wizard.app/study#advanced/decisions-rfi) | [2](https://ai-poker-wizard.app/study#advanced/decisions-chip-rfi) | [19](https://ai-poker-wizard.app/study#advanced/decisions-icm-rfi) |
| 短碼開池 | [8](https://ai-poker-wizard.app/study#advanced/decisions-short-rfi) | [2](https://ai-poker-wizard.app/study#advanced/decisions-chip-short-rfi) | [16](https://ai-poker-wizard.app/study#advanced/decisions-icm-short-rfi) |
| 面對開池 | [17](https://ai-poker-wizard.app/study#advanced/decisions-open) | [14](https://ai-poker-wizard.app/study#advanced/decisions-chip-open) | [11](https://ai-poker-wizard.app/study#advanced/decisions-icm-open) |
| 大盲防守 | [9](https://ai-poker-wizard.app/study#advanced/decisions-bb) | [10](https://ai-poker-wizard.app/study#advanced/decisions-chip-bb) | [8](https://ai-poker-wizard.app/study#advanced/decisions-icm-bb) |
| 面對 3bet | [44](https://ai-poker-wizard.app/study#advanced/decisions-threebet) | [1](https://ai-poker-wizard.app/study#advanced/decisions-chip-threebet) | [22](https://ai-poker-wizard.app/study#advanced/decisions-icm-threebet) |
| 擠壓與反擊 | [32](https://ai-poker-wizard.app/study#advanced/decisions-squeeze) | [4](https://ai-poker-wizard.app/study#advanced/decisions-chip-squeeze) | [11](https://ai-poker-wizard.app/study#advanced/decisions-icm-squeeze) |
| 盲注戰 BvB | [20](https://ai-poker-wizard.app/study#advanced/decisions-bvb-preflop) | [3](https://ai-poker-wizard.app/study#advanced/decisions-chip-bvb-preflop) | [14](https://ai-poker-wizard.app/study#advanced/decisions-icm-bvb-preflop) |

| 主題 | 進階專題 | 篇數 |
| --- | --- | ---: |
| 決賽桌 | 淘汰壓力與開池 | [11](https://ai-poker-wizard.app/study#advanced/decisions-final-table) |
| 決賽桌 | 防守與再加注 | [8](https://ai-poker-wizard.app/study#advanced/decisions-final-catch) |
| 決賽桌 | 4bet、BvB 與多人行動 | [12](https://ai-poker-wizard.app/study#advanced/decisions-final-four) |
| PKO | 賞金換算與對稱碼量對抗 | [10](https://ai-poker-wizard.app/study#advanced/decisions-pko) |
| PKO | 非對稱碼量開池與再加注 | [17](https://ai-poker-wizard.app/study#advanced/decisions-pko-open) |
| PKO | 泡沫期與決賽桌 | [25](https://ai-poker-wizard.app/study#advanced/decisions-pko-bubble) |
| 翻牌 | 依牌面結構讀翻牌 | [13](https://ai-poker-wizard.app/study#advanced/boards) |
| 翻牌 | 進攻盲位 | [5](https://ai-poker-wizard.app/study#advanced/decisions-ip-blinds) |
| 翻牌 | 盲位反擊 | [9](https://ai-poker-wizard.app/study#advanced/decisions-blinds-ip) |
| 翻牌 | 前位開池 | [4](https://ai-poker-wizard.app/study#advanced/decisions-oop-field) |
| 翻牌 | 後位平跟 | [2](https://ai-poker-wizard.app/study#advanced/decisions-ip-field) |
| 翻牌 | BvB 翻牌 | [7](https://ai-poker-wizard.app/study#advanced/decisions-bvb) |
| 翻牌 | 3bet 有位置 | [7](https://ai-poker-wizard.app/study#advanced/decisions-three-ip) |
| 翻牌 | 3bet 沒位置 | [7](https://ai-poker-wizard.app/study#advanced/decisions-three-oop) |
| 翻牌 | 4bet 底池 | [12](https://ai-poker-wizard.app/study#advanced/decisions-fourbet) |
| 轉牌 | 雙方過牌 | [11](https://ai-poker-wizard.app/study#advanced/decisions-turn-xx) |
| 轉牌 | 下注被跟 | [33](https://ai-poker-wizard.app/study#advanced/decisions-turn-bc) |
| 轉牌 | 過牌加注被跟 | [7](https://ai-poker-wizard.app/study#advanced/decisions-turn-xrc) |
| 轉牌 | 綜合推演 | [11](https://ai-poker-wizard.app/study#advanced/decisions-mixed-flop) |
| 綜合反例 | 邊界與反例 | [5](https://ai-poker-wizard.app/study#advanced/exceptions) |

</details>

進階按要解決的問題分組。[翻前 169 篇](https://ai-poker-wizard.app/study#advanced/preflop)、[翻牌 66 篇](https://ai-poker-wizard.app/study#advanced/flop)、[轉牌 62 篇](https://ai-poker-wizard.app/study#advanced/turn)、[ICM 101 篇](https://ai-poker-wizard.app/study#advanced/icm)、[決賽桌 31 篇](https://ai-poker-wizard.app/study#advanced/final)、[PKO 52 篇](https://ai-poker-wizard.app/study#advanced/pko)、[反例 5 篇](https://ai-poker-wizard.app/study#advanced/edges)。

整併前的 [3,022 個網址](https://github.com/a00012025/ai-poker-wizard/tree/3281c694b365e6442bf3eb6f2cc56123b523308b/cloudflare/study/content)都保留了閱讀入口。3,008 則牌例、4 篇先前審過的 ICM 開池專題、5 篇反例、5 篇歷史復盤合計剛好 3,022。舊連結可能直接開到新課，也可能先開單一牌例，從那裡可以回到講解它的課。這個分母只追蹤原文去向，無法代表整個 GTO Wizard 解庫的覆蓋率。

## 保留的資料與限制

- [本輪查核紀錄](../MTT_STUDY_TODO.md#這一輪補了什麼) 分開記錄新增的決策和補齊的逐手資料。網站收錄 8,047 個翻前、1,025 個翻牌、707 個轉牌決策。一張 13×13 範圍圖的 169 種手牌屬於同一個決策。 翻前有到達權重的 1,062,039 格已有各行動的頻率和 EV。另保留兩格權重顯示為零、但可逐手核對的明細。[40bb 大盲的權重異常](../MTT_STUDY_TODO.md#資料缺口)仍限制組數和阻擋效應的推算。
- 非盲位開池用 no limp 的解。小盲保留 limp、加注和直接全下，分開比較後續回應。全下的跟注和主動全下分開計算。
- 想核對範圍裡的特殊打法，可以先看 [15bb 大盲拿 A2s 或 A5s](https://ai-poker-wizard.app/study/lesson/bubble-hunt-deuce#part-7)。能平跟時，先比同一手牌全下和平跟的 EV。只能跟注全下或棄牌時，再看 [25bb 的 99](https://ai-poker-wizard.app/study/lesson/squeeze-quarter-open-stays#part-7) 和 [50bb 的 AQs](https://ai-poker-wizard.app/study/lesson/core-squeeze-last-call#part-7)。[離線重播](../MTT_STUDY.md#從公開範圍核對跟注全下)可以核對哪些對手組合影響最大，仍無法解釋兩例跟注 EV 和原解的正負差異。
- 翻後只講單挑 Chip EV。ICM、決賽桌和 PKO 的專題分析到翻前。當解的下注尺寸、桌外籌碼分布或獎金表不同，正文標明差異，無法把所有變化歸因於剩餘人數。
- 整批報表只支持對應位置、碼量與行動下的整體趨勢。單一牌面要查精確解。沒有回應、沒有到達該分支和頻率低到顯示 0%，三者要分開。勝率重算、發牌模擬和原解 EV 也要分開讀。
- 12 月 23 日記錄的 330 份報表已全部查核，**不要從第 123 份重跑**。加查的 28 份都有結果。12 月 30 日重查原清單中缺少的 26 份，每份至少間隔 120 秒。13 組對抗都收到 HTTP 204，沒有報表內容。[報表清單與查核方式](2026-12-27-mtt-scope.md#報表查核結果)有原始位置和碼量。這 13 組都有[可直接讀的單牌面解](../MTT_STUDY_TODO.md#缺整批報表時可以先讀哪些牌面)，共 19 組位置與牌面、107 個翻牌決策。各自的下注率只能用來解釋那張牌面。
- [12 月 26 日的 D1～D4、P1～P20 和查重附錄](2026-12-26-mtt-unfinished-articles.md)保留最初題意。[教材待辦](../MTT_STUDY_TODO.md#原選題核對)列出每題現在要讀哪一課，另標出解庫缺口、估算誤差和延伸比較。

## 維護與驗收

[編輯原則與驗收方式](../MTT_REWRITE_PLAN.md) · [發文、建置和離線重播](../MTT_STUDY.md) · [資訊架構探索](../MTT_IA_TODO.md)

維護時先核對[課程編排](../../cloudflare/study/course/library.js)與[原牌例目錄](../../cloudflare/study/catalog.js)。每則牌例要能回到主文的特定段落。若主課沿用舊文的網址，原本的單一牌局仍能從課末另開。發布前檢查正文、Markdown 及段落連結，再用手機與桌機寬度逐頁核對範圍圖和切換位置。

本頁沿用 12 月 23 日的路徑，方便既有連結指到最新交接。[1,219 篇時的原始記錄](https://github.com/a00012025/ai-poker-wizard/blob/3281c694b365e6442bf3eb6f2cc56123b523308b/docs/handoffs/2026-12-23-mtt-range-path.md)留存當時的報表、發布和暫停進度。
