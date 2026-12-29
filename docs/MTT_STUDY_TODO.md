# MTT 學堂課題與資料查核

[最新閱讀路徑](handoffs/2026-12-23-mtt-range-path.md) · [原選題核對](#原選題核對) · [資料缺口](#資料缺口) · [上一輪交接](handoffs/2026-12-27-mtt-scope.md)

## 這一輪補了什麼

**七章主課 39 篇、進階專題 486 篇，共 525 篇。** 原先 3,022 個網址都保留閱讀入口。另列 3,008 則牌例與 5 篇歷史復盤，合計 3,538 頁。這次把新的比較放回原課，沒有把一個決策拆成一篇。

- [x] [牌局重播與範圍圖](https://github.com/a00012025/ai-poker-wizard/pull/518) 從同一手牌開始。先看 [BTN 拿 K♠️8♠️](https://ai-poker-wizard.app/study/lesson/post-face-bet#part-2)，BB 在 765 上整體棄牌 14%，扣掉 BTN 的兩張底牌後，約有 16.5% 棄牌。
- [x] [獎金與賞金桌](https://github.com/a00012025/ai-poker-wizard/pull/519) 補回 64 個決策、7,567 格明細。[決賽桌的 KJo 和 KJs](https://ai-poker-wizard.app/study/lesson/ft-last-chip#part-6) 讓大盲棄牌的機會相同，差在被跟注時能分回多少底池。[100bb 賞金桌的 TT](https://ai-poker-wizard.app/study/lesson/core-pko-deep#part-4) 對上大盲整段 3bet 有 59.80% 勝率，對上會跟注全下的範圍只剩 48.89%。
- [x] [30 至 50bb squeeze](#延伸比較) 多看 50 個決策，補回兩盲、開池者和平跟者在不同順序下的回應。正文有底線的列名或數字可以直接打開該手牌的 13×13 範圍圖和 EV。
- [x] [翻前手牌明細](#資料缺口) 原清單 687 個決策全部補齊。全站已收錄的 8,047 個翻前決策中，[有到達權重的 1,062,039 格](../cloudflare/source-weight.test.mjs)都可查到逐手行動頻率及 EV。另有兩格是 [25bb UTG 的 77](https://ai-poker-wizard.app/study/lesson/squeeze-quarter-open-stays#part-7)，大盲棄牌或跟注後都只剩 0.024 組。範圍圖的權重顯示為零，已核對的明細仍保留。[研究工具](https://ai-poker-wizard.app/study#ranges)和正文範圍圖使用相同資料。
- [x] [25bb 大盲的 99](https://ai-poker-wizard.app/study/lesson/squeeze-quarter-open-stays#part-7) 和 [50bb HJ 的 AQs](https://ai-poker-wizard.app/study/lesson/core-squeeze-last-call#part-7) 分開列出原解、獨立試算、哪些判斷兩邊都成立。[兩個例子的離線重播方式](MTT_STUDY.md#從公開範圍核對跟注全下)都可直接讀取 repo 裡的公開資料。
- [x] [單一牌面的翻牌策略](#缺整批報表時可以先讀哪些牌面) 可從 13 組對抗直接進入相同行動的範圍圖。

本輪核對的是已收錄的決策與下列選題。**解庫仍有 26 份整批翻牌報表沒有內容，9 個極低頻回應沒有精確解。** 另有一個決策的權重異常，兩個跟注例子的 EV 正負無法獨立重現。各項能採用哪些數字、哪些結論仍需保留，見[資料缺口](#資料缺口)。

**12 月 26 日的 4 條草稿線索與 20 個建議題目都已有對應內容。** 下表四個原本優先補強的問題也已寫回正文。若要安排下一批，先從需要驗證的判斷選題。整個解庫沒有固定的逐篇分母，不能拿已完成的題目、收錄的解或牌例數推算還剩幾篇。

<a id="優先補強"></a>

## 已補進原主題的四個判斷

| 牌局與主文 | 現在能驗證什麼 |
| --- | --- |
| P7 · [剩 152 人，4bb 大盲的 QJo](https://ai-poker-wizard.app/study/lesson/bubble-four-blinds#part-2) | 千人賽桌 11600，BTN 12bb 開到 2bb，SB 棄牌。Chip EV 的 QJo 每次都推，但只比跟注多 0.00138bb。ICM 改為每次跟注，留 2bb 進翻牌。JTo 只跟約 47%，KJo 在兩種解都推。另看 [BTN 直接全下](https://ai-poker-wizard.app/study/lesson/core-icm-short-rfi)，別把兩種價格混用。 |
| [50bb LJ 的 ATs 和 AJs](https://ai-poker-wizard.app/study/lesson/field-squeeze-ten) | LJ 開到 2.3bb，HJ 跟，BTN 加到 8.1bb。AJs 全下比 ATs 賺得多，卻更願意平跟。比較 J 和 T 各擋掉哪些跟注、哪些棄牌，再用平跟 EV 驗證。LJ 推之後，分開看 HJ 棄牌或跟注時 BTN 的範圍。 |
| [100bb PKO，BTN 拿 TT 和 AA](https://ai-poker-wizard.app/study/lesson/core-pko-deep#part-4) | BTN 開到 2.5bb，BB 加到 13.12bb。BTN 推之後，BB 用 KQo 幾乎都棄，KQs 卻每次都跟。先看 TT 能讓哪些高牌棄牌，再比較 AA 放棄平跟會少拿多少價值，以及哪一家能拿賞金。 |
| [50bb K♠️7🔷2❤️ 雙方過牌，轉 9☘️](https://ai-poker-wizard.app/study/lesson/core-turn-king-probe#part-2) | BB 往 6.1bb 打 7.6bb 後，CO 約 52% 棄牌、41% 跟、7% 加注。扣除 BB 的 K🔷T❤️ 後，分開看 CO 跟注時的一對和聽牌，以及加注時的兩對和三條。CO 面對 BB 過牌時的選擇另算。 |

## 延伸比較

先確認還有誰能行動，再比較有人跟注前後，自己要補多少、對手還有多少更弱的牌。下面每一列都可以在原課裡換條件核對。

| 主題 | 值得一起看的兩個決定 |
| --- | --- |
| 30bb squeeze | [CO 和 BTN 拿 99，誰會用更小的對子跟？](https://ai-poker-wizard.app/study/lesson/squeeze-inside-nines#part-3) 先固定 HJ 平跟，比較 UTG、UTG+1 和 LJ 開池。再看 [LJ 已跟，輪到 HJ](https://ai-poker-wizard.app/study/lesson/squeeze-inside-nines#part-8)。BTN 推，兩盲都棄，HJ 都要補 27.9bb。LJ 從棄牌換成跟注，HJ 需要的勝率從 43.2% 降到 30.2%，拿 99 跟注的 EV 卻從 +2.11bb 降到 −2.98bb。換成 TT，LJ 還能拿幾組 99 跟注？ |
| 35、40bb squeeze | [35bb，CO 推後誰能拿 TT 跟？](https://ai-poker-wizard.app/study/lesson/squeeze-middle-tens#part-2) 面對 UTG 開池、HJ 平跟，若前面都棄牌，BTN、SB 和 BB 裡只有 BB 跟。再看 [CO 平跟、BTN 推](https://ai-poker-wizard.app/study/lesson/squeeze-thirty-five-queen#part-6)，換成 LJ 開池，兩盲開始拿 99 跟注。到 [40bb，LJ 先跟了](https://ai-poker-wizard.app/study/lesson/squeeze-thirty-five-queen#part-9)，再比較 CO 拿 88 面對 BTN 推和加到 8.1bb。 |
| 40、50bb 同花牌 | [UTG 開、LJ 跟，HJ 和 BTN 怎麼打 KQs？](https://ai-poker-wizard.app/study/lesson/squeeze-thirty-five-queen#part-3) 在 40bb，HJ 拿 KQs 推比平跟少賺 0.003bb，換成 BTN，推反而多賺 0.107bb。到 [50bb，UTG 4bet](https://ai-poker-wizard.app/study/lesson/squeeze-thirty-five-queen#part-11)，BTN 拿 KQs 對 16bb 和全下各有約三成勝率，卻只跟 16bb。再看 [UTG 只跟，輪回 LJ](https://ai-poker-wizard.app/study/lesson/core-squeeze-last-call#part-4)，比較 AQo 面對兩種 squeeze 尺寸的跟注 EV。 |
| 50bb 的 QQ、AKo 和 AQs | [HJ 平跟，BTN 拿 QQ](https://ai-poker-wizard.app/study/lesson/squeeze-middle-tens#part-6)，把開池者從 UTG 換成 UTG+1，兩盲開始拿 AKo 跟注。再換成 [CO 平跟，BTN 或 SB 推](https://ai-poker-wizard.app/study/lesson/core-squeeze-last-call#part-8)。UTG 棄牌，CO 的 AQs 對 BTN 每次棄牌，對 SB 約 83% 跟注。[開池者也跟了](https://ai-poker-wizard.app/study/lesson/core-squeeze-last-call#part-9)，HJ 或 CO 在這八個三人底池只拿 JJ 和 QQ 跟，連 AKo 都棄牌。 |
| 泡沫前其他位置對 BB | 從 [CO 對 BB](https://ai-poker-wizard.app/study/lesson/cutoff-even-five)回到 UTG 至 HJ。先固定[全桌 30bb，比較同價的 3bet](https://ai-poker-wizard.app/study/lesson/icm-early-threebet)，再看[同樣 8bb，LJ、HJ 的跟注範圍](https://ai-poker-wizard.app/study/lesson/icm-cover-threebet)。後者要分清楚輸給 BB 會被淘汰，還是能剩下 4bb。 |

## 已補進原課的對照

| 原本缺哪一步 | 現在可以核對的判斷 |
| --- | --- |
| 35bb，UTG、CO 或 BTN 拿 ATo，SB 加到 8.3bb | [為什麼 CO 平跟，BTN 卻會推？](https://ai-poker-wizard.app/study/lesson/deep-return-ace-ten#part-2) 先看平跟的 EV，再看 SB 用哪些牌跟注全下。SB 拿 KQo 走這個尺寸，遇到 CO 或 BTN 推都會跟，但對 CO 只有約 1.1 組，對 BTN 多到 5.6 組。 |
| 35bb 和 40bb，BB 拿 ATo 隔離到 3.5bb | [小盲再加到 10bb，TT 的組數增加，占比反而下降](https://ai-poker-wizard.app/study/lesson/limp-single-fives#part-4)。扣掉 ATo 以後，TT 在再加注範圍的占比從 7.75% 降到 4.71%。再把 JJ 以上算進來，TT 以上的對子合計卻從 10% 增加到 15%。 |
| 100bb，SB 拿 TT 補盲，遇到 BB 加到 10bb | [加到 25bb 願意跟注全下，為什麼不自己先推？](https://ai-poker-wizard.app/study/lesson/limp-six-half#part-4) BB 的 AA、KK 都會跟注小盲直接全下，面對 25bb 卻都不推。[BB 只加到 40bb](https://ai-poker-wizard.app/study/lesson/limp-six-half#part-5)，換成 TT 比 AA 更常推。AJo 和 KQo 都會棄牌，對 TT 卻各有約 43% 勝率。 |
| 32bb，BTN 拿 ATo 遇到 BB 的 5bet 全下 | [Chip EV 到剩 180 人](https://ai-poker-wizard.app/study/lesson/approach-five-ace-ten#part-2)。前者只有約 0.0036 組加到 16bb，下一步顯示 0 組。後者有約 4.84 組走到同一個決定，跟注率是 0%。[固定 ATo 換階段](https://ai-poker-wizard.app/study/approach/near/BTN-BB5-jam/180/ATo/call/chip)，比較「—」和「0%」各自的意思。 |
| PKO 剩 152 人，CO 40bb 開到 2bb，BB 15bb | [A2s 反推得更多，A5s 全下卻賺得更多](https://ai-poker-wizard.app/study/lesson/bubble-hunt-deuce#part-7)。A5s 全下比棄牌多約 0.343 獎金 EV，平跟卻多約 0.354。A2s 全下只比棄牌多約 0.305，仍優於平跟的 0.303。要比較的是同一手牌全下時放棄了多少平跟價值。 |
| PKO 剩 25%，BTN 32bb 開到 2bb，BB 34bb | [大盲拿 88 或 TT，想讓 Q9s 跟進來嗎？](https://ai-poker-wizard.app/study/lesson/icm-big-blind#part-5) 面對 8bb 和 32bb，BTN 的 Q9s 和 T9s 都從每次平跟變成全部棄牌。T9s 對 88 有 48.9% 勝率，對 TT 只有 17.7%。拿 TT 還會把對手的 T9s 從四組減成兩組。 |
| 20bb，BTN 面對 CO 開池 | [用 AKo 3bet 到 4.5bb，拿 88 卻直接推？](https://ai-poker-wizard.app/study/lesson/core-bubble-invite#part-4) 固定兩盲棄牌，比較五個階段。剩 152 人，CO 拿 AJo、KQo 都會對 4.5bb 反推，面對 20bb 卻只有 AJo 跟。直接推還能向 77 拿價值，66 幾乎都棄。 |
| 轉牌全下的跟注 EV | [BTN 拿 TT 面對 34.9bb](https://ai-poker-wizard.app/study/lesson/core-turn-barrel-three) 這一手裡，8☘️7☘️ 的原始勝率略高於 100%。逐一驗算 15,306 組配牌各 44 張河牌。另核對 80bb CO 對 BB 在 A♠️7🔷2☘️ 轉 4❤️ 的 149,009 組配牌。兩桌都保留原解 EV，沒有跟或棄的結論因此反轉。 |
| 20bb，BTN 打 1.1bb，BB 過牌加注 | [K♠️7♠️2♠️](https://ai-poker-wizard.app/study/lesson/reply-faces#part-5) 和 [Q❤️Q🔷6❤️](https://ai-poker-wizard.app/study/lesson/family-pairHigh#part-4) 都有加到 3.65bb、5.35bb 的回應。遇到 3.65bb，BTN 在這兩張牌面分別約 33% 和 25% 棄牌。跟注價格相同，能繼續的 Kx、口袋對和聽牌卻不同。 |
| 40bb，盲戰 4bet 底池 | [A🔷A☘️8❤️ 上 99 為什麼比 TT 常跟？](https://ai-poker-wizard.app/study/lesson/ring-four-rare-kings#part-3) 小盲打 3.5bb、8.75bb 之後的大盲回應都已補齊。大盲拿 99 擋到的小盲 A9o 明顯多於拿 TT 擋到的 ATo。 |
| 80bb，UTG 對 BB 翻牌雙過，轉牌再過到 UTG | [K♠️7🔷2❤️ 轉 9☘️ 或 A☘️](https://ai-poker-wizard.app/study/lesson/core-turn-king-queens#part-5) 已用逐組合權重重算。兩個轉牌分別還有 193、182 種花色組合。QQ 是原來逐手表中唯一達到顯示門檻的一手。 |
| P19，盲戰轉牌跨碼量 | [A🔷6♠️2❤️ 上小盲過牌跟注，轉 9☘️](https://ai-poker-wizard.app/study/lesson/blind-turn-king-nine#part-2) 已涵蓋 20、30、50bb。20bb 和 50bb 轉牌底池同為 11.2bb，兩家進來的範圍和後手不同，能比較小盲拿 AA 是否先下注。 |
| 30bb，UTG 到 HJ 開池 | [同樣遇到 BB 加到 7.5bb](https://ai-poker-wizard.app/study/lesson/icm-early-threebet)，先看 JJ 從加注改成平跟，為什麼開池者的 QQ 和 TT 一手勝率下降、一手反而上升。再換開池位置，算大盲拿 JJ 加注，有幾組更小的口袋對會跟。 |
| 28bb 的 LJ 和 38bb 的 HJ | [同桌面對 BB 加到 8bb](https://ai-poker-wizard.app/study/lesson/icm-cover-threebet)，LJ 拿 AQo 的勝率較高，卻比 HJ 常棄牌。比較打光輸掉以後各剩多少，再看對手願意用哪些弱 A 做 3bet。 |
| 10bb 的 SB 面對 UTG+1 | [小盲加到 4bb，還是直接推 10bb？](https://ai-poker-wizard.app/study/lesson/approach-lojack-small#part-2) 剩 152 人，固定 BB 棄牌。UTG+1 拿 KQo 遇到 10bb 每次都跟，遇到 4bb 卻有約 61% 棄牌。加到 4bb 的範圍光 AA 就占了約 47%，直接全下的範圍卻沒有 AA。另查 BB 推到 15bb 時，UTG+1 棄牌或跟注後，SB 剩下的 6bb 要怎麼打。 |
| 50bb，CO 和 BTN 面對大盲 3bet | [A4o 能不能 5bet？](https://ai-poker-wizard.app/study/lesson/icm-bb-fivebet) 追到 4bet 後哪一方拿什麼牌跟注全下。剩 180 人時，49.9bb 與 50bb 是兩個決定，必須分開看。 |
| 25、50bb 的小盲 limp | [小盲反加後，大盲的 AJo 和 JTs 怎麼打？](https://ai-poker-wizard.app/study/lesson/icm-limp-depth#part-6) 同樣剩 152 人，小盲再加注和直接全下會留下不同的牌。 |

## 資料缺口

- [x] **40bb CO 開池，SB 3bet 到 8.6bb，輪到 BB。** [第三家面對 3bet](https://ai-poker-wizard.app/study/lesson/cold-raise-price) 的大盲已從 45 格補到 169 格。兩次原解逐手核對，行動頻率及 EV 一致。12 種有跟注的牌權重都超過實際組數，AA 甚至有 7.68 組。加總得到 1,333.21 組，超過兩張底牌的 1,326 種組合。因此保留原解的行動和 EV，在範圍圖與 Markdown 標明限制，停用依賴這批權重的組數、扣牌及勝率推算。[重播檢查](../src/study/published_details.py) 仍會拒絕整筆異常權重。重新核對時用 `br-d40-CO-SB-2-R8.6`，大盲棄牌後才輪到 CO。

- [x] **翻前手牌明細。** 以 [#517](https://github.com/a00012025/ai-poker-wizard/pull/517) 為基準，原先已有決策的 702 筆中，15 筆翻後已核對到顯示門檻。其餘 **687 個翻前決策、51,619 格手牌**都已逐一核對並補齊各行動的頻率和 EV。一般翻前行動 306 個、8,117 格，獎金與賞金桌 381 個、43,502 格。另計上一項大盲的 124 格和延伸比較新增的 50 個 squeeze 決策、4,502 格，這一輪共補入 56,245 格。原有各手的資料不變。
- [x] **原清單的 154 個回應。** 68 個 squeeze 與 2 個獎金相關回應都能核對。另有 84 個是 UTG 到 HJ 開池後面對 BB 的回應，其中 70 個加入範圍圖。剩下 14 個決策裡，BB 全下的頻率都不到 0.01%。其中 5 個只用來核對，另外 9 個在 12 月 30 日重查時全都收到警告，BB 全下頻率最高也只有 0.0003%。不拿替代解推論跟注範圍。額外核對的 14 個 BB 面對 4bet、7 個剩 152 人小盲 10bb 的回應都有精確解。
- [x] **25bb 大盲跟注 99。** [把 UTG 的牌分開](https://ai-poker-wizard.app/study/lesson/squeeze-quarter-open-stays#part-7)。UTG 棄其他手牌時，BB 拿 99 跟注平均賺約 0.92bb。UTG 剛好棄掉另兩張 9，則虧約 7.95bb。把這種情況和 UTG 拿 AA 跟注都算進去，獨立試算仍是 +0.016bb，原解是 −0.077bb。補入低頻的 77、考慮先前的棄牌或調整跟注成本，都無法同時重現 88 和 99 的 EV。兩種算法都支持 88 更適合跟注，99 的正負仍有分歧。用公開資料按 UTG 棄掉 99、棄掉其他手牌、跟注這三種情況分開重播，99 的試算為 +0.0045 ± 0.0225bb，原試算的 +0.016bb 也在這個區間內，不能靠這次抽樣判定 99 跟注一定獲利。
- [x] **50bb HJ 拿 AQs 跟注小盲全下。** [固定 HJ，換 UTG 或 UTG+1 開池](https://ai-poker-wizard.app/study/lesson/core-squeeze-last-call#part-7)。兩桌 77 個比較中，只看小盲範圍有 6 次判斷和原解相反，都是 77、88、99 或 AQs，原解跟注與棄牌最多差 0.305bb。再把六家棄牌範圍算進去，AQs 跟注的估計值仍約 +0.44bb 和 −0.78bb，原解是 −0.092bb 和 +0.253bb。這個反轉仍無法歸因。兩桌都能驗證，AQs 比 AQo 多約 3bb 的跟注價值。
- [x] **整批翻牌報表已重查。** 原 330 份都已核對，另查的 28 份都有結果。12 月 30 日再查缺少的 26 份，每份間隔至少 120 秒，全部回傳 HTTP 204，沒有報表內容，沒有遇到 429。涉及 35bb 和 60bb 的單加注底池，以及 40bb HJ 對 BB 的 4bet 底池。13 組對抗都有[單一牌面解](#缺整批報表時可以先讀哪些牌面)，不能由此推算所有翻牌的平均頻率。等解庫更新，再按[報表編號與位置](handoffs/2026-12-27-mtt-scope.md#報表查核結果)核對。另見[單一決策去重方式](handoffs/2026-12-27-mtt-scope.md#單一決策查詢去重)。

原清單另外三份報表只有部分翻牌能查到過牌後的決策。逐張核對先行者的策略後，[35bb 盲戰 4bet 底池](https://ai-poker-wizard.app/study/report/35/4bet/SB/BB/ip/all) 有 54 類翻牌小盲從不過牌，[40bb](https://ai-poker-wizard.app/study/report/40/4bet/SB/BB/ip/all) 有 2 類。[17bb UTG 對 BB 的 3bet 底池](https://ai-poker-wizard.app/study/lesson/ring-three-queen-ten-check#part-2) 有 17 類翻牌大盲從不過牌。扣掉這些牌面後，各剩 1,701、1,753、1,738 類。計算過牌後的平均下注頻率，分母是對應的 21,416、22,084、21,932 種實體翻牌。先行者每次都下注的牌面，不能算成對手每次都過牌。

### 缺整批報表時可以先讀哪些牌面

以下 13 組對抗共收錄 19 組位置與牌面、107 個翻牌決策，可以分別看誰先下注、過牌後對手怎麼打，以及部分下注尺寸的回應。35bb 單加注底池開到 2.2bb，60bb 開到 2.3bb。最後一組是 40bb 的 4bet 底池。

要看整體趨勢，35bb 可以延伸到 30bb 和 40bb，60bb 可以改看 50bb 和 80bb。這些比較都換了碼量，部分還換了開池尺寸。下表每個頻率只適用於該牌面和行動線。

| 原報表編號 | 翻前對抗 | 牌面 | 課程入口 | 讀圖時比較什麼 |
| --- | --- | --- | --- | --- |
| 39–40 | 35bb SRP LJ 對 BB | K73、973、754、542 | [754 領打](https://ai-poker-wizard.app/study/lesson/middle-deep-six-or-eight) · [主文 §3](https://ai-poker-wizard.app/study/lesson/middle-deep-fours#part-3) | 7❤️5🔷4☘️ 上，BB 的 66 有雙頭順聽牌，88 是超對加卡順。拿 6♠️6☘️ 有 81.2% 領打 1.95bb，8♠️8☘️ 只剩 0.3%。 |
| 41–42 | 35bb SRP HJ 對 BB | K73、973、754、542 | [順子怎麼拿價值](https://ai-poker-wizard.app/study/lesson/middle-deep-which-straight) · [主文 §3](https://ai-poker-wizard.app/study/lesson/middle-deep-fours#part-3) | BB 的 6♠️3♠️ 在 754、542 都成順，領打率從 14% 升到 75.6%。整體領打率反而從 31.8% 降到 21.6%。 |
| 77–78 | 35bb SRP LJ 對 BTN | Q❤️T🔷4❤️ | [小注後的 A9s](https://ai-poker-wizard.app/study/lesson/same-board-ace-nine) · [主文 §3](https://ai-poker-wizard.app/study/lesson/same-board-two-more-queens#part-3) | 面對 1.4bb，BTN 拿 A🔷9🔷 有後門同花，94.2% 跟注。A☘️9☘️ 卻有 99.8% 棄牌。 |
| 289–290 | 35bb SRP LJ 對 HJ | Q❤️T🔷4❤️ | [過牌後的 A5s](https://ai-poker-wizard.app/study/lesson/middle-flat-five) · [主文 §5](https://ai-poker-wizard.app/study/lesson/same-board-two-more-queens#part-5) | LJ 過牌，HJ 拿 A♠️5♠️ 有 87.4% 下注。把跟注位置換到 BTN，這手只打 4.9%。兩個位置的整體下注率只差 4.5 個百分點。 |
| 297–298 | 35bb SRP LJ 對 CO | Q❤️T🔷4❤️ | [面對 1.4bb 的 76s](https://ai-poker-wizard.app/study/lesson/middle-flat-two-backdoors) · [主文 §3](https://ai-poker-wizard.app/study/lesson/same-board-two-more-queens#part-3) | LJ 打 1.4bb，CO 拿 7🔷6🔷 有 61.9% 加注。換到 BTN 只加注 5.5%，多數棄牌。 |
| 305–306 | 35bb SRP LJ 對 SB | Q❤️T🔷4❤️ | [暗三條拿價值](https://ai-poker-wizard.app/study/lesson/same-board-fourth-queen) · [主文 §7](https://ai-poker-wizard.app/study/lesson/same-board-two-more-queens#part-7) | SB 過牌，LJ 拿 Q♠️Q☘️ 有 18.8% 過牌。換成 Q♠️Q🔷 只過牌 2.6%，也讓 SB 有機會拿到 Q☘️T☘️ 兩對。 |
| 61–62 | 35bb SRP HJ 對 BTN | Q❤️T🔷4❤️ | [兩種紅心聽牌](https://ai-poker-wizard.app/study/lesson/same-board-two-big-hearts) · [主文 §5](https://ai-poker-wizard.app/study/lesson/same-board-two-more-queens#part-5) | HJ 過牌，BTN 拿 A❤️K❤️ 有 86.8% 跟著過。K❤️J❤️ 多了雙頭順聽牌，只有 2.7% 過牌。 |
| 93–94 | 35bb SRP HJ 對 SB | Q❤️T🔷4❤️ | [兩對要不要加注](https://ai-poker-wizard.app/study/lesson/same-board-one-royal) · [主文 §7](https://ai-poker-wizard.app/study/lesson/same-board-two-more-queens#part-7) | HJ 打 2.1bb，SB 拿 Q♠️T☘️ 有 90.7% 加到 7.95bb。換成 Q♠️T❤️，跟注占 83.1%。 |
| 313–314 | 35bb SRP HJ 對 CO | Q❤️T🔷4❤️ | [平跟 AA 後全下](https://ai-poker-wizard.app/study/lesson/middle-flat-shoving-aces) · [主文 §2](https://ai-poker-wizard.app/study/lesson/middle-flat-five-raises#part-2) | HJ 打 3.8bb，CO 只有 0.77% 全下。固定 CO 拿 A🔷A☘️，這手卻有 75.9% 全下。 |
| 73–74 | 60bb SRP CO 對 BTN | A❤️J🔷8☘️ | [頂對與暗三條](https://ai-poker-wizard.app/study/lesson/same-board-fifth-club) · [主文 §6](https://ai-poker-wizard.app/study/lesson/same-board-two-more-queens#part-6) | CO 過牌，BTN 打 5.9bb。CO 的 A♠️K❤️ 幾乎每次都加注，8♠️8🔷 卻有 69.2% 跟注。 |
| 105–106 | 60bb SRP CO 對 SB | A❤️J🔷8☘️ | [小盲防守大注](https://ai-poker-wizard.app/study/lesson/same-board-three-black-hands) · [主文 §6](https://ai-poker-wizard.app/study/lesson/same-board-two-more-queens#part-6) | CO 打 5.5bb，SB 的 T♠️9♠️、K♠️Q♠️ 都有超過 98% 跟注，4♠️4☘️ 則每次都棄牌。 |
| 325–326 | 60bb SRP BTN 對 SB | A❤️J🔷8☘️ | [小盲領打](https://ai-poker-wizard.app/study/lesson/same-board-lead-nine) · [主文 §6](https://ai-poker-wizard.app/study/lesson/same-board-two-more-queens#part-6) | SB 拿 T❤️9❤️，對 BTN 有 29.5% 領打 2.2bb，對 CO 每次都先過牌。整體領打率分別是 4.17% 和 0.02%。 |
| 203–204 | 40bb 4bet HJ 對 BB | K❤️T❤️T🔷 | [罕見的 4bet 範圍](https://ai-poker-wizard.app/study/lesson/same-board-fold-a-boat) · [主文 §6](https://ai-poker-wizard.app/study/lesson/sb-four-ace-ten#part-6) | HJ 4bet 到 17bb，被 BB 跟注。這條線的 HJ 在 K❤️T❤️T🔷 只留下 KK，三組合計約 0.15 組。BB 拿 K🔷T☘️ 已經是葫蘆，面對 3.55bb 仍棄牌。 |

## 原選題核對

以下沿用 [12 月 26 日原編號](handoffs/2026-12-26-mtt-unfinished-articles.md)。24 題都有對應內容。同一篇可能同時回答幾題，讀者可直接跳進對應段落，也能另開當時的手牌與圖表。P19 原題是 30bb，其他深度另列延伸。

| 編號 | 要判斷什麼 | 主文 | 原牌例 |
| --- | --- | --- | --- |
| D1 | 剩 152 人，BB 的 AJs 先加到 5bb，HJ 全下後還跟嗎？ | [讀第 7 段](https://ai-poker-wizard.app/study/lesson/bubble-middle-ace#part-7) | [牌例](https://ai-poker-wizard.app/study/lesson/bubble-blind-return) |
| D2 | PKO 決賽桌，BTN 加到 16bb，面對 BB 推 32bb 可以棄哪些牌？ | [讀第 5 段](https://ai-poker-wizard.app/study/lesson/ft-last-chip#part-5) | [牌例](https://ai-poker-wizard.app/study/lesson/case-ft-last-chip) |
| D3 | 決賽桌籌碼不變，換成 PKO，誰能多開、誰改成直接推？ | [讀第 2 段](https://ai-poker-wizard.app/study/lesson/prize-open-sevens#part-2) | [牌例](https://ai-poker-wizard.app/study/lesson/case-prize-open-sevens) |
| D4 | 盲戰 3bet 底池，連張、單跳張、雙跳張如何改變 BB 下注？ | [讀第 3 段](https://ai-poker-wizard.app/study/lesson/reraise-depth-blind-jack#part-3) | [牌例](https://ai-poker-wizard.app/study/lesson/ring-three-gaps) |
| P1 | 30bb，UTG 開池，LJ 加到 6.3bb。從 HJ 到 BB 哪些牌可以推？ | [讀第 5 段](https://ai-poker-wizard.app/study/lesson/cold-wheel#part-5) | [牌例](https://ai-poker-wizard.app/study/lesson/cold-early-sixes) |
| P2 | 25bb，LJ 開池，CO 加到 6.1bb。BTN 能跟的牌，SB 也能跟嗎？ | [讀第 4 段](https://ai-poker-wizard.app/study/lesson/cold-flat#part-4) | [牌例](https://ai-poker-wizard.app/study/lesson/cold-quarter-kings) |
| P3 | 30bb，LJ 開池，CO 加到 6.3bb。跟 P1 比，平跟的價值怎麼變？ | [讀第 4 段](https://ai-poker-wizard.app/study/lesson/cold-flat#part-4) | [牌例](https://ai-poker-wizard.app/study/lesson/cold-later-jacks) |
| P4 | 40bb，CO 加到 6.9bb。BTN 與 SB 的跟注邊界差在哪？ | [讀第 4 段](https://ai-poker-wizard.app/study/lesson/cold-flat#part-4) | [牌例](https://ai-poker-wizard.app/study/lesson/cold-button-ace-jack) |
| P5 | 50bb，面對 6.9bb，哪些牌改用較小的 4bet？ | [讀第 3 段](https://ai-poker-wizard.app/study/lesson/cold-forty-deuces#part-3) | [牌例](https://ai-poker-wizard.app/study/lesson/cold-queens-fifty) |
| P6 | SB limp，BB 提高加注尺寸，哪些牌從跟注改為全下或棄牌？ | [讀第 3 段](https://ai-poker-wizard.app/study/lesson/core-bvb-limp-nine#part-3) | [牌例](https://ai-poker-wizard.app/study/lesson/limp-fours-size) |
| P7 | 剩 152 人，4bb 從 CO 換到 BB。誰還能偷盲，BB 拿什麼防守？ | [讀第 2 段](https://ai-poker-wizard.app/study/lesson/bubble-button-swap#part-2) · [大盲視角](https://ai-poker-wizard.app/study/lesson/bubble-four-blinds#part-2) | [牌例](https://ai-poker-wizard.app/study/lesson/case-bubble-button-swap) |
| P8 | CO 4bet，BB 面對全下時怎麼考慮對稱與非對稱碼量？ | [讀第 3 段](https://ai-poker-wizard.app/study/lesson/cutoff-even-half#part-3) · [非對稱](https://ai-poker-wizard.app/study/lesson/cutoff-return-volume#part-3) | [牌例](https://ai-poker-wizard.app/study/lesson/case-cutoff-even-half) |
| P9 | 決賽桌 CO 13bb，BB 換成能淘汰你的人，還能推哪些牌？ | [讀第 2 段](https://ai-poker-wizard.app/study/lesson/ft-cutoff-ten#part-2) | [牌例](https://ai-poker-wizard.app/study/lesson/case-ft-cutoff-ten) |
| P10 | 決賽桌 4bb 短碼坐 BB 或 CO，SB 選 limp 還是全下？ | [讀第 2 段](https://ai-poker-wizard.app/study/lesson/ft-small-four#part-2) | [牌例](https://ai-poker-wizard.app/study/lesson/case-ft-small-four) |
| P11 | PKO 決賽桌，BTN 開池後，誰有機會拿到誰的賞金？ | [讀第 1 段](https://ai-poker-wizard.app/study/lesson/covered-final-button-pot#part-1) | [牌例](https://ai-poker-wizard.app/study/lesson/case-covered-final-button-pot) |
| P12 | PKO 盲戰，SB 能不能淘汰 BB，會影響哪些牌拿來 limp？ | [讀第 3 段](https://ai-poker-wizard.app/study/lesson/covered-final-limp-pair#part-3) | [牌例](https://ai-poker-wizard.app/study/lesson/case-covered-final-limp-pair) |
| P13 | PKO 決賽桌，HJ 開池後誰能贏主池，誰還能爭邊池？ | [讀第 2 段](https://ai-poker-wizard.app/study/lesson/covered-final-four-pots#part-2) | [牌例](https://ai-poker-wizard.app/study/lesson/case-covered-final-four-pots) |
| P14 | 80bb，A❤️6🔷3☘️ 上 BB 加到 10.4bb，LJ 和 BTN 如何再加注？ | [讀第 5 段](https://ai-poker-wizard.app/study/lesson/ace-branches#part-5) | [牌例](https://ai-poker-wizard.app/study/lesson/ace-reprice-removal) |
| P15 | 35、40bb 盲戰 4bet 底池，哪些翻牌 BB 更常 check back？ | [讀第 1 段](https://ai-poker-wizard.app/study/lesson/ring-four-rare-kings#part-1) | [牌例](https://ai-poker-wizard.app/study/lesson/ring-four-both-check) |
| P16 | 100bb 盲戰 4bet 底池，A 高乾面和低張連面誰先下注？ | [讀第 7 段](https://ai-poker-wizard.app/study/lesson/ring-four-backdoor-king#part-7) | [牌例](https://ai-poker-wizard.app/study/lesson/ring-four-hundred) |
| P17 | 80bb，換開池位置後，哪些翻牌會打破整體下注趨勢？ | [讀第 2 段](https://ai-poker-wizard.app/study/lesson/core-ace-caller#part-2) · [13 類翻牌](https://ai-poker-wizard.app/study#advanced/boards) | [牌例](https://ai-poker-wizard.app/study/lesson/ring-single-button-aces) |
| P18 | 30bb，7🔷6☘️5☘️ 被過牌加注，轉 K🔷 面對全下和小注各留哪些牌？ | [讀第 5 段](https://ai-poker-wizard.app/study/lesson/core-turn-xrc#part-5) | [牌例](https://ai-poker-wizard.app/study/lesson/seven-path-king-jam) |
| P19 | 盲戰 A🔷6♠️2❤️，SB 過牌跟注，轉 9☘️ 哪些牌能先下注？ | [讀第 2 段](https://ai-poker-wizard.app/study/lesson/blind-turn-king-nine#part-2) | [牌例](https://ai-poker-wizard.app/study/lesson/street-line-trap) |
| P20 | K 高乾面與同花面都轉 9☘️，第二槍各想留下哪些跟注？ | [讀第 2 段](https://ai-poker-wizard.app/study/lesson/street-line-spade-queen#part-2) | [牌例](https://ai-poker-wizard.app/study/lesson/case-street-line-spade-queen) |

原附錄的報表和轉牌已逐項查重。12 月 27 日當時共 460 組翻牌對抗、630 個轉牌決策。此後新增的單一牌面和回應另計，最新數量見[課程交接](handoffs/2026-12-23-mtt-range-path.md)。[離線測試](../cloudflare/study-route-coverage.test.mjs)檢查入口，教學深度仍要按上表的問題核對。

## 下次如何報進度

從原清單的 1,219 篇到 12 月 27 日的 3,021 篇，實際淨增 1,802 篇。光是 25bb squeeze 就從 7 篇擴到 38 篇。先前的剩餘篇數和全站完成百分比缺少固定分母，停止沿用。

1. 開工前列出本輪要解答的問題、位置、碼量、行動線和終點。先查現有文章，標明是補原課或另開新篇。
2. 只有列出逐篇題目與交稿條件後，才報這批的「已發布篇數／已定篇目」。另外列出改寫的舊課、臨時拆出的新篇和新發現的問題，保留原訂數量。
3. 結案時附正式站連結，核對圖表、Markdown 和互動。查詢筆數、缺資料的對抗、已發布文章分開追蹤。沿用[寫作與用語表](MTT_STYLE.md)，非盲位採 no limp，盲戰保留補盲，翻後限單挑 Chip EV。[資訊架構](MTT_IA_TODO.md)另案處理。
