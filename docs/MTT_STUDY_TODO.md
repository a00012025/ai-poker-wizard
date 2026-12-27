# MTT 學堂待補課題

2026 年 12 月 27 日，按 [3,021 篇課文](https://ai-poker-wizard.app/study.md)與主分支 [938808e6](https://github.com/a00012025/ai-poker-wizard/tree/938808e6d4b9c96eb00dad9a1c0753b5cef69bfd) 核對。**下一步先補泡沫前 4bb 大盲面對 BTN 開到 2bb 的推導。兩份牌表都在，不必再取解。** 目前寫作與取解都已暫停。

這份清單只追蹤已指出的問題。還沒有涵蓋整個解庫的逐篇清單，無法可靠估計全站剩餘篇數或完成百分比。後續依[每批原訂篇目與新增範圍](#下次如何報進度)分開報進度。

| 工作 | 目前進度 | 怎樣算完成 |
| --- | --- | --- |
| [原選題](#原選題核對) | 4 條草稿線索和 20 個題目中，23 題已有課文回答，P7 還缺一段 | 讀者能從手牌和圖表一步步看懂原因。單有牌表還不夠 |
| [優先補強](#優先補強) | P7 和三篇已上線的課 | 補到指定玩家的決定，分清原解與試算 |
| [延伸比較](#延伸比較) | 已有相關教材，還有跨位置、碼量、賽段與牌面的問題可追 | 每次先列出要比較的兩條線，核對後再決定是否值得成篇 |
| [資料缺口](#資料缺口) | 有些決策只收錄部分手牌，有些行動還沒查到下一家 | 分別記錄資料、課文和驗收進度 |

## 優先補強

- [ ] **P7｜剩 152 人，BB 只有 4bb，為什麼拿 QJo 改成跟注？** 千人賽桌 11600，BTN 12bb 開到 2bb，SB 棄牌。並排[同桌 Chip EV](https://ai-poker-wizard.app/study/lesson/core-asym-button-short-big)和[泡沫期 ICM](https://ai-poker-wizard.app/study/lesson/core-icm-short-rfi)的牌表。QJo 從每次全下變成每次跟注，JTo 只跟 46.56%，其餘棄牌，KJo 在兩邊都全下。先算補 1bb 後還有 2bb 能做什麼，再看 Chip EV 下 QJo 推與跟只差 0.00138bb。原課另有 BTN 直接全下的例子，兩條線要分開。
- [ ] **50bb squeeze｜[LJ 拿 ATs 和 AJs](https://ai-poker-wizard.app/study/lesson/core-squeeze-ace-ten)**。LJ 開到 2.3bb，HJ 跟注，BTN 加到 8.1bb。補 LJ 全下、HJ 棄牌後 BTN 的跟注範圍。比較 T 和 J 各擋掉哪些跟注或棄牌，再看被跟時的權益。HJ 跟進來時要另算。
- [ ] **100bb PKO｜[BTN 拿 TT 和 AA](https://ai-poker-wizard.app/study/lesson/core-pko-deep)**。開賽時 BTN 開到 2.5bb，BB 加到 13.12bb。補 BTN 全下後 BB 的跟注範圍。分開算打掉兩張高牌的好處、被口袋對跟注時的權益，以及誰有機會拿賞金。
- [ ] **50bb 轉牌｜[BB 拿 KT 主動下注](https://ai-poker-wizard.app/study/lesson/core-turn-king-probe)**。CO 對 BB，K♠️7🔷2❤️ 兩家過牌，轉牌 9☘️。補 BB 往 6.1bb 打 7.6bb 之後 CO 的回應。按走到這一步的權重，找出願意跟注的較弱 Kx、口袋對和聽牌。現有的 CO 決策是 BB 再次過牌後才輪到他。

## 延伸比較

下表按問題分組。每列可以補進現有段落，也可能需要多篇。這些延伸和下面的資料清單有重疊。

| 主題 | 要固定的條件與下一個問題 |
| --- | --- |
| 30bb squeeze | UTG、UTG+1 或 LJ 開池，HJ 平跟。拿 99 在 CO 或 BTN 全下，先後要打掉哪些牌？先看身後還沒行動的人，再看開池者與 HJ。 |
| 35、40bb squeeze | 35bb 比較 UTG 與 LJ 開池，固定 HJ 跟、CO 再加注，或固定 CO 跟、BTN 再加注。從 TT 延伸到 JTs、QJs、KQs。40bb 固定 LJ 開、CO 跟，再比 BTN 加到 8.1bb 與全下。 |
| 40、50bb 同花牌 | 前位開池、LJ 平跟，換成 HJ 或 BTN 做 squeeze。先比較放棄平跟的代價，再看非全下加注和全下分別能打掉哪些牌。 |
| 50bb 的 QQ 和 KQs | HJ 平跟時，換 UTG 和 UTG+1 開池。CO 平跟時，換 UTG 和 LJ 開池。分開分析 BTN 與 SB 全下之後各家願意跟注的組合。 |
| 泡沫前其他位置對 BB | 由[已完成的 CO 對 BB](https://ai-poker-wizard.app/study/lesson/cutoff-even-five)往 HJ、LJ、UTG+1、UTG 延伸。先固定整桌碼量，再比較 Chip EV 和剩 25%、18%、16%、15.2% 的解。檢查 BB 面對 4bet 的反應，分清楚價格、誰覆蓋誰與風險溢價。 |
| 20bb BTN 對 BB | [K♠️7♠️2♠️](https://ai-poker-wizard.app/study/lesson/reply-monotone-kicker) 與 [Q❤️Q🔷6❤️](https://ai-poker-wizard.app/study/lesson/blind-price-king-nine) 都有 BTN 打 1.1bb 後 BB 的策略。先補 BB 過牌加注到 3.65bb 時 BTN 的回應，再決定是否值得比較 5.35bb。 |
| 80bb UTG 對 BB | [K♠️7🔷2❤️](https://ai-poker-wizard.app/study/lesson/core-turn-king-queens) 翻牌都過，轉 9☘️ 或 A☘️，BB 再過。UTG 兩個決策的逐手表目前都只列 QQ。補明細後，對照 [A♠️7🔷2☘️ 轉 4❤️](https://ai-poker-wizard.app/study/lesson/core-turn-ace-delay)，比較哪些牌會延後下注、哪些牌仍想過牌。 |
| 盲戰轉牌跨碼量 | [P19 的 30bb 解](https://ai-poker-wizard.app/study/lesson/street-line-trap)已說明 A🔷6♠️2❤️ 上 SB 過牌跟注，轉 9☘️ 後的決定。先查 20、50bb 是否也有同位置、同底池、相同行動與可比的尺寸。只有 BTN 對 BB 的同牌面時，保留 30bb 單桌結論。 |

## 資料缺口

- [ ] **先核對既有手牌表。** 暫存清單去重後，有 702 筆能對到站上已有的決策。先確認課文需要哪些組合與 EV，再補明細。沒出現在表裡的牌不能直接算成棄牌。
- [ ] **再查後續行動。** 154 筆候選在站上找不到相同參數。其中 68 筆是 30～50bb squeeze，84 筆比較 UTG 至 HJ 對 BB 的 Chip EV 與 ICM 策略。其餘兩筆分別要查 50bb 的 BTN 怎麼回應 LJ 全下，以及 100bb PKO 的 BB 怎麼回應 BTN 全下。取解前先確認前一步確實會走到這裡。
- [ ] **補列三個已確認有前一步、仍缺下一家決定的情境。** 50bb 的 K72 轉 9，BB 有 7.67% 會打 7.6bb，缺 CO 的回應。20bb 的 K72 單色面與 QQ6 兩張紅心，BB 面對 1.1bb 分別有 16.03%、39.85% 會加到 3.65bb，兩者都缺 BTN 的回應。這三個情境還沒列進上面的 154 筆。
- [ ] **保留尚未解釋的差距。** [25bb 的 88 和 99](https://ai-poker-wizard.app/study/lesson/squeeze-quarter-big-nines)缺 UTG 約 0.024 組 77 的後續明細，99 跟注相對棄牌的試算為 +0.011bb，原解為 −0.077bb，原因仍待核對。40bb 盲戰 4bet 底池的 A🔷A☘️8❤️ 也要保留 BB 回應的缺值。
- [ ] **整批翻牌報表另追。** 原 330 份都已核對，另查 28 份。35bb 和 60bb 的單加注底池、40bb HJ 對 BB 的 4bet 底池仍有 13 組對抗共 26 份拿不到整批結果。先查解庫版本，有單一牌面解時只分析該牌面。[報表編號與位置](handoffs/2026-12-27-mtt-scope.md#報表查核結果)及[單一決策去重方式](handoffs/2026-12-27-mtt-scope.md#單一決策查詢去重)分開記錄。

## 原選題核對

[12 月 26 日原清單](https://github.com/a00012025/ai-poker-wizard/blob/fe7b8def9185321effaade1c0dd35c65cbb61a5e/docs/handoffs/2026-12-26-mtt-unfinished-articles.md)的編號沿用至此。下表列代表文章。P7 仍有一段待補，P19 的跨碼量比較另列延伸。

| 原編號 | 已有課文 |
| --- | --- |
| D1～D4 | D1 [泡沫期大盲的 AJs](https://ai-poker-wizard.app/study/lesson/bubble-blind-return) · D2 [PKO 決賽桌 BTN 面對 32bb](https://ai-poker-wizard.app/study/lesson/ft-last-chip) · D3 [同碼量分布的一般賽與 PKO 開池](https://ai-poker-wizard.app/study/lesson/prize-open-sevens) · D4 [盲戰 3bet 底池的連張與跳張](https://ai-poker-wizard.app/study/lesson/ring-three-gaps) |
| P1～P5 | 面對非全下 3bet 的第三家。P1 [30bb UTG 開、LJ 加](https://ai-poker-wizard.app/study/lesson/cold-early-sixes) · P2 [25bb LJ 開、CO 加](https://ai-poker-wizard.app/study/lesson/cold-quarter-kings) · P3 [換到 30bb](https://ai-poker-wizard.app/study/lesson/cold-later-jacks) · P4 [40bb BTN 與 SB](https://ai-poker-wizard.app/study/lesson/cold-button-ace-jack) · P5 [50bb 非全下 4bet](https://ai-poker-wizard.app/study/lesson/cold-queens-fifty) |
| P6～P8 | P6 [補盲後面對不同尺寸](https://ai-poker-wizard.app/study/lesson/limp-fours-size) · P7 [4bb 在 CO 或 BB](https://ai-poker-wizard.app/study/lesson/bubble-button-swap)，[尚缺大盲視角](#優先補強) · P8 泡沫前 CO 對 BB 的[對稱](https://ai-poker-wizard.app/study/lesson/cutoff-even-half)與[非對稱碼量](https://ai-poker-wizard.app/study/lesson/cutoff-short-reply-ten-eight) |
| P9～P13 | 決賽桌與 PKO。P9 [CO 13bb](https://ai-poker-wizard.app/study/lesson/ft-cutoff-ten) · P10 [短碼座位與小盲](https://ai-poker-wizard.app/study/lesson/ft-small-four) · P11 [BTN 與兩盲的賞金](https://ai-poker-wizard.app/study/lesson/covered-final-button-pot) · P12 [盲戰補盲與覆蓋](https://ai-poker-wizard.app/study/lesson/covered-final-limp-pair) · P13 [HJ 身後四家短碼的主池與邊池](https://ai-poker-wizard.app/study/lesson/covered-final-four-pots) |
| P14～P17 | P14 [80bb A63 上再加注](https://ai-poker-wizard.app/study/lesson/ace-reprice-removal) · P15 [35、40bb 盲戰 4bet 底池](https://ai-poker-wizard.app/study/lesson/ring-four-both-check) · P16 [100bb 盲戰高低牌面](https://ai-poker-wizard.app/study/lesson/ring-four-hundred) · P17 [80bb 六個開池位置與 13 類翻牌](https://ai-poker-wizard.app/study/lesson/ring-single-button-aces) |
| P18～P20 | P18 [765 轉 K 面對全下](https://ai-poker-wizard.app/study/lesson/seven-path-king-jam) · P19 [30bb 盲戰 A62 轉 9](https://ai-poker-wizard.app/study/lesson/street-line-trap) · P20 [K72 彩虹面與單色面的第二槍](https://ai-poker-wizard.app/study/lesson/street-line-spade-queen) |

原附錄的報表和轉牌已逐項查重。目前收錄的 460 組翻牌對抗與 630 個轉牌決策都能從課文進入。[離線測試](../cloudflare/study-route-coverage.test.mjs)檢查入口，教學深度仍要按上表的問題核對。

## 下次如何報進度

從原清單的 1,219 篇到目前 3,021 篇，實際淨增 1,802 篇。光是 25bb squeeze 就從 7 篇擴到 38 篇。先前的剩餘篇數和全站完成百分比缺少固定分母，停止沿用。

1. 開工前列出本輪要解答的問題、位置、碼量、行動線和終點。先查現有文章，標明是補原課或另開新篇。
2. 只有列出逐篇題目與交稿條件後，才報這批的「已發布篇數／已定篇目」。另外列出改寫的舊課、臨時拆出的新篇和新發現的問題，保留原訂數量。
3. 結案時附正式站連結，核對圖表、Markdown 和互動。查詢筆數、缺資料的對抗、已發布文章分開追蹤。沿用[寫作與用語表](MTT_STYLE.md)，非盲位採 no limp，盲戰保留補盲，翻後限單挑 Chip EV。[資訊架構](MTT_IA_TODO.md)另案處理。
