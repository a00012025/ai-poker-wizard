# MTT 學堂原選題與查重清單（12 月 26 日存檔）

> **這是當時的選題說明。** D1～D4 和 P1～P20 現在都有課文可讀。實際閱讀入口見[原選題核對](../MTT_STUDY_TODO.md#原選題核對)，最新進度見[課程交接](2026-12-23-mtt-range-path.md)。下文提到的暫停、待寫與報表序號只適用於當天。請勿依此重抓或重寫。

2026 年 12 月 26 日，依主分支 `11567364` 盤點。**先處理 4 項上次留下的草稿線索，再從 20 個建議篇目挑選。** 標題暫定，還沒核實的結論用問題表示。先前估計的 350～450 篇沒有逐篇依據，不能用來算剩餘工作量。這份清單可隨新增解、查重及合篇更新。

[課程地圖](https://ai-poker-wizard.app/study)已有 1,219 篇，包含基礎 274、進階 940、歷史復盤 5。上次發布後，課文目錄沒有變動。[抓取與驗收交接](2026-12-23-mtt-range-path.md)另存資料進度。抓取和寫作維持暫停。

## 一、優先找回的草稿

目前環境只有舊工作區的 Git 登記，沒有實體目錄或未提交的草稿。下列檔名供原機找回用。先查原機備份，再決定是否重寫。找不到草稿時，以本表的情境和解庫重建，不要假設已寫到哪一段。

| 編號 | 暫定篇名 | 接續位置與缺口 |
| --- | --- | --- |
| D1 | 千人賽剩 152 人，BB 拿 AJs 加到 5bb，HJ 推回來還能跟嗎？ | 找 `course-icm-pressure` 的 `bubble-blind-return.js`。HJ 25bb 開到 2bb，BB 15bb 先加到 5bb。缺 BB 面對有效 15bb 的決策 `fu-11601-HJ-BB-R5-R15`。與剩 250、180、160 人的同價路線比較，先核對 AJs 有多少組走到這裡。 |
| D2 | PKO 決賽桌，BTN 加到 16bb 後，面對 BB 推 32bb 能蓋哪些牌？ | 找 `course-ft-audit` 的 `last-chip.js`、`prize-duels.js` 改動。桌 17138 已有 BTN 開 2bb、BB 加 8bb、BTN 加 16bb 與 BB 的選擇。缺最後一手 `ft-17138-BTN-BB-R2-R8-R16-R32`。BB 原有 34bb，須先分清誰能拿賞金。另比 BTN 從 8bb 直接推的分支。 |
| D3 | 決賽桌同一組籌碼，換成 PKO，誰能多開、誰改成直接推？ | 找 `course-ft-audit` 的 `prize-openings.js`。先還原有普通賽配對的桌號，再核對各桌開池尺寸和賞金。與[既有接推篇](https://ai-poker-wizard.app/study/lesson/ft-prize-ten)分開，這篇從開池者的決策開始。 |
| D4 | 盲戰 3bet 池，連張少一個或兩個點數，BB 的下注怎麼變？ | 找 `course-blind-sizes` 的 `blind-reraised-gaps.js`。先核對原稿選的牌面和碼量。接續 [JT9 篇](https://ai-poker-wizard.app/study/lesson/reraise-depth-blind-first)，分開列 SB 過牌率、BB 遇到過牌後的下注率與兩者相乘的結果。核實原稿第二個案例與測試是否齊全。 |

## 二、可先用現有資料核對的五篇

以下五篇把同一批補齊的 **16 個第三家決策**按問題分組。22 個原始決策中的另外 6 個是 25、30bb 面對 CO 全下，已有 [KQs 與 AQo 的對照](https://ai-poker-wizard.app/study/lesson/cold-kicker-cross)。這裡改看非全下 3bet。資料在 `cloudflare/study/branches.json`，原始補齊紀錄為 `c7e1132c`。選單有一個行動，不代表它的使用頻率大於零。

| 編號 | 建議篇名 | 座位與推導重點 |
| --- | --- | --- |
| P1 | 30bb，UTG 開、LJ 加到 6.3bb，從 HJ 到 BB 哪些牌敢推？ | HJ、CO、BTN、SB、BB 共 5 個決策。這棵樹只給蓋或推。先看身後剩幾家，再看即使輪到 BB，UTG 與 LJ 仍能回應。不能把沒有跟注選項解讀成跟注 EV 太低。 |
| P2 | 25bb，LJ 開、CO 加到 6.1bb，BTN 能跟的牌，小盲也能跟嗎？ | BTN、SB、BB 共 3 個決策。固定一手對子和一手同花大牌，把已投入盲注、剩餘位置與開池者再加注的風險拆開。 |
| P3 | 30bb，同樣是加到 6.3bb，換成 LJ 開、CO 加，為什麼要重新考慮平跟？ | BTN、SB、BB 共 3 個決策。先承接 P2 比深度，再與 P1 的同座位比較。標出兩棵樹的可選行動不同，避免把差異都歸給位置。 |
| P4 | 40bb，CO 加到 6.9bb，BTN 和 SB 的冷跟邊界差在哪？ | BTN、SB 共 2 個決策。先看拿中對和同花高牌時還能從誰手上拿價值，再比較直接推會讓哪些更差的牌退出。這批沒有 40bb BB 的同組補檔。 |
| P5 | 50bb，面對同樣的 6.9bb，哪些牌改用小 4bet？ | BTN、SB、BB 共 3 個決策。BTN 可加到 15bb，兩盲可加到 16bb。與 P4 比時，先分清行動選單，再看加完還能不能蓋。 |

## 三、補齊對應解後再寫的九篇

| 編號 | 建議篇名 | 先補或先核實哪些資料 |
| --- | --- | --- |
| P6 | 盲戰補盲後，BB 加大一級，SB 哪些牌先從跟注改成推或蓋？ | 接續 [35 與 40bb 的 A9o](https://ai-poker-wizard.app/study/lesson/core-bvb-limp-nine)。逐深度列原生尺寸，找至少兩桌有共同價格的對照。用同一手牌比較平跟、小再加與全下，避免重複既有 25bb A2o 案例。 |
| P7 | 千人賽剩 152 人，把 4bb 從 CO 換到 BB，誰還能偷盲？ | 對照 11600、11618。先核對八席籌碼、獎金和風險溢價方向，補 CO、BTN、SB 開池及 BB 回應。另列同桌 ChipEV。若其他席也變動，逐一標出。 |
| P8 | 泡沫前，CO 反加回來，大盲什麼時候還能接？ | 承接 D1，先逐一查重 CO 對 BB 的 19 個歷史候選。以剩 25%、18%、16%、15.2% 排序，保留碼量相近與盲位短碼兩條線，拆出相同價格能比較的部分。 |
| P9 | 決賽桌 CO 都是 13bb，BB 比你短與比你長，開推差多少？ | 桌 17312、17469 的 CO 都是 13bb，BB 分別 7、16bb。補兩桌 BB 對 CO 各原生尺寸的反應。BTN、SB 也不同，不能只用 BB 是否覆蓋來解釋結果。 |
| P10 | 決賽桌 4bb 短碼坐在 BB 或 CO，SB 要補盲還是直接推？ | 桌 17530、17531，SB 都是 14bb。比較 BB 4bb 與 16bb，也列前位大碼的移動。需要 BB 對補盲、加注、全下各自的合法回應。 |
| P11 | PKO 決賽桌，BTN 開池後，誰有機會拿到誰的賞金？ | 桌 17581，先核對 BTN 26bb、SB 13bb、BB 18bb 的回應，按小開與全下分開。找一手能接推卻不適合主動推的牌，若沒有就改寫實際邊界。 |
| P12 | PKO 盲戰，小盲被覆蓋和覆蓋對手時，補盲留下哪些牌？ | 桌 17134、17142，分別是 SB 10 對 BB 45、SB 26 對 BB 17。先各自找普通賽基準，再比較賞金造成的變化，避免把有效碼量也算進賞金效果。 |
| P13 | PKO 只有幾家超過 10bb，HJ 的開池要顧慮哪個短碼？ | 桌 17132，HJ 24bb，身後依序為 5、6、10、11bb。補各家面對 HJ 的回應，記錄誰能跟、誰能再推，並核對多人碰撞時的主池和邊池。 |
| P14 | 80bb，A❤️6🔷3☘️ 上 BB 加到 10.4bb，LJ 和 BTN 再加的牌有何不同？ | 承接 [花色混合篇](https://ai-poker-wizard.app/study/lesson/ace-mixture)。兩位開池者都先下 2bb，分別補 BB 面對 19.3、25.2bb 的四個回應。比較 A♠️K♠️ 與 A🔷K🔷 擋掉的繼續組合，先核實兩手的到達率。 |

## 四、由報表與轉牌先查重的六篇

以下是選題，不預設有反轉。若舊文已解釋相同機制，補對照圖即可。已有轉牌解時，優先接上翻牌篇的實際手牌。

| 編號 | 建議篇名 | 查重和比較方式 |
| --- | --- | --- |
| P15 | 35、40bb 盲戰 4bet 池，哪些牌面讓 BB 更常過牌到底？ | 先查第 112、116 份缺的翻牌是否有 SB 過牌範圍。缺資料與沒有決策分開。若只有部分有解，限定共同樣本並標分母，不做全牌面排名。 |
| P16 | 100bb 盲戰 4bet 池，A 高乾面和低張連面誰先打？ | 等第 123、124 份雙方報表齊全。先從小盲開到 4bb、大盲加到 12bb、小盲再加到 27bb 被跟的翻前範圍推導，再各選一張代表牌面驗證。 |
| P17 | 80bb，開池者換位置，哪種翻牌最容易打破整體下注趨勢？ | 先找回上一版缺的原始報表。按非盲位開池對 BB 的 13 個家族分組，固定家族才換位置。先讀附錄 A，已有相同對照就補舊篇。 |
| P18 | 30bb，7🔷6☘️5☘️ 被過牌加注後，K🔷 上面對推和小注各留哪些牌？ | 先查 [過牌加注基礎篇](https://ai-poker-wizard.app/study/lesson/core-turn-xrc)和 [K 轉牌篇](https://ai-poker-wizard.app/study/lesson/branch-turn-seven-king)。若尚缺防守方視角，比較 BTN 的一對、卡順與帶花色組合。 |
| P19 | A🔷6♠️2❤️ 轉 9☘️，盲戰裡小盲跟過一注後，哪些牌能先打？ | 先看 30bb 小盲開池、翻牌過牌跟注的路線。比較主動下注與再過牌，確認 20、50bb 有相同行動線才跨碼量。 |
| P20 | K 高乾面與單色面都轉 9☘️，第二槍要留下哪些跟注？ | 查 K♠️7🔷2❤️ 和 K♠️7♠️2♠️。先配對相同座位、底池與行動，再對照帶 ♠️ 與不帶 ♠️ 的同點數組合。分清翻牌已成花與轉牌才增加的聽牌。 |

## 交稿檢查

- 一篇以 5～10 分鐘為原則。開頭交代位置、籌碼與價格，每一步只講一件事，緊接資料圖或統一 13×13 矩陣。讀者不用答題就能繼續。
- 從整體頻率縮到具體底牌，再到對手會跟與會蓋的組合。區分手牌本身的勝率、阻擋、迫使對手放棄的權益和後續 EV。相近 EV 註明可能有收斂誤差。只在有證據時提煉規律與例外。
- 非盲位開池用 no limp，盲戰保留補盲。翻後限單挑 ChipEV。缺解先留白。每篇驗證引用的分母、牌局動畫、手機與桌機截圖、文章連結及 Markdown，再把編號改成已發布連結。
- 先前 330 份擴充報表中已取回 122 份，剩 208 份未請求。這批有 106 份完整、14 份無解、2 份不完整。上次後續行動清單還有 104 個候選待補。兩個數字都不能換算成文章數。原機的私有快取與清單尚待找回，未經指示不續抓。

## 附錄 A　翻牌報表查重清單

在 360 組已收錄對局中，以下 179 組尚未被任一課文的 `matchup` 欄位指定為主報表。以底池、開池者、對手、深度配對，任一角色或家族命中即排除。正文仍可能用其他方式比較同一組對局。接手時先查內文、圖表和 [報表工具](https://ai-poker-wizard.app/study#matchups)，再決定要補圖、加連結或獨立寫篇。3bet 及 4bet 池的「對手」指與開池者打到翻牌的另一家。

### 單加注池（SRP），共 86 組

| 開池者 | 對手與待查深度（bb） |
| --- | --- |
| UTG | **UTG+1** 50、80　／　**LJ** 30、50、80　／　**HJ** 30、50、80　／　**CO** 30、80　／　**BTN** 30、40、50　／　**SB** 30、50、80　／　**BB** 12、17、30、50、100 |
| UTG+1 | **LJ** 30、50、80　／　**HJ** 30、50、80　／　**CO** 30、50、80　／　**BTN** 30、50　／　**SB** 30、50、80　／　**BB** 10、17、20、25、30、40、50、80 |
| LJ | **HJ** 30、50　／　**CO** 30、50　／　**BTN** 30、40、50　／　**SB** 30、50　／　**BB** 10、14、20、50 |
| HJ | **CO** 30、50　／　**BTN** 50　／　**SB** 30、50　／　**BB** 12、17、20、30、50、60、80 |
| CO | **BTN** 30、50　／　**SB** 30、50、80　／　**BB** 20、25、30、50、80 |
| BTN | **SB** 50、80　／　**BB** 25、40、80 |
| SB | **BB** 20、50、80 |

### 3bet 池，共 65 組

| 開池者 | 對手與待查深度（bb） |
| --- | --- |
| UTG | **UTG+1** 30、50、80　／　**LJ** 30、50、80　／　**HJ** 30、50、80　／　**CO** 30、50、80　／　**BTN** 30、50、80　／　**SB** 30、50、80　／　**BB** 30、80 |
| UTG+1 | **LJ** 30、50、80　／　**HJ** 30、50、80　／　**CO** 30、50、80　／　**BTN** 30、50　／　**SB** 30、50、80　／　**BB** 30、50、80 |
| LJ | **HJ** 30、50　／　**CO** 30　／　**BTN** 30、50　／　**SB** 30、80　／　**BB** 30、80 |
| HJ | **CO** 30、50　／　**BTN** 50　／　**SB** 30、80　／　**BB** 80 |
| CO | **BTN** 50　／　**SB** 80　／　**BB** 30、50、80 |
| BTN | **SB** 30、50、80　／　**BB** 50、80 |
| SB | **BB** 50、60、100 |

### 4bet 池，共 28 組

| 開池者 | 對手與待查深度（bb） |
| --- | --- |
| UTG | **UTG+1** 50、80　／　**LJ** 80　／　**CO** 50、80　／　**BTN** 50、80　／　**SB** 80 |
| UTG+1 | **LJ** 50、80　／　**HJ** 50、80　／　**CO** 50　／　**SB** 80　／　**BB** 80 |
| LJ | **HJ** 50　／　**CO** 50　／　**BTN** 50　／　**BB** 80 |
| HJ | **CO** 50　／　**BTN** 50　／　**SB** 80　／　**BB** 80 |
| CO | **BB** 80 |
| BTN | **SB** 80　／　**BB** 80 |
| SB | **BB** 50、60 |

## 附錄 B　轉牌查重清單

526 個轉牌決策中，以下 145 個未直接掛在文章的節點清單、權益圖、指定對局或回應範例（程式欄位為 `nodeIds`、`spectrum`、`dealStudy.id`、`replyStudy.id`）。正文、共用圖表或互動選單仍可能引用它們。按碼量與牌面分組，先從連結還原翻前位置和翻牌路線，再比較同一條線。括號是決策數。

| 深度 | 翻牌 → 轉牌 | 待核對決策，按行動者分列 |
| --- | --- | --- |
| 20bb | 7🔷6☘️5☘️ → 9☘️ | BTN（4）[1](https://ai-poker-wizard.app/study/spot/c20-BTN-7d6c5c-vs-R1p8-C-9c-vs-R3) [2](https://ai-poker-wizard.app/study/spot/c20-BTN-7d6c5c-X-X-9c-vs-R1p8) [3](https://ai-poker-wizard.app/study/spot/c20-BTN-7d6c5c-XB-C-9c-vs-R4p55) [4](https://ai-poker-wizard.app/study/spot/c20-BTN-7d6c5c-X-X-9c-X)　BB（1）[1](https://ai-poker-wizard.app/study/spot/c20-BTN-7d6c5c-X-X-9c-X-vs-R1p8) |
| 20bb | A🔷6♠️2❤️ → 9☘️ | BB（3）[1](https://ai-poker-wizard.app/study/spot/c20-BTN-Ad6s2h-XB-C-9c-X-vs-R7p55) [2](https://ai-poker-wizard.app/study/spot/c20-BTN-Ad6s2h-XB-C-9c) [3](https://ai-poker-wizard.app/study/spot/c20-BTN-Ad6s2h-X-vs-R3-C-9c) |
| 20bb | K♠️7🔷2❤️ → 9☘️ | BTN（1）[1](https://ai-poker-wizard.app/study/spot/c20-BTN-Ks7d2h-X-X-9c-vs-R6p9) |
| 20bb | K♠️7♠️2♠️ → 9☘️ | BB（1）[1](https://ai-poker-wizard.app/study/spot/c20-BTN-Ks7s2s-X-vs-R1p1-C-9c-X-vs-R4p25)　BTN（1）[1](https://ai-poker-wizard.app/study/spot/c20-BTN-Ks7s2s-X-vs-R1p1-C-9c-vs-R1p55) |
| 30bb | 7🔷6☘️5☘️ → 2❤️ | BB（1）[1](https://ai-poker-wizard.app/study/spot/c30-BTN-7d6c5c2h-X-vs-R7p9)　BTN（1）[1](https://ai-poker-wizard.app/study/spot/c30-BTN-7d6c5c2h-vs-R1p9) |
| 30bb | 7🔷6☘️5☘️ → 7♠️ | BTN（1）[1](https://ai-poker-wizard.app/study/spot/c30-BTN-7d6c5c-X-X-7s-X) |
| 30bb | 7🔷6☘️5☘️ → 9☘️ | SB（6）[1](https://ai-poker-wizard.app/study/spot/c30-SB-7d6c5c9c-X-vs-R3) [2](https://ai-poker-wizard.app/study/spot/c30-SB-7d6c5c-X-X-9c-X-vs-R2) [3](https://ai-poker-wizard.app/study/spot/limp-7d6c5c-X-X-9c-X-vs-R1) [4](https://ai-poker-wizard.app/study/spot/c30-SB-7d6c5c-B-C-9c-X-vs-R3) [5](https://ai-poker-wizard.app/study/spot/iso-7d6c5c-X-X-9c-X-vs-R4) [6](https://ai-poker-wizard.app/study/spot/c30-SB-7d6c5c-B-C-9c)　BB（16）[1](https://ai-poker-wizard.app/study/spot/xr-9c-X-vs-R6p55) [2](https://ai-poker-wizard.app/study/spot/xx-9c-X-vs-R1p9) [3](https://ai-poker-wizard.app/study/spot/c30-SB-7d6c5c9c-vs-R2p4) [4](https://ai-poker-wizard.app/study/spot/limp-7d6c5c-X-vs-R2-C-9c-vs-R1p4) [5](https://ai-poker-wizard.app/study/spot/c30-BB3-7d6c5c-X-X-9c-X-vs-R4p5) [6](https://ai-poker-wizard.app/study/spot/c30-SB-7d6c5c-B-C-9c-vs-R6) [7](https://ai-poker-wizard.app/study/spot/c30-SB-7d6c5c-X-vs-R4-C-9c-vs-R3p2) [8](https://ai-poker-wizard.app/study/spot/c30-LJ-7d6c5c-X-X-9c-X-vs-R3p15) [9](https://ai-poker-wizard.app/study/spot/c30-BB3-7d6c5c-B-C-9c-vs-R6p7-vs-RAI) [10](https://ai-poker-wizard.app/study/spot/c30-BB3-7d6c5c-B-C-9c-vs-R2p7-vs-RAI) [11](https://ai-poker-wizard.app/study/spot/c30-BB3-7d6c5c-X-X-9c) [12](https://ai-poker-wizard.app/study/spot/c30-SB-7d6c5c-B-C-9c-X) [13](https://ai-poker-wizard.app/study/spot/c30-SB-7d6c5c-X-X-9c-X) [14](https://ai-poker-wizard.app/study/spot/c30-LJ-7d6c5c-vs-R1p9-C-9c) [15](https://ai-poker-wizard.app/study/spot/limp-7d6c5c-X-X-9c-X) [16](https://ai-poker-wizard.app/study/spot/iso-7d6c5c-X-X-9c-X)　BTN（6）[1](https://ai-poker-wizard.app/study/spot/xr-9c-vs-R4) [2](https://ai-poker-wizard.app/study/spot/c30-BB3-7d6c5c9c-vs-R4p05) [3](https://ai-poker-wizard.app/study/spot/hj3-7d6c5c-X-X-9c-vs-R3p8) [4](https://ai-poker-wizard.app/study/spot/hj-7d6c5c-X-X-9c-vs-R1p35) [5](https://ai-poker-wizard.app/study/spot/c30-BB3-7d6c5c-X-X-9c-vs-R1p8) [6](https://ai-poker-wizard.app/study/spot/hj-7d6c5c-X-vs-R2p2-C-9c-vs-R2p2)　LJ（3）[1](https://ai-poker-wizard.app/study/spot/c30-LJ-7d6c5c9c-vs-R1p9) [2](https://ai-poker-wizard.app/study/spot/c30-LJ-7d6c5c-vs-R1p9-C-9c-vs-R5p2) [3](https://ai-poker-wizard.app/study/spot/c30-LJ-7d6c5c-X-X-9c-X) |
| 30bb | 7🔷6☘️5☘️ → A☘️ | BB（1）[1](https://ai-poker-wizard.app/study/spot/c30-BTN-7d6c5c-X-X-Ac)　BTN（1）[1](https://ai-poker-wizard.app/study/spot/c30-BTN-7d6c5c-X-X-Ac-X) |
| 30bb | 7🔷6☘️5☘️ → K🔷 | BB（3）[1](https://ai-poker-wizard.app/study/spot/c30-BTN-7d6c5cKd-X-vs-R5p2) [2](https://ai-poker-wizard.app/study/spot/xr-Kd-X-vs-R4) [3](https://ai-poker-wizard.app/study/spot/xx-Kd-X-vs-R4p75)　BTN（3）[1](https://ai-poker-wizard.app/study/spot/xr-Kd-vs-RAI) [2](https://ai-poker-wizard.app/study/spot/xx-Kd-vs-R1p15) [3](https://ai-poker-wizard.app/study/spot/c30-BTN-7d6c5c-vs-R1p9-C-Kd-X) |
| 30bb | 9❤️7❤️3🔷 → 9☘️ | BB（2）[1](https://ai-poker-wizard.app/study/spot/c30-BTN-9h7h3d-X-X-9c) [2](https://ai-poker-wizard.app/study/spot/c30-BTN-9h7h3d-X-vs-R3p15-C-9c)　BTN（2）[1](https://ai-poker-wizard.app/study/spot/c30-BTN-9h7h3d-X-X-9c-X) [2](https://ai-poker-wizard.app/study/spot/c30-BTN-9h7h3d-X-vs-R3p15-C-9c-X) |
| 30bb | A🔷6♠️2❤️ → 4❤️ | BB（1）[1](https://ai-poker-wizard.app/study/spot/c30-BTN-Ad6s2h-X-X-4h) |
| 30bb | A🔷6♠️2❤️ → 6☘️ | BB（2）[1](https://ai-poker-wizard.app/study/spot/c30-BTN-Ad6s2h6c-X-vs-R3p15) [2](https://ai-poker-wizard.app/study/spot/c30-BTN-Ad6s2h-X-X-6c) |
| 30bb | A🔷6♠️2❤️ → 9☘️ | SB（7）[1](https://ai-poker-wizard.app/study/spot/c30-SB-Ad6s2h9c) [2](https://ai-poker-wizard.app/study/spot/c30-SB-Ad6s2h9c-X-vs-R6) [3](https://ai-poker-wizard.app/study/spot/limp-Ad6s2h-X-X-9c-X-vs-R1) [4](https://ai-poker-wizard.app/study/spot/limp-Ad6s2h-vs-R1-C-9c-X-vs-R3p3) [5](https://ai-poker-wizard.app/study/spot/c30-SB-Ad6s2h-X-X-9c-X-vs-R4) [6](https://ai-poker-wizard.app/study/spot/c30-SB-Ad6s2h-X-X-9c) [7](https://ai-poker-wizard.app/study/spot/iso-Ad6s2h-X-X-9c)　BB（9）[1](https://ai-poker-wizard.app/study/spot/c30-SB-Ad6s2h9c-X) [2](https://ai-poker-wizard.app/study/spot/c30-LJ-Ad6s2h-X-vs-R1p15-C-9c-X-vs-R4p4) [3](https://ai-poker-wizard.app/study/spot/limp-Ad6s2h-X-X-9c-vs-R2) [4](https://ai-poker-wizard.app/study/spot/c30-BB3-Ad6s2h-X-X-9c-X-vs-R4p5) [5](https://ai-poker-wizard.app/study/spot/iso-Ad6s2h-X-vs-R2-C-9c-vs-R2p4) [6](https://ai-poker-wizard.app/study/spot/c30-BB3-Ad6s2h-X-X-9c) [7](https://ai-poker-wizard.app/study/spot/c30-LJ-Ad6s2h-X-X-9c) [8](https://ai-poker-wizard.app/study/spot/c30-LJ-Ad6s2h-X-vs-R1p15-C-9c) [9](https://ai-poker-wizard.app/study/spot/limp-Ad6s2h-X-X-9c-X)　BTN（6）[1](https://ai-poker-wizard.app/study/spot/c30-BB3-Ad6s2h9c-vs-R4p05) [2](https://ai-poker-wizard.app/study/spot/c30-BB3-Ad6s2h-B-C-9c-vs-R6p7) [3](https://ai-poker-wizard.app/study/spot/c30-BB3-Ad6s2h-X-X-9c-vs-R8p95) [4](https://ai-poker-wizard.app/study/spot/hj-Ad6s2h-X-X-9c-vs-R2p2) [5](https://ai-poker-wizard.app/study/spot/hj3-Ad6s2h-X-vs-R1p5-C-9c-vs-R2p7) [6](https://ai-poker-wizard.app/study/spot/c30-BB3-Ad6s2h-X-X-9c-X) |
| 30bb | A🔷6♠️2❤️ → K🔷 | BB（1）[1](https://ai-poker-wizard.app/study/spot/c30-BTN-Ad6s2h-X-X-Kd) |
| 30bb | A❤️6🔷4❤️ → 9☘️ | BB（2）[1](https://ai-poker-wizard.app/study/spot/c30-BTN-Ah6d4h-X-X-9c) [2](https://ai-poker-wizard.app/study/spot/c30-BTN-Ah6d4h-X-vs-R3p15-C-9c)　BTN（1）[1](https://ai-poker-wizard.app/study/spot/c30-BTN-Ah6d4h-X-vs-R3p15-C-9c-X) |
| 30bb | J🔷5❤️3❤️ → 9☘️ | BB（2）[1](https://ai-poker-wizard.app/study/spot/c30-BTN-Jd5h3h-X-X-9c) [2](https://ai-poker-wizard.app/study/spot/c30-BTN-Jd5h3h-X-vs-R1p15-C-9c)　BTN（2）[1](https://ai-poker-wizard.app/study/spot/c30-BTN-Jd5h3h-X-X-9c-X) [2](https://ai-poker-wizard.app/study/spot/c30-BTN-Jd5h3h-X-vs-R1p15-C-9c-X) |
| 30bb | J❤️8❤️8🔷 → 9☘️ | BB（2）[1](https://ai-poker-wizard.app/study/spot/c30-BTN-Jh8h8d-X-X-9c) [2](https://ai-poker-wizard.app/study/spot/c30-BTN-Jh8h8d-X-vs-R1p15-C-9c)　BTN（2）[1](https://ai-poker-wizard.app/study/spot/c30-BTN-Jh8h8d-X-X-9c-X) [2](https://ai-poker-wizard.app/study/spot/c30-BTN-Jh8h8d-X-vs-R1p15-C-9c-X) |
| 30bb | J❤️9🔷7☘️ → 9☘️ | BB（2）[1](https://ai-poker-wizard.app/study/spot/c30-BTN-Jh9d7c-X-X-9c) [2](https://ai-poker-wizard.app/study/spot/c30-BTN-Jh9d7c-X-vs-R1p15-C-9c)　BTN（2）[1](https://ai-poker-wizard.app/study/spot/c30-BTN-Jh9d7c-X-X-9c-X) [2](https://ai-poker-wizard.app/study/spot/c30-BTN-Jh9d7c-X-vs-R1p15-C-9c-X) |
| 30bb | K❤️K🔷K☘️ → 9☘️ | BB（2）[1](https://ai-poker-wizard.app/study/spot/c30-BTN-KhKdKc-X-X-9c) [2](https://ai-poker-wizard.app/study/spot/c30-BTN-KhKdKc-X-vs-R1p9-C-9c)　BTN（1）[1](https://ai-poker-wizard.app/study/spot/c30-BTN-KhKdKc-X-vs-R1p9-C-9c-X) |
| 30bb | K❤️K🔷K☘️ → A❤️ | BB（1）[1](https://ai-poker-wizard.app/study/spot/c30-BTN-KhKdKc-X-X-Ah) |
| 30bb | K❤️K🔷K☘️ → K♠️ | BB（1）[1](https://ai-poker-wizard.app/study/spot/c30-BTN-KhKdKc-X-X-Ks) |
| 30bb | K❤️T🔷5❤️ → 9☘️ | BB（2）[1](https://ai-poker-wizard.app/study/spot/c30-BTN-KhTd5h-X-X-9c) [2](https://ai-poker-wizard.app/study/spot/c30-BTN-KhTd5h-X-vs-R1p15-C-9c)　BTN（2）[1](https://ai-poker-wizard.app/study/spot/c30-BTN-KhTd5h-X-X-9c-X) [2](https://ai-poker-wizard.app/study/spot/c30-BTN-KhTd5h-X-vs-R1p15-C-9c-X) |
| 30bb | K❤️T🔷5❤️ → A♠️ | BTN（1）[1](https://ai-poker-wizard.app/study/spot/c30-BTN-KhTd5h-X-X-As-X) |
| 30bb | K♠️7🔷2❤️ → 7☘️ | BTN（1）[1](https://ai-poker-wizard.app/study/spot/c30-BTN-Ks7d2h-X-X-7c-X) |
| 30bb | K♠️7🔷2❤️ → 9☘️ | BB（2）[1](https://ai-poker-wizard.app/study/spot/c30-BTN-Ks7d2h-XB-C-9c-X-vs-R7p9) [2](https://ai-poker-wizard.app/study/spot/c30-BTN-Ks7d2h-XB-C-9c)　BTN（1）[1](https://ai-poker-wizard.app/study/spot/c30-BTN-Ks7d2h-XB-C-9c-X) |
| 30bb | K♠️7🔷2❤️ → A☘️ | BTN（1）[1](https://ai-poker-wizard.app/study/spot/c30-BTN-Ks7d2h-X-X-Ac-X) |
| 30bb | K♠️7♠️2♠️ → 7☘️ | BTN（2）[1](https://ai-poker-wizard.app/study/spot/c30-BTN-Ks7s2s-X-X-7c-X) [2](https://ai-poker-wizard.app/study/spot/c30-BTN-Ks7s2s-X-vs-R1p15-C-7c-X) |
| 30bb | K♠️7♠️2♠️ → 9☘️ | BB（2）[1](https://ai-poker-wizard.app/study/spot/c30-BTN-Ks7s2s-XB-C-9c-X-vs-R5p2) [2](https://ai-poker-wizard.app/study/spot/c30-BTN-Ks7s2s-XB-C-9c)　BTN（3）[1](https://ai-poker-wizard.app/study/spot/c30-BTN-Ks7s2s-XB-C-9c-vs-R4p75) [2](https://ai-poker-wizard.app/study/spot/c30-BTN-Ks7s2s-X-vs-R1p15-C-9c-vs-R1p6) [3](https://ai-poker-wizard.app/study/spot/c30-BTN-Ks7s2s-XB-C-9c-X) |
| 30bb | K♠️7♠️2♠️ → A♠️ | BB（1）[1](https://ai-poker-wizard.app/study/spot/c30-BTN-Ks7s2s-X-X-As) |
| 30bb | Q❤️Q🔷6❤️ → 9☘️ | BB（2）[1](https://ai-poker-wizard.app/study/spot/c30-BTN-QhQd6h-X-X-9c) [2](https://ai-poker-wizard.app/study/spot/c30-BTN-QhQd6h-X-vs-R1p15-C-9c)　BTN（2）[1](https://ai-poker-wizard.app/study/spot/c30-BTN-QhQd6h-X-X-9c-X) [2](https://ai-poker-wizard.app/study/spot/c30-BTN-QhQd6h-X-vs-R1p15-C-9c-X) |
| 30bb | T❤️8🔷7☘️ → 9☘️ | BB（2）[1](https://ai-poker-wizard.app/study/spot/c30-BTN-Th8d7c-X-X-9c) [2](https://ai-poker-wizard.app/study/spot/c30-BTN-Th8d7c-X-vs-R1p9-C-9c)　BTN（2）[1](https://ai-poker-wizard.app/study/spot/c30-BTN-Th8d7c-X-X-9c-X) [2](https://ai-poker-wizard.app/study/spot/c30-BTN-Th8d7c-X-vs-R1p9-C-9c-X) |
| 50bb | 7🔷6☘️5☘️ → 9☘️ | BTN（5）[1](https://ai-poker-wizard.app/study/spot/c50-BTN-7d6c5c-X-X-9c-vs-R1p2) [2](https://ai-poker-wizard.app/study/spot/c50-BTN-7d6c5c-X-vs-R3p35-C-9c-vs-R2p55) [3](https://ai-poker-wizard.app/study/spot/c50-BTN-7d6c5c-XB-C-9c-vs-R2) [4](https://ai-poker-wizard.app/study/spot/c50-BTN-7d6c5c-X-X-9c-X) [5](https://ai-poker-wizard.app/study/spot/c50-BTN-7d6c5c-X-vs-R3p35-C-9c-X)　BB（2）[1](https://ai-poker-wizard.app/study/spot/c50-BTN-7d6c5c-X-vs-R3p35-C-9c-X-vs-R4p2) [2](https://ai-poker-wizard.app/study/spot/c50-BTN-7d6c5c-X-X-9c-X-vs-R2) |
| 50bb | A🔷6♠️2❤️ → 9☘️ | BB（2）[1](https://ai-poker-wizard.app/study/spot/c50-BTN-Ad6s2h-XB-C-9c-X-vs-R5p55) [2](https://ai-poker-wizard.app/study/spot/c50-BTN-Ad6s2h-XB-C-9c) |
| 50bb | K♠️7🔷2❤️ → 9☘️ | BTN（1）[1](https://ai-poker-wizard.app/study/spot/c50-BTN-Ks7d2h-X-X-9c-vs-R1p2) |
| 50bb | K♠️7♠️2♠️ → 9☘️ | BB（1）[1](https://ai-poker-wizard.app/study/spot/c50-BTN-Ks7s2s-X-vs-R1p2-C-9c-X-vs-R7p05)　BTN（1）[1](https://ai-poker-wizard.app/study/spot/c50-BTN-Ks7s2s-X-vs-R1p2-C-9c-vs-R1p7) |
| 80bb | 7🔷6☘️5☘️ → 9☘️ | LJ（1）[1](https://ai-poker-wizard.app/study/spot/f80-lj-sb-7d6c5c-9c-vs-R8p3) |
| 80bb | A🔷6♠️2❤️ → 9☘️ | BTN（1）[1](https://ai-poker-wizard.app/study/spot/f80-co-btn-Ad6s2h-X-X-9c-vs-R4p45)　CO（2）[1](https://ai-poker-wizard.app/study/spot/f80-co-btn-Ad6s2h-9c-X-vs-R26p7) [2](https://ai-poker-wizard.app/study/spot/f80-co-btn-Ad6s2h-X-X-9c-X-vs-R22p25) |
