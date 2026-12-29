# MTT 學堂待補課題

[最新閱讀路徑](handoffs/2026-12-23-mtt-range-path.md) · [原選題核對](#原選題核對) · [資料缺口](#資料缺口) · [上一輪交接](handoffs/2026-12-27-mtt-scope.md)

## 12 月 29 日收尾與接手順序

**正式站目前是 [#515](https://github.com/a00012025/ai-poker-wizard/pull/515) 的 522 篇。** [#517](https://github.com/a00012025/ai-poker-wizard/pull/517) 已合併到 `main` 的 `c7bca93b`，共 39 篇基礎課和 486 篇進階課。原有 3,022 篇都已歸入課程，保留的 3,008 則獨立牌例不重複計入篇數。以下兩個 PR 尚未合併或上線。手牌抓取已暫停。

1. [ ] **先驗 [#518](https://github.com/a00012025/ai-poker-wizard/pull/518) 的部署修正與牌例。** #517 的正式部署在 Cloudflare 測試階段停止，6,825 項測試只有 `bubble-middle.test.mjs` 這一項失敗。原測試只預期 24 個回應，補入桌 8026 後，UTG+1、LJ、HJ 各多一個面對大盲加到 5bb 和面對 15bb 全下的決定。修正後逐筆檢查 30 個回應、底池、位置及跟注成本。連同翻前、ICM、決賽桌、賞金賽、翻牌與轉牌的重播圖、比較對象、底池門檻和用語，末次相關測試 271 項通過。手動抽查 [765 的 K♠️8♠️](https://ai-poker-wizard.app/study/lesson/post-face-bet#part-2)，圖上 BB 棄牌 14%，固定 BTN 的兩張底牌後約 16.5%。
2. [ ] **在最後一版重跑瀏覽器檢查。** #518 初版檢查 3,538 頁、80,293 個連結目標，無失效連結。截圖中止前完成 2,709 張。這些結果只適用於初版，合併前須重建並核對全站手機和桌面圖、圖表順序及複製文章內容。
3. [ ] **再整合 [#519](https://github.com/a00012025/ai-poker-wizard/pull/519)。** 這批只包含 64 個已核對的獎金與賞金決策，補回 7,567 格。相關測試 108 項通過。合併前先同步 #518，檢查重疊牌例是否同時保留重播手牌和新的逐手 EV。核對 [決賽桌的大盲](https://ai-poker-wizard.app/study/lesson/ft-last-chip#part-6)、[100bb 賞金桌的 TT](https://ai-poker-wizard.app/study/lesson/core-pko-deep#part-4)。
4. [ ] **合併後從乾淨的 main 完整測試、部署與驗站。** 依 [部署流程](../.claude/skills/deploy-production/SKILL.md) 執行，確認 [ICM 的 3bet](https://ai-poker-wizard.app/study/lesson/icm-early-threebet)、[碼量覆蓋](https://ai-poker-wizard.app/study/lesson/icm-cover-threebet) 和 [50bb squeeze](https://ai-poker-wizard.app/study/lesson/core-squeeze-last-call#part-7) 的 HTML、Markdown、範圍圖與實際部署版本一致。
5. [ ] **翻前逐手明細另計。** 687 筆中已查到 117 筆。扣掉 #519 的 64 筆，另有 53 筆已取得原解但尚未核對課文，570 筆尚未取得。下次先離線核對這 53 筆的組數、EV、棄牌率與文字，再決定是否恢復查詢。原始快取在原機的 `~/.local/state/apw-study-20261229/partial`，不進 Git。用 `uv run python -m scripts.study_expand_tables --published --cache-dir ~/.local/state/apw-study-20261229/partial` 先試算，不要自動發布。異常的 40bb 解、兩組無法重現的跟注 EV 和 26 份整批報表仍見[資料缺口](#資料缺口)。這些數量不能換算成待寫篇數。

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

以下按位置、碼量列出課文已經比較哪些決策，還有哪幾家先跟注或再加注的情境尚待查核。每列都能延伸原課，無法直接換算成待寫的篇數。

| 主題 | 要固定的條件與下一個問題 |
| --- | --- |
| 30bb squeeze | [CO 和 BTN 的 99，第 3 至 6 節](https://ai-poker-wizard.app/study/lesson/squeeze-inside-nines#part-3)有三個開池位置的逐家跟注表與範圍圖。固定 HJ 平跟，假設全下後前面的人都棄牌，UTG、UTG+1、LJ 開池共 27 個決策已核對。LJ 開池、BTN 推，兩盲棄牌後，LJ 和 HJ 各自面對全下都會棄 AJs。若 LJ 棄牌，HJ 卻會拿約 1.94 組 66 和 3.37 組 88 跟。尚未推算有人先跟注的分支。 |
| 35、40bb squeeze | [35bb 的 TT、JTs、QJs、KQs，第 2、3 節](https://ai-poker-wizard.app/study/lesson/squeeze-middle-tens#part-2)有兩組位置的範圍圖與 EV 比較。HJ 跟、CO 推，UTG 拿 99 全棄，換 LJ 開池就全跟。[CO 跟、BTN 推，第 6 至 8 節](https://ai-poker-wizard.app/study/lesson/squeeze-thirty-five-queen#part-6)接著比較開池者棄牌後 CO 的 KQs，從全棄變成約 97% 跟。40bb 固定 LJ 開、CO 跟，兩盲棄牌後，LJ 和 CO 各自面對 BTN 加到 8.1bb 都不棄 KQs、AJs，面對全下卻都棄。兩組未逐家核對身後玩家的回應。 |
| 40、50bb 同花牌 | [UTG 開、LJ 跟，第 3、4 節](https://ai-poker-wizard.app/study/lesson/squeeze-thirty-five-queen#part-3)對照 KQs 的推與平跟。40bb，HJ 拿 KQs 推比平跟少賺 0.003bb。換成 BTN，推反而多賺 0.107bb。50bb 兩個位置都不推。已補 13 個回應，涵蓋 HJ 和 BTN 全下或加注後，UTG 及 UTG 棄牌後 LJ 的決定。40bb 兩家都加到 8bb，50bb 分別加到 9.2bb 和 8.1bb。另看[最後決定的 LJ](https://ai-poker-wizard.app/study/lesson/core-squeeze-last-call)。40bb 面對 BTN 推，UTG 的 TT 每次棄牌，輪到 LJ 拿 TT 卻每次跟注。 |
| 50bb 的 QQ 和 KQs | [HJ 或 CO 平跟，第 6 至 9 節](https://ai-poker-wizard.app/study/lesson/squeeze-middle-tens#part-6)比較 BTN 和 SB 的加注 EV 及對手的範圍。UTG 開、HJ 跟、BTN 推，兩盲棄牌後，UTG 棄 TT，輪到 HJ 的 3.91 組 TT 卻全跟。另補 8 個回應。前四個固定 HJ 平跟、SB 推，比較 UTG、UTG+1 及其棄牌後的 HJ。後四個看 UTG 或 LJ 棄牌後，[CO 面對 BTN 或 SB 推](https://ai-poker-wizard.app/study/lesson/core-squeeze-last-call#part-8)的決定。UTG 開池時，CO 拿 AQs 遇到 BTN 推，每次棄牌。換 SB 推，CO 卻有約 83% 跟注。這組只比較開池者先棄牌的分支。沒有用單挑的結果替代多人跟注或後續 4bet。 |
| 泡沫前其他位置對 BB | 從 [CO 對 BB](https://ai-poker-wizard.app/study/lesson/cutoff-even-five)回到 UTG 至 HJ。先固定[全桌 30bb，比較同價的 3bet](https://ai-poker-wizard.app/study/lesson/icm-early-threebet)，再看[同樣 8bb，LJ、HJ 的跟注範圍](https://ai-poker-wizard.app/study/lesson/icm-cover-threebet)。後者要分清楚輸給 BB 會被淘汰，還是能剩下 4bb。 |

## 已補進原課的對照

| 原本缺哪一步 | 現在可以核對的判斷 |
| --- | --- |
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

- [ ] **40bb CO 開池，SB 3bet 到 8.6bb，輪到 BB。** [第三家面對 3bet](https://ai-poker-wizard.app/study/lesson/cold-raise-price) 的決策 `br-d40-CO-SB-2-R8.6` 共有 12 種手牌的權重大於 1。A9s 恰好是 1.01，另外 11 種超過[重播檢查](../src/study/published_details.py)的容許上限 1.01，包括 ATs 1.435 和 AA 1.28。全範圍的權重加總相當於 1,333.21 組，已超過實際可能的 1,326 組。保留已核對的 45 格，另外 124 格只有概略頻率，沒有可核對的 EV。12 月 29 日用相同參數重查，異常仍在。等來源修正後再獨立驗證。名稱最後多一個 `-F` 的資料已輪回 CO，不能拿來補 BB。

- [ ] **翻前手牌明細（#517 合併時的基準）。** 原清單有 702 筆已收錄相同行動線，其中 15 筆翻後已核對到顯示門檻。687 筆翻前有整體策略及 13×13 範圍（381 筆獎金與賞金桌、306 筆翻前行動），尚有 51,619 格可補精確頻率與各行動 EV。這些格子在補齊前只顯示估計，沒有明細不等於棄牌。
- [ ] **原清單的 154 筆後續回應都已查過，9 筆沒有精確解。** 先前核對的 70 筆包括 68 筆 30 到 50bb squeeze，另有 50bb 的 BTN 回應 LJ 全下、100bb PKO 的 BB 回應 BTN 全下。這次查的是 UTG 到 HJ 開池，遇到 BB 3bet 或全下的 84 筆。70 筆加入公開範圍表。其餘 14 筆的 BB 全下率都低於 0.01%，其中 5 筆取得精確解，僅用來查核。最後 9 筆收到警告或替代解，BB 原本用這條線的頻率最高只有 0.0003%，工具不提供這些選項。另核對 BB 3bet 後遇到 4bet 的 14 筆回應，以及剩 152 人、SB 只剩 10bb 時的 7 筆回應。這 21 筆都取得精確解，獨立計數。
- [ ] **保留 99 尚未解釋的 EV 差異。** [25bb 大盲拿 88 和 99](https://ai-poker-wizard.app/study/lesson/squeeze-quarter-open-stays#part-4) 已補入 UTG 只有約 0.024 組的 77，無論大盲跟注或棄牌都有下一步。獨立發牌試算也支持 88 更適合跟注，但 99 算出約 +0.016bb，原解卻是 −0.077bb。漏掉 UTG 的 77、忽略前面玩家的棄牌或只改跟注成本，都無法同時重現 88 與 99 的 EV。保留兩種結果，現有資料還不能判定原因。
- [ ] **50bb，HJ 拿 AQs 跟注小盲全下。** [小盲都推三組 KQs](https://ai-poker-wizard.app/study/lesson/core-squeeze-last-call#part-7)。UTG 改成 UTG+1 開池，跟注相對棄牌從 −0.092bb 變成 +0.253bb，單看小盲的牌，勝率估計卻從 46.0% 降到 44.9%。固定 HJ 的 A♠️Q♠️，按六家棄牌玩家各自的行動範圍發牌，每桌 450 萬次，仍約 46.2% 和 45.0%。兩桌的大盲都只跟 JJ 以上和 AK。模擬得到的跟注 EV 約 +0.44bb 和 −0.78bb，方向和原解相反。已核對底池、價格及各家當下的選擇，差異仍無法歸因。
- [ ] **整批翻牌報表另追。** 原 330 份都已核對，另查 28 份。35bb 和 60bb 的單加注底池、40bb HJ 對 BB 的 4bet 底池仍有 13 組對抗共 26 份拿不到整批結果。13 組都有單牌面解，見[各組可讀的牌例](#缺整批報表時可以先讀哪些牌面)。[報表編號與位置](handoffs/2026-12-27-mtt-scope.md#報表查核結果)及[單一決策去重方式](handoffs/2026-12-27-mtt-scope.md#單一決策查詢去重)分開記錄。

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
| 61–62 | 35bb SRP HJ 對 BTN | Q❤️T🔷4❤️ | [兩種紅心聽牌](https://ai-poker-wizard.app/study/lesson/same-board-two-big-hearts) · [主文 §1](https://ai-poker-wizard.app/study/lesson/same-board-two-more-queens#part-1) | HJ 過牌，BTN 拿 A❤️K❤️ 有 86.8% 跟著過。K❤️J❤️ 多了雙頭順聽牌，只有 2.7% 過牌。 |
| 93–94 | 35bb SRP HJ 對 SB | Q❤️T🔷4❤️ | [兩對要不要加注](https://ai-poker-wizard.app/study/lesson/same-board-one-royal) · [主文 §7](https://ai-poker-wizard.app/study/lesson/same-board-two-more-queens#part-7) | HJ 打 2.1bb，SB 拿 Q♠️T☘️ 有 90.7% 加到 7.95bb。換成 Q♠️T❤️，跟注占 83.1%。 |
| 313–314 | 35bb SRP HJ 對 CO | Q❤️T🔷4❤️ | [平跟 AA 後全下](https://ai-poker-wizard.app/study/lesson/middle-flat-shoving-aces) · [主文 §2](https://ai-poker-wizard.app/study/lesson/middle-flat-five-raises#part-2) | HJ 打 3.8bb，CO 只有 0.77% 全下。固定 CO 拿 A🔷A☘️，這手卻有 75.9% 全下。 |
| 73–74 | 60bb SRP CO 對 BTN | A❤️J🔷8☘️ | [頂對與暗三條](https://ai-poker-wizard.app/study/lesson/same-board-fifth-club) · [主文 §6](https://ai-poker-wizard.app/study/lesson/same-board-two-more-queens#part-6) | CO 過牌，BTN 打 5.9bb。CO 的 A♠️K❤️ 幾乎每次都加注，8♠️8❤️ 卻有 75.7% 跟注。 |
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
