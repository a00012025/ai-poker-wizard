# MTT 學堂審閱紀錄 · 2026 年 12 月 20 日

**已按站主要求在 23:11（台灣時間）停止取解。** 這次只完成當時手上的稿件與驗收。文章、批次報表、單牌面、翻前補解都等站主看過再繼續，不排程，也不因日期改變而自動恢復。

## 從這裡抽讀

由[課程地圖](https://ai-poker-wizard.app/study)進入，正文可以直接閱讀。下表依「先看整段範圍、再拆組合、最後對照對手」排序。前四篇可代表這一批的分析方式。

| 文章 | 建議看的地方 |
|---|---|
| [30bb 到 35bb，大盲的 T9s](https://ai-poker-wizard.app/study/lesson/squeeze-thirty-five-ten) | 固定開池、平跟、擠壓的三席，56 組中 51 組的全下率下降。為什麼 HJ 開池、BTN 跟注，BB 的 T9s 反而從平跟移到幾乎全推？兩桌的開池和加注尺寸也有差異。 |
| [20bb，BTN 在 KK9 全打](https://ai-poker-wizard.app/study/lesson/lj-3bet-trace) | 先看 BTN 翻前只用約 0.0018% 的範圍做這個小 3bet，才決定翻牌後的 100% 能不能拿來當一般規律。 |
| [80bb，Q87 和 K87 的 K9s](https://ai-poker-wizard.app/study/lesson/fourbet-texture-nine) | 拆花色，再把對手的棄牌與跟注分開。檢查被跟勝率、全下 EV 和平跟 EV，留意收斂誤差。 |
| [決賽桌，K2s 推而 77 跟](https://ai-poker-wizard.app/study/lesson/final-duel-button) | 切換到面對全下的 BTN，看同一桌不同席位承擔的代價。 |
| [小盲推 10bb，UTG+1 為何留下 A5s](https://ai-poker-wizard.app/study/lesson/third-early-wheel) | 按對手全下後的續玩範圍，逐手比較 A5s 與 A9o。 |
| [20bb，拿 44 等三條](https://ai-poker-wizard.app/study/lesson/late-3bet-fours) | 把翻前補的錢、翻牌命中率與對方實際會再支付的部分分開估。 |
| [既有課程，UTG 的 A9o 與 QJo](https://ai-poker-wizard.app/study/lesson/approach-open-ace) | 從 ChipEV 依序對照剩 25%、18%、16%、15.2% 的 ICM 開池決策。 |

## 這次收了哪些文章

基準為上一個已部署版本的 608 篇。中間整合版有 639 篇，本次審閱版 **670 篇**。兩批各加 31 篇，共新增 62 篇。網站有 32 堂基礎課、633 篇進階與 5 篇沿用舊連結的復盤。下表只統計進階課程，不把工具的切換狀態算成文章。

| 主題 | 進階篇數 | 本次新增 | 這批的內容 |
|---|---:|---:|---|
| 翻前 | 137 | 13 | 30bb 擠壓 7 篇、35bb 擠壓 6 篇 |
| 翻牌 | 180 | 34 | 20bb 的 3bet 底池 22 篇，80bb 的 4bet 底池 12 篇 |
| 轉牌 | 94 | 0 | 維持原版 |
| ICM | 135 | 6 | 前位開池後小盲推 10bb，追蹤大盲和開池者的回應 |
| 決賽桌 | 43 | 9 | 同桌比較開池、跟注、全下、覆蓋與被覆蓋 |
| PKO | 39 | 0 | 維持原版 |
| 反例 | 5 | 0 | 維持原版 |

按目前列出的題目，每篇涵蓋一組比較，暫估仍有約 150 至 190 篇的工作量，約兩成。這是教材估算，拆篇、合篇和審閱意見都會改變分母。GTO Wizard 可選的全部解樹沒有完整分母，不推算全庫完成率。

## 實際可查的資料

- 依公開決策 ID 去重，翻前 6,093、翻牌 617、轉牌 440，共 7,150 個決策。翻前精確手牌明細與 13 × 13 簡表分開計數。有些手牌到達頻率為零，有些只收錄簡表，不把缺值當成零 EV。
- 翻後均為 ChipEV 單挑。ICM、決賽桌、PKO 限翻前。非盲位採 no limp，盲戰保留 limp 後續。
- 翻牌報表按翻前行動線去重，單次加注底池 84 條、3bet 底池 100 條、4bet 底池 45 條，共 229 條。無位置方先行 229 份，過牌後有位置方 221 份，共 450 份。以碼量分成 20bb 30 條、30bb 56 條、50bb 73 條、80bb 70 條。
- 這次補進其中 30 條雙向報表，60 份均有 1,755 類翻牌、加權 22,100 種花色組合及 13 個互斥家族。各家族的平均值和個別翻牌解分開展示。
- 30bb、35bb 分別有 56 組三席擠壓首個決策。決賽桌的後續行動資料有 440 筆，已排除三筆重複對應。這些數字與上面 6,093 個翻前決策重疊。

## 停止位置

1. **批次翻牌報表**。清單共 132 份，最後成功的是第 62 份，23:10:12 存檔。第 55、56 份是 20bb HJ 對 BTN 3bet 底池，兩個角色都回傳 HTTP 204，保留空白。尚未查詢 70 份。第 63 至 124 份是 31 組新對局，第 125 至 132 份獨立補 50bb 的 8 份 IP 缺口。第一份待查的是 20bb UTG 對 CO，單次加注底池 6.5bb，UTG 先行。詳見[清單與限流處理](2026-12-20-mtt-flop-reports.md)。本次停止原因是站主要先審閱。
2. **翻前擠壓**。40bb 已在本機保存 46／56，尚未整批發表。第一個缺口為 HJ 開、CO 跟、BTN 決策。50bb、60bb、80bb、100bb 各保存 6、0、1、1 組。40bb 以上合計仍缺 226 組。
3. **逐手精度**。離線盤點後，已發布的翻前資料中有 846 個決策仍有可補的逐手明細，含 PKO 435 個、其他分支 411 個，涉及 61,654 個手牌格。這是既有資料的精度缺口，和文章篇數、待查報表數分開看。
4. **待審後再選題**。決賽桌可優先比較短碼移位、盲位互換、SB 10bb 對 BB 15bb 或 45bb。轉牌可先比較 30bb HJ 對 BTN 的 A62、765 與 80bb 4bet 底池中同一手牌如何因轉牌改變價值。尚未對這些候選題開新稿。

## 審閱版驗證

- [前半批 #473](https://github.com/a00012025/ai-poker-wizard/pull/473) 與[本次整合 #474](https://github.com/a00012025/ai-poker-wizard/pull/474) 共增加 62 篇。測試按變更分組執行。學堂 Python 956 項、前端 Node 2,360 項及瀏覽器互動 182 項通過。
- 逐手明細補齊後，重新核算 20bb UTG 面對 CO 3bet 的 QTs。69% 跟注，對應 J98 上 2.76 組最大順。複製 K9s 文章時，連結保留所選的接全下決策。
- 翻牌報表極端值的「＞99.99 次」原先比欄位寬 3px。調整後新增手機及桌面寬度檢查，相關 5 項瀏覽器測試均通過，含 4 項既有案例。

## 本機交接

原始解、驗證檔與暫存進度保留在私人 worktree `~/ai-poker-wizard-report-fill/.gto_cache/`，不進 Git 或公開網站。保留該目錄，移除前先搬移並驗證資料。報表原解與固定順序在 `.manual-reports-20261220/`，本輪快照在 `.study-handoff-20261220/`。其中 `ft-legacy` 僅供追查舊資料，不覆蓋已去重的決賽桌資料。

下列兩個指令從審閱版根目錄執行，只核對現有資料，不打 API。若要編輯，先從最新 main 建立新的獨立 worktree。

```sh
private="$HOME/ai-poker-wizard-report-fill/.gto_cache"
checkpoint="$private/.study-handoff-20261220"
uv run --no-project --python 3.12 --with-requirements requirements-dev.txt \
  python -m scripts.study_matchup_replay --verify \
  --replay-dir "$private/.manual-reports-20261220" --base "$checkpoint/base.json" \
  --output cloudflare/study/matchups.json --spread-output cloudflare/study/report-spread.json
uv run --no-project --python 3.12 --with-requirements requirements-dev.txt \
  python -m scripts.study_squeeze --verify --all-depths --depth 30 \
  --cache-dir "$HOME/ai-poker-wizard/.gto_cache" --output-dir "$checkpoint/squeeze"
```

若站主確認恢復，先看缺口與最後回應，再依原先約定從上一份完成起等至少 120 秒。報表只開一個程序，不同角色與位置也共用間隔。HTTP 429、逾時或驗證失敗都停止當批，保留服務端提供的等待時間。
