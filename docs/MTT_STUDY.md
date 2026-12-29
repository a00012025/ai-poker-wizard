# 公開 MTT 學堂

先看[最新課程路徑與交接](handoffs/2026-12-23-mtt-range-path.md)與[教材待辦](MTT_STUDY_TODO.md)。原本獨立的 12 月 26 日分支已收進[原選題和查重清單](handoffs/2026-12-26-mtt-unfinished-articles.md)。後續新題與資料缺口統一在待辦頁追蹤。

新增或修改 MTT 學堂文章、圖表與互動工具前，先讀[寫作與共用用語表](MTT_STYLE.md)。

[課程地圖](https://ai-poker-wizard.app/study) 用於賽後研究。先讀七章主線，再按行動線選擇延伸文章。每個單元從一個決策開始，在單元裡逐步換位置、碼量、行動或牌面。每篇都有推導和圖表，讀者能直接閱讀，也能播放牌局、切換手牌和對照情境。網站公開，無須登入，不保存個人紀錄。只提供已發佈的情境。

[進階專題](https://ai-poker-wizard.app/study#advanced) 分成翻前、翻牌、轉牌、ICM、決賽桌、PKO 與反例。[ICM 路徑](https://ai-poker-wizard.app/study#advanced/icm) 從全桌 30bb 的 UTG 開池開始，從 Chip EV 對照剩 25%、18%、16%、15.2% 的整段範圍。再換開池位置、比較 20～50bb，讀到短碼、面對開池、再加注與其他賽制。

翻後限定 Chip EV 單挑。ICM 與 PKO 的教學和解庫只到翻前。討論翻前行動的可玩性時，可以推論哪些情況較難實現權益，但不能把 Chip EV 數字標成獎金賽翻後解。

[12 月 20 日的審閱紀錄](handoffs/2026-12-20-mtt-review.md) 對應第一版。[12 月 23 日的基礎課改版](handoffs/2026-12-23-mtt-course.md)涵蓋對稱碼量翻前、非對稱碼量、賽程中的 ICM、決賽桌、PKO、翻牌與轉牌。[位置與碼量比較](handoffs/2026-12-23-mtt-matchups.md)整理開池、面對開池、決賽桌與翻牌家族的對照案例。非盲位學習不開放先入池 limp 的翻前樹。盲戰保留補盲、再加注與全下等實際分支。

七章各有固定主課，第一次讀可從[翻前開池](https://ai-poker-wizard.app/study/lesson/core-rfi)一路讀到[轉牌綜合應用](https://ai-poker-wizard.app/study/lesson/core-mixed-flop)。進階以要做的決定分組，例如[大盲回應翻牌下注](https://ai-poker-wizard.app/study#advanced/decisions-blinds-ip)。完整牌例從課末查，讀完可回到文章或對應段落。

## 分享與 AI 閱讀

精選課文在「帶回牌桌」後用另一手牌說明觀念，再回到課文，指出哪些條件改變了、該怎麼比較。網頁與 Markdown 都把原片連結放在解說後。YouTube 直接跳到講師說明這個觀念的時間，GTO Wizard 教學頁請手動跳轉，可能需要登入。課文中的頻率與 EV 仍以對應解庫為準。

課文與例題的配對見 `src/study/videos.py`，共用觀念與例子取自 `src/strategy/video_knowledge.py`。修改配對、觀念或來源索引後，執行 `uv run python -m scripts.study_videos` 更新 `cloudflare/study-videos.json`。

頁首只有一個「複製文章」按鈕。文章頁複製完整推導和圖表的 Markdown，保留作者設定的起點。獨立工具會依網址還原手牌、位置和圖表設定。分享特定一手牌時，可複製獨立工具的網址。網站不呼叫模型或傳送訪客輸入。

課程地圖保留完整的純文字索引。從地圖或章節按下「複製文章」才下載 Markdown 目錄，下載失敗可按「重試複製」。[搜尋課程](https://ai-poker-wizard.app/study#search) 顯示符合條件的總數，基礎課程和進階專題各先列 24 筆。可分別展開其餘結果，從文章返回時會保留篩選條件與已展開的清單。

- [全站閱讀索引](https://ai-poker-wizard.app/llms.txt) 與 [Markdown 目錄](https://ai-poker-wizard.app/study.md) 按章節和資料類型列出連結。每個個別網址加上 `.md` 會回傳純文字圖表、單位、假設和來源。
- 例如[同一個翻前決策](https://ai-poker-wizard.app/study/spot/d30-CO-SB-2/66.md)可以更換最後一段手牌名稱。翻後僅能查詢節點已收錄的牌型。尚未收錄的組合回傳 404。所有查找皆使用隨版本發布的本地摘要。
- `cloudflare/study/documents.js` 組合閱讀版，`directory.js` 列出資料，`app.js` 還原互動設定。新增圖表時一併驗證伺服器輸出和使用者在瀏覽器看到的分母、選牌、行動歷史相符。文章正文和圖表數值來自同一份課程資料。

## 新增課文、系列與章節

先判斷這篇要教哪一個可以換到別桌再用的決定。同一段邏輯只換位置、深度或牌面時，先嘗試把比較放進現有課程。需要另一套推理才能做決定時才獨立成篇。例子和完整求解結果可保留在牌例。選課、搜尋和研究工具都應使用同一份可核對資料。

| 編輯對象 | 在 `cloudflare/study/` 裡從何處修改 |
| --- | --- |
| 主課和進階正文 | `course/` 下的 `preflop`、`icm`、`final`、`pko`、`flop`、`turn`，由各自 `index.js` 匯出 `lessons`。依序排列每個決策內的進階課。 |
| 跨街延伸 | `course/streets.js` 讓讀者在翻牌與轉牌課之間跳轉。核對位置、翻前底池、前一街的行動和牌面，只有相同牌面不足以當成同一路徑。 |
| 章節目標、第一輪順序 | `course/path.js` 沿用原章節與單元的首篇 ID，為每個決策設定一個學習目標。第一、二章共用 `preflop`。 |
| 進階小組與推薦 | `course/groups.js` 和各主題的 `groups.js` 指定每組首篇與小標。`course/library.js` 組合單元、相鄰課、目錄、書籤別名與回看路徑。 |
| 舊牌例與計算 | 原始素材在 `content/`，由 `catalog.js` 建立來源清單。要修正舊例的計算與敘述，請回來源改，再核對新課引用的圖。 |
| 13×13、翻後 equity 分布 | `course/range-data.js` 組合每一個決策與到達權重，`range-view.js`、`range-style.js` 負責顯示和切換。`lesson-comparison.js` 顯示表格及文字版。 |
| 出版與查詢 | `course/compile.js` 檢查原始案例歸屬。`course/library.js` 匯出的 `articleById` 是讀者版。`lesson-study.js` 組合可操作資料，`reader.js` 與 `documents.js` 消費同一份內容。 |

### 文章與牌例如何關聯

1. 保留既有 `id`。主課的 `unit` 和 `id` 相同。專題的 `unit` 是對應主課的 ID。單獨新增且沒有原文的課使用 `additional:true`。核定的四篇開池文章由 `pilot` 沿用。
2. 把併入的原文 ID 放進 `sources`，整個舊系列可用 `@系列鍵`。每份來源恰好歸入一篇。舊網址被新課沿用時，`exampleId(id)` 仍會給出原牌例位置。勿把同一舊文複製到兩個單元。
3. 依學習順序填 `intro`、`sections`、`rule`。先講每一段在比較什麼，再放圖表，接著解釋哪些手牌能改變前面的判斷。避免作答門檻與每篇固定一套提問。長文只留真正需要的操作。
4. 先放動畫起點的 `nodeIds` 和 `holding`，用實際到達的牌。各段需要的 `range` 提供 `label`、同順序的 `ids` 與 `labels`、預選 `hand`。`after:0` 表示第一段文字後插圖。翻前與翻後分開比較。先看開池方，再放回應方。對手有兩個下注尺寸時，要核對同一個上游節點和當前價格。
5. 範圍圖與牌例有共用節點時，按決策人與預選手牌定位。若段落以一張表或文字直接解釋了某個牌例，可在該段指定 `explains:['原始 ID']`。只能指定已分配到該課的原文，且同一例只能指定一次。只有結論相似、實際情境不同，就連回整篇。
6. 參考[30bb CO 對 BB 的 A74 彩虹面](https://ai-poker-wizard.app/study/lesson/co-bb-a74-rainbow)與[20bb BTN 面對大盲 3bet](https://ai-poker-wizard.app/study/lesson/icm-button-threebet-20)。讀者要能看見一個條件改變後，雙方哪些手牌真的換了行動。整體頻率、拿到一種手牌的頻率，以及先到達某個決策後的頻率，用清楚的分母區分。

### 在正文裡放入試算

每節先交代手牌與要比較的行動，再把試算掛到對應的 `sections` 項目。介紹整手牌的 `nodeIds`、`focusByNode` 和 `holding` 要能重播開頭的行動與底牌。除了操作版，也要檢查直接讀取的 HTML 和複製文章裡的數值。

| 想解釋的問題 | 欄位與用法 | 可核對的課文 |
| --- | --- | --- |
| 同樣的開池率，兩張桌各自多開哪些牌？ | `openingOverlap` 在 13×13 表內區分重疊的組數和換進換出的組數。 | [CO 4bb 開池](https://ai-poker-wizard.app/study/lesson/bubble-two-nineteens) |
| 怎麼知道 A8o 和 A9o 的差距是不是來自對手也推 A9o？ | `jamShift` 一次只調對手一種牌的全下頻率，扣掉撞牌的組合。只能說明單挑勝率。 | [大盲全下](https://ai-poker-wizard.app/study/lesson/bubble-button-nine) |
| 同一副牌能不能輸主池、贏邊池？ | `potStudy` 用實際的翻前投入建立各層底池。要比較結算結果，再給一致的 `holdings` 和兩至三副 `boards`。先核對跟注者、退回的籌碼和每個池有資格獲勝的人。 | [四家全下](https://ai-poker-wizard.app/study/lesson/bubble-four-way) |
| 兩次主池權益接近，打輸的代價一樣嗎？ | `threeWay` 限指定桌型與已算完的四手牌。所有假設跟注與沒分到主池的子集合要分開標出。 | [大盲的 AQs](https://ai-poker-wizard.app/study/lesson/bubble-button-queen) |

### 新增基礎章節

原有七章的首篇 ID 與對應情境構成第一輪。要新增主課時，同步檢查來源單元、課程目標、章節註冊與 `src/training/daily_topics.json`。只增加另一種牌面的判斷，通常放到對應專題即可。從主課到下一課的連結與該單元的延伸文章由同一份順序產生。

翻牌課可在 `sections[].growth` 指定一組或多組 `[決策 ID, 預選下注]`，參見 `core-fourbet`、`post-stacks`。`growth-study.js` 重播翻前到兩人都還沒下注的翻牌。讀者切換實際可選尺寸，或讓兩家過牌，查看假設被跟到轉牌的底池、後手，以及一次推滿和轉河用等比例下注打光的尺寸。這裡只用籌碼守恆計算，沒有把尺寸試算當成 solver 的後續策略。複製文章時保留每一桌的所有試算結果。

轉牌課的 `sections[].riverStudy` 可提供四張公牌 `board`、兩個位置 `seats`、各自可選的兩張底牌列表 `hands` 和預設河牌 `initial`。例如 `core-turn-barrel-nines`。`runout.js` 在建置時逐一驗證底牌與公牌不重複，產生 44 張合法河牌與兩方的最佳五張。`river-study.js` 由同一份結果輸出文章中的互動資料和 Markdown。這是固定兩手牌的攤牌試算，不會替代 solver 依出牌範圍加權的 EV。

在 `cloudflare/` 執行 `node --test --test-concurrency=2 course*.test.mjs`，核對來源歸屬、閱讀順序、資料分母、圖表與關鍵反例。修改共用呈現或出版流程後，跑完整 Node 與瀏覽器驗證。正式發布前，對每個課文和牌例的 HTML、Markdown 及手機與桌機截圖做最後比對。

### 對照兩份範圍圖

用 `sections[].range` 指定原解、顯示順序和同一手牌。換位置時若某張圖沒列出那手牌，可用對應順序的 `handsBySpot` 提供另一手範例。範例要有確切的策略，正文寫清楚原牌是被擋住、已在上一街離開，還是權重低於收錄門檻。讀者自行選牌後，切換位置與價格仍保留同一格。

`course/range-data.js` 產生頻率、可用的花色明細和 Markdown。`course/range-view.js` 連向目前決策與手牌的 EV。沒有收錄的手牌、以 5% 為單位的近似格及由下注方反推的回應不能借用別的決策當明細。圖中只放策略，點到研究工具才載入該手牌的逐一行動 EV。

## 發布與載入

- `cloudflare/study-pages.js` 在建置時讀取課程和解庫。每篇用同一份資料輸出可離線閱讀的正文、必要的互動狀態和 Markdown。樣式表依內容命名，教材共用一份。網頁地址保持 `/study/lesson/<id>`，同一路徑加 `.md` 可直接讀取圖表數字與推導。
- `cloudflare/bundle-site.mjs` 將課程地圖、索引、文章和樣式交給 `scripts/deploy_site.py`。後者會核對公開檔名、HTML 與 Markdown 是否成對以及檔案大小，再依 Cloudflare 指定的分組上傳有變動的檔案。全部成功才將資產與對應的 `apw-site` 版本一起發布。使用既有的 `bash scripts/deploy.sh` 入口即可。
- `cloudflare/site.js` 對固定網址只做路由、快取驗證和串流回應。文章可在 JavaScript 載入前閱讀。牌桌操作由讀者程式接手，展開研究工具才按需取得對應的解庫資料。開文章不需初始化研究工具的資料表。
- `cloudflare/study-tools.js` 負責情境參數可變的研究網址。它和 `study/tool-documents.js` 只使用研究資料。每次產生頁面後釋放這次展開的索引與手牌。新增文章時保持這條路徑與整套課文獨立。

## 如何核對內容

- [碼量比較](https://ai-poker-wizard.app/study#depth) 固定位置或底牌，沿八人桌 ChipEV 對稱碼量解逐一比較。非盲位 first-in 採 no limp，8 至 25bb 使用 MTTMRonlyGeneral。前面有人開池時仍可平跟。SB 另從允許補盲的一般解開始。不同樹之間不接續動作。
- [賽制比較](https://ai-poker-wizard.app/study#payout) 並列 ChipEV、ICM 剩 25%、泡沫、決賽桌及同一非對稱碼量配置的 ICM 與 PKO。獎金解的 EV 保留解庫單位，僅在同節點比較。
- [從 25% 到泡沫期](https://ai-poker-wizard.app/study/approach/near/HJ/250/33/raise/chip) 固定八家的籌碼、位置、行動線和手牌，對照 ChipEV、剩 250、180、160、152 人。千人賽另可展開較早的階段與錢圈內的解。30bb 優先使用開到 2bb 的 Single Size。後續價格不一定相同，先看兩邊的行動與尺寸。例子可從 [HJ 的 33](https://ai-poker-wizard.app/study/lesson/approach-cover-hijack) 讀到 [BB 跟注全下的 JJ](https://ai-poker-wizard.app/study/approach/equal/BB-BTN4-jam/160/JJ/call/180)。同一手的頻率高，不代表有很多組走到這裡。看「頻率變化」時，綠色代表增加，橘色代表減少。沒有該尺寸或缺少一側的牌，均不以零補值。
- [換開池位置](https://ai-poker-wizard.app/study/approach/near/SB-CO/250/T9s/call/chip/hand) 對照同一座位拿到同一手牌的第一次回應。UTG 到 BTN 開 2bb，中間全棄，輪到下一席至小盲之一。這 21 個位置配對各有全桌 30bb、籌碼相近和盲位短碼三種分布，分別核對 ChipEV、25%、18%、16%、15.2%，合計 315 個決策。大盲另列。預設用整體頻率，選單手才載入其他開池者的範圍。非全下 3bet 包含所有保留後手的尺寸，[小盲剩 0.1bb](https://ai-poker-wizard.app/study/approach/far/SB-CO/160/KJo/raise/250/hand) 的情況另列各尺寸與接近打光的合計。
- [面對 BB 的 5bet 全下](https://ai-poker-wizard.app/study/approach/near/BTN-BB5-jam/180/ATo/call/chip) 固定 BTN 32bb、BB 34bb。先看 [BTN 面對 8bb](https://ai-poker-wizard.app/study/approach/near/BTN-BB3/250/ATo/raise/chip) 有多常加到 16bb。Chip EV 的 ATo 只有 0.03% 這樣打，約 0.0036 組，下一步顯示 0 組，無法讀出跟注率。剩 180 人有約 4.84 組 ATo 加到 16bb，全部棄給 BB 的全下，這次才能讀成跟注率 0%。要比較相同手牌面對全下的策略，改看[剩 250 人和剩 180 人](https://ai-poker-wizard.app/study/lesson/approach-five-ace-ten#part-3)。
- [翻前三家攻防](https://ai-poker-wizard.app/study/third/11564/BTN-catch/AJo/model/9648) 先看 SB 直接全下後 BB 怎麼打，再看 BB 棄牌後，開池者會拿哪些牌跟注。若 SB 選擇 3bet 並保留後手，則固定大盲棄牌，追到開池者 4bet 全下後小盲的跟注範圍。核對退回的超額籌碼與身後仍可行動的玩家。缺少逐手策略時不推算跟注全下比例。千人賽剩 180 人也收錄對稱碼量、籌碼相近與盲位短碼三種分布。工具只配對相同行動和金額，例如[大盲面對小盲加到 6bb](https://ai-poker-wizard.app/study/third/10237/CO-BB/AJo/model/9648) 可對照 CO 開池後剩 250 與 180 人的解。若改成 UTG 開池，前一時點小盲加到 6.5bb，便不能做相同的配對。
- [泡沫前後](https://ai-poker-wizard.app/study#icm) 固定八個位置，對照千人賽三種籌碼配置、各 11 個階段。[決賽桌](https://ai-poker-wizard.app/study#final) 包含 200 人與 1,000 人賽的雙向 bubble factor 和 risk premium。前者衡量輸掉的獎金期望與贏得的獎金期望之比，後者是相對 ChipEV 額外需要的勝率。標 ◆ 的桌別另有策略。比較基準須匹配八家籌碼，仍須核對可用尺寸及先前的入池範圍。
- 移除英雄底牌前後的範圍用各牌型到達組數與混合策略重建。計算前先核對每手牌的到達權重。40bb CO 開池、SB 加到 8.6bb 後，BB 的 12 種手牌超出實際組合數。這個決策只看各手牌的行動頻率和 EV，不用這批權重推算組數或阻擋效應。若行動加總等於當手到達權重除以實體組數，先還原條件頻率，再乘一次權重。扣牌前，重建的頻率和原解相差超過 5% 時會標記。單挑攤牌勝率用 eval7 依各種手牌組合模擬，對手範圍依剩餘組合數加權。未計其他人的棄牌資訊或後續行動。翻前 ChipEV 最高頻行動與最高 EV 相差至少 0.05bb 時附上可能的收斂誤差備註。
- [翻前攻防](https://ai-poker-wizard.app/study#ranges) 與[行動樹](https://ai-poker-wizard.app/study#line) 顯示課程已取樣的分支。雙人攻防表以主要非全下尺寸及另列的全下為主。盲注戰、squeeze、第三家面對 3bet 分別展開。灰格與缺線不代表棄牌。
- [同一手牌在不同碼量怎麼 squeeze](https://ai-poker-wizard.app/study/extra/sq/sq30-CO-BTN-BB/A7o)固定開池者、平跟者與行動者，只對照已有資料的對稱碼量 ChipEV 分支。點選碼量可查看該局的開池價、加注尺寸和 169 種手牌的頻率與 EV。
- 翻前底色取最高頻行動。已收錄的 8,047 個翻前決策中，有到達權重的 1,062,039 格都有個別策略與 EV。另有兩格權重顯示為零，手牌明細仍保留。工具只有實際使用概略頻率時才標示每 5% 一格。新增決策時，[完整性檢查](../cloudflare/source-weight.test.mjs)會攔下缺少行動明細的牌。ChipEV 熱圖每格取該手最佳行動 EV 減指定行動 EV，分界為 0.005、0.025、0.1、0.5、1bb。省略到達權重低於 0.5% 的牌。比較結果假設後續策略固定，未重新求解簡化策略。
- [依位置、深度比較翻牌](https://ai-poker-wizard.app/study/flop/10/HJ/bb/families/aceDry/bet)可在同一個家族或牌面特徵下切換對手。10bb 時，HJ 很少用最小加注開池。先看哪些手牌會用這個尺寸，哪些會直接全下，再判斷進入翻牌的範圍。
- [翻牌家族](https://ai-poker-wizard.app/study#families) 將所有實體翻牌分成 13 組。[翻牌報表](https://ai-poker-wizard.app/study#flops) 展開非盲位開池對 BB 的 SRP。[位置對抗](https://ai-poker-wizard.app/study#matchups) 包括 SRP、3bet 和 4bet pot，限翻後單挑。每份完整報表檢查 1,755 類翻牌，按等價花色組合還原 22,100 種。沒有額外按手牌移除或先手過牌率加權。兩個頁面有重疊資料，勿相加。缺解、回傳不全或位置與底池不符時，不推算缺格。
- [轉牌對照](https://ai-poker-wizard.app/study/turns/c30-BTN-Ks7s2s-X-X-9c/oop/line/all) 固定四張公牌比較翻牌行動，或保留翻牌下注與跟注尺寸，只換轉牌。以各方到達範圍計算平均權益、四段權益分布、牌力和下注。可選單一牌型或實際兩張牌。沒有這條路線或尚未收到過牌後的決策時，該格留空。
- [權益光譜](https://ai-poker-wizard.app/study#equity) 按攤牌勝率排序，依花色組合到達權重繪製。只保留到達機率至少 0.5% 的組合，個別點的勝率和權重取整到 1%，整體權益另取原解。若只有一方有這手牌的樣本，須主動切換位置。對手跟注或加注後要改用該分支的範圍，不能沿用下注前的勝率。
- 翻後手牌矩陣的行動頻率與 EV 使用每個花色在原解的權重合併。手機和桌機的手牌範圍一律保留 13×13 格。選一個點數，可比較含這個點數的牌與全範圍，其餘手牌仍留在原位。單一點數涵蓋所有含該點數的牌型，不同組之間有重疊。沒有取樣的格子留空。阻擋效果先算物理組合數，再用對手到達權重估計實際留下的組合數。
- 實戰復盤附原文。作者當時使用的近似解與實際牌局可能有不同尺寸、碼量或人數。文章中對動機的推論須能與數據分辨。

### 千人賽對稱碼量的離線查核

原有 30bb 路徑保留同一組解。另以 20、25、35、40、50bb 比較七個開池位置、不同位置開池後的 BB 回應、盲戰及部分加注後決策。每個深度以 Chip EV 與剩 250、180、160、152 人對照。固定相同賽制與前注，保留原始開池、3bet 和全下尺寸。開池或補盲後再次行動的範圍，必須符合第一次行動留下的組數。低於顯示門檻的手牌不能當成棄牌。

在 repo 根目錄執行下列指令。決策快取與壓力矩陣來自本人的獲授權紀錄，只在本機重播。壓力檔以桌號命名，保存查詢條件及 `pressure_evidence` 篩選過的數值，不含授權資訊。工作區沒有私人原始檔時只跑離線測試，不以空值發布。

```bash
uv run python -m scripts.study_approach_depths --cache-dir .gto_cache
uv run python -m scripts.study_approach_depths --pressure .gto_cache/study-icm-pressure --modes .game_modes_cache.json
uv run python -m scripts.study_bunching --symmetric-return --verify
uv run python -m scripts.study_button_prize --symmetric --verify
```

前兩條預設逐筆比對已發布的解，只有需要更新本機輸出時才加 `--write`。後兩條重算 [20bb BTN 跟注全下](https://ai-poker-wizard.app/study/lesson/icm-twenty-call-equity)的 equity 與名次機率。每一手牌先逐一計算合法公共牌，再按六家的棄牌策略抽樣調整 BB 的手牌與公共牌分布。名次另用場外碼量計算，不會把前 150 名機率當成獎金 EV。

### 從公開範圍核對跟注全下

在專案根目錄執行，需有 C++20 編譯器。首次執行由 uv 安裝相依套件，之後可在 `python -m` 前加上 `--offline`。這兩條命令都使用公開的手牌資料，預設只輸出 JSON，不改動網站。比較 `estimatedCallMinusFoldBB` 與 `solverCallMinusFoldBB` 時，先確認行動者、已投入籌碼及棄牌後的收益。試算的抽樣誤差無法衡量解庫本身是否收斂。

- `uv run --no-project --python 3.12 --with-requirements requirements-dev.txt python -m scripts.study_squeeze_overcall --backjam` 只印出 [25bb 大盲拿 88 和 99](https://ai-poker-wizard.app/study/lesson/squeeze-quarter-open-stays#part-7) 的分項試算。以 UTG 棄其他牌、棄掉同點數的另一對、跟注三種情形分開發牌，每種各 400 萬次。99 的三項淨收益為 +0.903、−7.933、−3.888bb，依各自機率加權後約 +0.0045 ± 0.0225bb。88 約 +0.2173 ± 0.0231bb。誤差列的是約 95% 的抽樣半寬。這是另一批抽樣，與正文的每手 5.12 億次試算相容，無法解釋原解裡 99 跟注虧 0.077bb 的原因。`--backjam 64000` 可快速檢查流程，不適合用來判斷接近零的 EV。
- `uv run --no-project --python 3.12 --with-requirements requirements-dev.txt python -m scripts.study_bunching --last-call --verify` 重播 [50bb HJ 的 AQs](https://ai-poker-wizard.app/study/lesson/core-squeeze-last-call#part-7)。UTG 或 UTG+1 開到 2.3bb，HJ 平跟，SB 推，BB 與開池者都棄牌。HJ 要補 47.7bb 爭 104.3bb。把六家棄牌的資訊算進去，每桌抽樣 450 萬次，再用獨立的均勻發牌核對。兩桌跟注相對棄牌的試算依序為 +0.4367 ± 0.0055bb、−0.7759 ± 0.0043bb。`margin95BB` 只表示估計值約 95% 的抽樣誤差半寬。原解 `solverCallMinusFoldBB` 分別是 −0.092bb、+0.253bb，兩桌的方向都與試算相反，目前無法從已知資料確定原因。

## 2026-12-27 教材與交接（整併前紀錄）

這版共 3,021 篇，包含 276 篇基礎課、2,740 篇進階課與 5 篇舊版選讀。比 2,900 篇的預覽版增加 121 篇。課程目錄沿用現行分類，資訊架構另見 [IA 討論稿](MTT_IA_TODO.md)。[這輪交接](handoffs/2026-12-27-mtt-scope.md)列有閱讀順序、解庫限制與查詢去重結果。

- [25bb squeeze](https://ai-poker-wizard.app/study/lesson/squeeze-quarter-price) 共 38 篇。先看平跟和再加注的機會成本，換到身後與原先投入的玩家，再追到兩家或三家全下的跟注。各自計算合法底牌搭配、棄牌條件與分池。
- [泡沫前 CO 對 BB](https://ai-poker-wizard.app/study/lesson/cutoff-even-half) 續寫 15 篇。從兩家各 30bb、CO 24bb 對 BB 34bb、CO 40bb 對 BB 15bb，比較剩 25%、18%、16%、15.2% 與同碼量的 Chip EV。新收錄 19 個大盲的決定與 4 個 CO 面對 5bet 的決定。
- [盲戰 4bet 底池](https://ai-poker-wizard.app/study/lesson/ring-four-low-flush) 新增 8 篇。35bb 與 40bb 各用 AK8、AA8、875、765 說明翻前範圍、可用的花色、過牌與打光的考量。後兩張翻牌可再對照雙方實際面對下注的策略。

- [25bb 面對 CO 的兩種 squeeze](https://ai-poker-wizard.app/study/lesson/squeeze-quarter-swap) 固定 UTG+1 開池、HJ 跟注，從 BTN 的 TT 和 AQs 檢查不同加注範圍裡的 99、JJ 以上與 AK。面對 7.1bb 的原解沒有平跟選項。
- [小盲跟注前後的 AQs](https://ai-poker-wizard.app/study/lesson/blind-four-over) 並列剩 25%、18%、16% 和 15.2% 的大盲跟注策略。下一篇將 TT、AQs 與 AKo 的三人主池和兩人邊池分開，對照原解的獎金 EV。
- [PKO 大盲的 55 和 KTs](https://ai-poker-wizard.app/study/lesson/bubble-hunt-fives-out) 先固定雙方範圍，再納入六家棄牌。把對手手牌組成、公牌分布、平分底池的機率拆開比較。
- [決賽桌小盲補盲後，大盲的 55](https://ai-poker-wizard.app/study/lesson/covered-final-limp-pair) 先分清楚誰有機會淘汰誰，再對照一般賽和 PKO 的跟注與加注。
- [LJ 平跟後的擠壓](https://ai-poker-wizard.app/study/lesson/squeeze-lojack-king) 對照同一張桌上 AQs、KQs 的三種選擇。切換開池位置後，重新比較放棄平跟的代價。
- [最後兩桌的 4bet](https://ai-poker-wizard.app/study/lesson/core-stage-ace) 追到大盲面對 16bb 願意再推、卻不願跟注全下的牌，再看 BTN 能用哪些牌跟注。
- [誰能贏主池和邊池](https://ai-poker-wizard.app/study/lesson/cutoff-three-side) 將三人打光和 CO 棄牌分開看。用 `uv run python -m scripts.study_button_three --cutoff --verify` 離線重播四桌，每個條件 400 萬次。模擬估計分池比例，錦標賽 EV 保留原解。兩桌 PKO 各有 0.004 組 K4s、0.0124 組 87s 未列 CO 回應，兩者均排除。
- 收錄 9,779 個決策，翻前 8,047 個、翻牌 1,025 個、轉牌 707 個。另有 460 組翻牌報表對抗，含 243 組 SRP、155 組 3bet、62 組 4bet。單牌面策略與整批報表分開計算。未收錄、未到達及行動頻率為零各有不同意義。

## 資料更新

單挑翻牌報表先看[本次核對結果](MTT_STUDY_TODO.md#資料缺口)與[原始清單](handoffs/2026-12-27-mtt-scope.md#報表查核結果)。[早期限流紀錄](handoffs/2026-12-20-mtt-flop-reports.md)保留最初的清單，編號只適用當時的批次。一次只執行一批，每份報表完成後至少隔兩分鐘，遇到 HTTP 429 立即停。HTTP 204 不補成零頻率。單牌面的解與整批報表分開核對。

`src/study/` 負責計算，`scripts/study_*.py` 是離線匯出入口，`cloudflare/study/` 放課程、介面和衍生摘要。公開站只讀打包內容。不要提交 GTOW 憑證、本機快取、原始回應或使用者牌局記錄。重新抓取時限用本人的授權。以下指令由 repo 根目錄執行。

```sh
study_python() {
  uv run --no-project --python 3.12 --with-requirements requirements-dev.txt python "$@"
}
study_python -m scripts.study_flops --families-only
study_python -m pytest -q tests/test_study*.py
npm ci --prefix cloudflare
npm test --prefix cloudflare
npm run test:study-browser --prefix cloudflare
uv run python scripts/agent_change_guard.py --base origin/main
```

上方只重建牌面分類。需要更新解庫時，依序選用下列模組。涉及網路的工作逐批執行，避免和其他抓取同時進行。

1. `scripts.study_nodes` 建立各模式基礎行動線。`scripts.study_duels --lines /tmp/study-lines.json` 匯出對稱碼量攻防與可進翻牌的單挑路徑。
2. `scripts.study_depths` 從目前進度繼續，可用 `--roots-only` 或 `--limit`。`scripts.study_blinds`、`scripts.study_squeeze`、`scripts.study_fourbet` 分別補足特定分支。`scripts.study_equity --cache-dir <本人快取目錄> --check` 離線核對基礎、進階和 4bet 節點。若只缺特定牌面，先核對列出的缺口，保留未能重播的舊摘要。
   - `scripts.study_squeeze --depth 30 --all-depths --output-dir <本人暫存目錄> --verify` 純離線重播已暫存的 30 至 100bb 對稱碼量首輪 squeeze。改用 `--merge` 會先核對全部所選碼量的私有重播與匯出，再依原 ID 擴充 `squeeze.json` 和 `continuations.json`，新增行動線寫入 `branches.json`。重複執行保留每一手的原值。`--depth` 可重複指定，`--all-depths` 單獨使用選取 35 至 100bb。
   - `uv run --no-project --python 3.12 --with-requirements requirements-dev.txt python -m scripts.study_expand_tables --published --details` 只讀取本機資料，列出哪些已收錄的翻前決策還有逐手缺口。可重複指定 `--source branches` 或 `--source knockouts`，用 `--cache-dir <本人快取目錄>` 離線核對。確認要寫入後，用 `--write` 要求所選範圍全部驗證成功，或用 `--write-available` 只補已核對的項目。再用 `node --test cloudflare/source-weight.test.mjs` 檢查所有翻前正權重手牌的行動頻率、EV 和差值。單手資料齊全不代表組合權重也可信，40bb CO 開池、SB 加到 8.6bb 後的大盲需分開看。
3. `scripts.study_continuations` 僅查本機 GTOW 快取。可用 `GTO_CACHE_DIR` 指向本人解庫。這一步會重建快取延伸線，先確認有完整來源，避免覆蓋已核對的案例。
4. `scripts.study_flops` 重建 BB 基準報表。`scripts.study_matchups /tmp/study-lines.json --pending` 離線列出尚未查詢的路徑。過去只取得部分翻牌的回應需要另外核對。已存下原解的批次按[離線重播流程](handoffs/2026-12-20-mtt-flop-reports.md#從本機原解重建)一次比對兩邊的摘要和分布。
   - `scripts.study_matchup_replay` 使用同一份原始基準和工作清單離線重播。比較更多碼量、位置時，先封存上一批已核對的結果，再以新基準排列這批的請求。已儲存的請求序號只能搭配產生當時的參數、工作清單和基準。
   - `scripts.study_matchup_replay` 可選 `--depth-examples`、`--position-comparisons` 或 `--coverage`，分別有 66、52、330 份，互相獨立。每批的 `--plan`、離線重播與 `--verify` 須用相同的選項。`--coverage --through 108` 要求前 54 組的兩個角色都取得回應，允許經確認的空回應。之後的檔案如已存在也會核驗。`--require-complete` 則要求整批都有完整報表。不得重新編號或將上一批的空回應排入新批。
   - `scripts.study_check_reach` 對原清單中部分缺牌的 IP 報表，逐一比對同局、同翻牌的先行者原解。只有每張缺牌都確定沒有過牌組合，才將其餘牌面另列。先在公開資料夾外產出，再以同樣參數加 `--verify` 比對，最後檢查公開欄位並放進 `report-checks.json`。`--require-complete` 要求每條候選路徑都有證據。`matchups.json` 保留原始缺漏狀態。位置矩陣和跨深度折線僅使用完整報表。個別摘要依實際涵蓋的牌面及其花色組合數計算，保留權益合計異常的提示。
5. `scripts.study_icm` 匯出獎金賽籌碼與雙向矩陣。依序執行 `scripts.study_tournament` 和 `scripts.study_tournament --benchmarks`，補齊選定的策略及非對稱碼量 ChipEV 配對。兩者會跳過已存在的節點。變動翻前擷取欄位時要先離線重建舊摘要。
   - `scripts.study_final_tables` 以 `--field 200 --matched --mode both --scope open` 核對同座位、相同碼量的決賽桌開池。`--bubble --pressure --modes <本人賽事目錄>` 另查非對稱碼量泡沫桌的泡沫係數與雙向風險溢價，`--bubble` 核對開池。三個任務分開指定 `--output`，以 `--dry-run` 先盤點，再以 `--cache-only` 讀本機，授權時才用 `--fill --limit N`。保存每批對應的證據檔，重播同一批 `--verify` 成功後才 `--publish`。只發布已驗證的完整桌型，沒有跟注全下資料的座位不借用別桌。
   - `scripts.study_final_tables --scope return --mode chip --table 17257 --opener CO --details --dry-run --output /tmp/ft-co-return.json` 列出 CO 開池、其餘玩家棄牌、BB 再加注後輪回 CO 的決策。`--table` 一律填 ICM 桌號，這裡配對到 20bb 的 ChipEV 桌 7927。`--opener` 和 `--actor` 都指開池者。僅列開池與 BB 原生回應均有完整逐手資料的路徑，沿用既有 ID，不補查上游或延伸 limp。`--scope all` 仍停在首輪防守，`--same-price` 限 `key`、`defend`。
   - 依 `--details` 的 ID 重複指定 `--decision ft-7927-CO-BB-R2-R6 --decision ft-7927-CO-BB-R2-RAI`，可只取 BB 加到 6bb 與全下的兩條回應。任一 ID 不符就整批停止。開池至 BB 再加注之間的任一已知行動頻率在 0.5% 以下（含）會標成 `rare`，僅在指定該 ID 時讀快取或排入查詢。重播和合併沿用同一 `--output`，`--publish` 須移除篩選參數。
   - `scripts.study_expand_tables --approach` 檢查上述五個階段三組碼量的翻前逐手資料。`scripts.study_approach_actions` 核對對稱碼量 2bb 的大盲回應、BTN 再行動及每桌 BB 面對 BTN 4bet 的原生分支。兩者預設離線，按需指定 `--cache-dir`。只在完整核對後以 `--write` 匯出。`--live` 會對缺少的翻前決策發出請求，間隔至少 20 秒。不要和其他取解程序並行。
   - `scripts.study_approach_actions --scope five` 只核對 BB 5bet 全下後的 BTN。對稱碼量 30bb 的 ChipEV 小 4bet 太稀，低於權重門檻的分支不當成棄牌。
   - `scripts.study_open_defences` 重播 315 個首輪決策，其中 42 個沿用已收錄的節點。先用 `--order position --details` 檢查，指定 `--opener`、`--actor` 或 `--stage` 可縮小範圍。`--cache-only` 只接受完全相符的解，`--fill` 需設定 `--limit`，中斷後用相同的 `--output` 續跑。
   - 單篇需要的翻前回應由 `scripts.study_lesson_actions --cache-dir <本人快取目錄>` 離線核對。加 `--append` 時，傳入一份按牌局先後排列的 JSON 陣列，每筆依序是父決策代號、行動和新代號。只能追加合法、確實有走到而且和原桌完全吻合的行動。低於範圍圖精度的跟注與棄牌明細用 `--rare` 另外核對。只有父決策、位置、碼量、底池、行動、單位和原解連結都一致，才用 `low-reach.js` 及 `include_rare_responses` 補入缺少的牌。已經收錄的手牌沿用原值，個別摘錄不當作完整範圍。
   - `scripts.study_cold_actions --tier 180` 核對剩 180 人的三張桌。先建主要決策，再加 `--replies` 建回應。最後以完整資料執行 `scripts.study_cold_actions --panels cloudflare/study/third.json` 匯出全站索引，省略限定桌型與回應的參數。
   - `scripts.study_cold_actions --replies` 沿既有 SB、BB 與開池者的實際順序重播跟注全下。預設離線，`--cache-only` 僅寫入已驗證的快取，`--fill` 按需補單點。若原表沒有這個行動、幾乎沒有手牌會走到此處，或解庫回傳空範圍，保留空白。公開工具從已發布決策連接後續回應，`--panels` 只輸出索引。
   - `scripts.study_family_points --point <跟注決策 ID>=<翻牌>` 會從實際接下最後一次加注的位置往前核對。指定單加注、3bet 或 4bet 底池時，逐步檢查尺寸、兩位存活玩家和中間棄牌，再核對單一牌面的 OOP 決策與過牌後的 IP 決策。若過牌不可達，僅在取得先行者證據後使用 `--oop-only`。重建 `selected-flops.json` 時保留所有舊的指定牌面。
   - `scripts.study_turn_followups` 沿實際走到轉牌的路徑列出待補單挑解。`scripts.study_priced_replies` 查核每個下注尺寸對應的跟棄與加注。兩者預設只讀快取。補齊單一牌面後，用同一份快取依序重建 `scripts.study_equity`、`scripts.study_deals` 和 `node cloudflare/build-reply-equity.mjs`，比對下注前後的實體花色、權重、底池和行動者。
   - `scripts.study_turn_followups --cache-dir <本人快取目錄> --tier check-raise --details` 固定 `Ks7d2h9c`，核對六條翻牌過牌加注被跟的路徑。`--turn` 可重複指定其他轉牌。若顯示 `needs-price`，先將該列的 `PARENT=CODE` 交給 `scripts.study_priced_replies --street flop --price PARENT=CODE`，以同一快取離線匯出 `--output cloudflare/study/priced-replies.json` 再重播轉牌。兩個命令都只在另加 `--fill --limit N` 時補查，匯出轉牌用 `--output cloudflare/study/turn-followups.json`。比例以翻牌時兩家不撞牌的組合加權，`flop-wager` 算到待查的下注或加注，`flop-complete` 算到翻牌行動結束，兩者都未計入轉牌發牌率。
   - 泡沫前的桌外籌碼用 `scripts.study_icm --bubble-fields <本人賽事目錄>` 單獨匯出。先核對獎金表、總人數和本桌八人的順序。比較開打前的籌碼時，替各座位加回已繳的 ante。比較大盲棄牌時，須扣掉已下的盲注，並說明別桌的籌碼暫時視為不變。
   - 先對同一份 `--coverage` 清單，以 `scripts.study_check_reach --coverage-ip 112 --coverage-ip 116 --coverage-ip 206 --require-complete` 和上述來源、輸出參數重播三個不完整的 IP 報表。保留 OOP 報表與 IP 未完整的狀態，條件統計另外匯入 `report-checks.json`。35bb 和 40bb 盲戰 4bet 底池分別有 54 類、2 類翻牌無人過牌給 BB。17bb UTG 對 BB 的 3bet 底池另有 17 類沒有過牌給 UTG。
   - 比較兩份 IP 報表時，對同一批來源執行 `scripts.study_check_reach --coverage-ip 112 --coverage-ip 116 --compare`，另給上述來源與輸出參數。順序決定第一桌和第二桌。只保留兩桌都能過牌到 IP 的 1,699 類、21,400 種翻牌，逐一乘上雙方各自的過牌率，再按實體花色組合數加權。兩邊各算一次總平均再相乘，會失去同一張翻牌上兩個行動的關係。
6. 單挑勝率表由 `uv run --no-project --python 3.12 --with-requirements requirements-dev.txt --with eval7==0.1.11 python -m scripts.study_showdown` 離線產生。有固定種子，每對不同牌型取 25 萬次，不必隨報表更新重跑。
   - 六家棄牌後大盲面對 CO 全下的試算，用 `scripts.study_bunching --bubble --verify` 離線重建。原解提供各座位的翻前策略與行動 EV。試算先枚舉單挑的公共牌，再估計依各家棄牌範圍扣牌後的贏、平分及輸牌機率。試算的誤差和原解的收斂誤差要分開說明。勝率能用來估計底池份額，不能代替獎金 EV。
   - `scripts.study_bunching --button-return --verify` 在相同籌碼下核對 BTN 對大盲全下的兩組估計。保留 Chip EV 和獎金 EV 原本的單位。
   - `scripts.study_bunching --short-blind --verify` 重建[大盲的 77 和 A7s](https://ai-poker-wizard.app/study/lesson/blind-four-ace-seven)。`scripts.study_bunching --short-bounty --verify` 重建[PKO 大盲面對 CO 的 20bb](https://ai-poker-wizard.app/study/lesson/bubble-hunt-twenty)。兩桌都剩 152 人，大盲面對的開池位置和六家的棄牌範圍不同。一般賽 BTN 開到 15bb，PKO 的 CO 開到 20bb 後要退回 5bb。大盲兩次都是再補 14bb，跟完能爭 31.5bb。重播分開估計對手組合與牌堆改變的影響，保留獨贏、平手、出局三種結果。不要用這個試算替代原解的行動 EV。
   - `uv run --offline python -m scripts.study_bunching --equal-return --verify` 重播 200 人賽剩 33 人的兩桌。BTN 開 2bb，小盲棄，大盲加到 6bb，BTN 推 20bb。先乘上 BTN 開到 2bb 的權重，再按他推回來的範圍計算。缺少回應的組數另列。逐一計入前五家和小盲的棄牌後，分別估計大盲獨贏、平分和輸掉的機率。這是攤牌試算，兩桌跟棄的獎金 EV 使用各自的原解。
   - `uv run --offline python -m scripts.study_jam_small --depth 6 --verify` 用本機 C++20 編譯器重播八人桌大盲跟注全下。省略 `--depth` 或指定 `4` 時重建 HJ 推 4bb 的原始案例。指定 `6` 比較 UTG、UTG+1、CO、BTN，指定 `9` 比較 CO 和 BTN。這三種深度先枚舉兩家攤牌，再依實際行動順序計入四家、六家棄牌。6bb 和 9bb 另列對手底牌占比與公牌機率分別造成的差異。指定 `2` 或 `3` 比較 UTG+1 和 CO 全下後，小盲棄牌或跟注。每手每種情況先抽樣 200 萬次三家底牌和公牌，再按其他五家棄牌頻率另抽 200 萬次。小盲棄牌仍扣底牌，兩人或三人並列第一按人數平分。加 `--output <本人暫存檔>` 即可比對結果而不覆寫教材。
   - `uv run --offline python -m scripts.study_jam_small --button --verify` 重建大盲面對 BTN 推 2、3、4、5bb，小盲棄牌的七手比較。兩家單挑按合法組合枚舉公牌。每手另按原局抽樣 128 批、每批 80,000 次，分開記錄前四家和六家棄牌後的組成、公牌、獨贏與平分變化，並用另一組種子獨立重跑。這是依公開策略試算，不能把試算誤差當成求解精度。
   - `uv run --offline python -m scripts.study_button_cold --twenty --verify` 重播 [UTG 開池、小盲 3bet、大盲反推 20bb](https://ai-poker-wizard.app/study/lesson/cold-bb-ace-jack) 的 12 手牌。按五家棄牌各抽 256 萬次，枚舉兩位對手能同時拿到的底牌，分別套用 UTG 回應與小盲跟棄。每種攤牌另抽樣 400 萬次，保留已棄底牌並照實際分池。四條路徑一律使用原始加注組合數。敏感度比較只替換記載的起手組合權重，固定各條路徑攤牌權益，兩個版本都保留原始數值，不能視為重新求解。
   - `uv run --offline python -m scripts.study_squeeze_overcall --verify` 重播 [BTN 拿 K9s 面對大盲推 20bb](https://ai-poker-wizard.app/study/lesson/squeeze-return-king-nine)。先固定兩家可以同時拿到的底牌，再抽樣前五家棄牌的十張牌。小盲棄牌時，跟到 20bb 的兩家分 43bb。小盲也跟時，三家分 61bb。前一次平跟已計入起手組數。缺少回應的組數另外算上下限，不能直接算成棄牌。
   - `uv run --no-project --python 3.12 --with-requirements requirements-dev.txt python -m scripts.study_squeeze_overcall --quarter --verify` 重播 [開池拿 99 跟到 25bb](https://ai-poker-wizard.app/study/lesson/squeeze-quarter-nines)。先以 CO、小盲和大盲全下後的三種底池分開計算。原本平跟的人仍然可以跟注全下，他的兩張牌即使棄掉也不能再當成公共牌。試算保留先前五家的棄牌條件。大盲直接推的選擇另外區分沒人跟、只有開池者跟、只有平跟者跟、兩家都跟這四種結果。這些是依原解策略重建的估計，原解列出的 EV 另列。
   - `--quarter --verify` 也會核對 [大盲加到 8.1bb，UTG 跟注，HJ 全下](https://ai-poker-wizard.app/study/lesson/squeeze-quarter-big-nines) 的 `backjam`。大盲還要跟 16.9bb，UTG 仍可跟注。大盲跟注或棄牌後，UTG 權重僅 0.024 組的 77 都已由同一路徑的原解補上。以先前五家棄牌為條件，每手抽樣 400 萬次，99 跟注相對棄牌的估計約 +0.003bb，沒有重現原解約 −0.077bb。不要拿試算更新原解或直接推出跟注頻率。
   - [改變 AK 花色的三家對抗](https://ai-poker-wizard.app/study/lesson/squeeze-quarter-last-suits) 用 `cloudflare/study/runout.js` 的 `threeWayAllIn`，固定六張底牌，逐一比較其餘 46 張發出的 1,370,754 組五張公牌。平手依實際人數分池。這個練習沒有額外套用其他人的棄牌分布。
   - `uv run python -m scripts.study_button_three --blinds --verify` 重播[大盲 TT 和 AQs 的主池與邊池](https://ai-poker-wizard.app/study/lesson/blind-four-two-pots)，並追蹤[剩 250 到 152 人的 88](https://ai-poker-wizard.app/study/lesson/blind-four-eight)。固定 BTN 開到 15bb、小盲跟到 10bb、大盲補 14bb，排除開到 14.9bb 的分支。四個階段、11 種底牌，分計入與忽略前五家棄牌兩種情況，每組各抽四百萬手。主池 31bb 由三家爭，邊池 10bb 只比大盲與 BTN。分池先按平手人數分配。兩池都拿不到代表出局，不能單憑這個結果推算名次與獎金。文章比較各池的預期籌碼與原解跟注、棄牌的獎金 EV。
   - `uv run python -m scripts.study_button_three --covered-final --verify` 重播 [BTN 推到 18bb、小盲跟 13bb、大盲拿 88 怎麼分池](https://ai-poker-wizard.app/study/lesson/covered-final-side-chance)。固定大盲六種底牌，三家爭 40bb 主池，BTN 和大盲另爭 10bb。對每手各抽四百萬次忽略前五家棄牌的牌局，再抽四百萬次計入棄牌的牌局，比對 `cloudflare/study/content/pko/covered-final-equity.json`。兩池都沒分到，大盲才會出局。
   - `uv run python -m scripts.study_button_three --covered-hijack --verify` 核對 `cloudflare/study/content/pko/covered-hijack-equity.json`。同一桌 24bb HJ 分別遇到 [CO 和 BTN 推到 5、6bb](https://ai-poker-wizard.app/study/lesson/covered-final-small-pots) 或 [兩盲推到 10、11bb](https://ai-poker-wizard.app/study/lesson/covered-final-blind-pots)，再改成 [HJ 直接推 11bb、小盲跟 10bb](https://ai-poker-wizard.app/study/lesson/covered-final-blind-over)。另有 [CO 或 BTN 全下後，大盲都推 11bb](https://ai-poker-wizard.app/study/lesson/covered-final-isolate-sixes) 兩題。每題固定最後行動的六種底牌，假設跟注。分別忽略和計入五家在各自面對的價格下棄牌，每手每種條件抽四百萬次。最短碼無權分邊池，前三題邊池是 2bb，後兩題為 12bb 和 10bb，HJ 輸掉兩池仍有籌碼。兩項重播都按平手人數拆分各池，不推算獎金或賞金 EV。
   - `uv run python -m scripts.study_bunching --covering-blind --verify` 重播[大盲的 Q9o](https://ai-poker-wizard.app/study/lesson/covering-blind-folds)。PKO 剩 180 人，小盲開到 5bb，大盲加到 10bb，小盲推到 34bb，大盲再補 24bb 爭 69bb。已知全下組合與缺少後續頻率的組合分開估計前六家棄牌後的到達率，再用後者的最大占比檢查結論。每種手牌用 128 批、每批八萬手。保守範圍反映缺漏，抽樣誤差另列。
   - `scripts.study_button_three --verify` 用四手 BB 底牌重播 BTN 開到 11.9bb 或推 12bb、小盲只跟或推 14bb。每個比較各有忽略與計入前五家棄牌的版本。假設 BTN 補到 12bb，盲位依指定金額跟到 12bb 或 14bb，再發完五張公共牌。小盲只跟時沒有邊池，不能把兩個盲位的單獨比牌結果當成實際籌碼。抽樣用固定種子，檔案只保留各結果的機率與估計誤差。
7. 更新後核對文章的參考數字、親子節點、報表涵蓋率和公開連結。執行離線驗證，透過既有 Cloudflare site Worker 部署。打包入口為 `cloudflare/bundle-site.mjs`，瀏覽器和伺服器共用同一份資料。
