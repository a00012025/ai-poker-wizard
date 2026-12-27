# 12 月 23 日學堂發布與暫停交接

> 本頁記錄 1,219 篇時的狀態。原 330 份報表已全數查核，請勿從第 123 份重跑。後續請看[教材待辦](../MTT_STUDY_TODO.md)和[報表查核結果](2026-12-27-mtt-scope.md#報表查核結果)。

[課程地圖](https://ai-poker-wizard.app/study)接續[上一版](2026-12-23-mtt-matchups.md)。保留既有 1,097 篇的網址，增加 122 篇。七章基礎新增 37 篇，進階新增 85 篇。全站共 1,219 篇，包含 274 篇基礎、940 篇進階和 5 篇歷史復盤。課文內有 6,836 張數據圖。13 個較長的單元拆成 43 個可直接跳轉的段落，基礎課有 626 個進階選讀連結。

## 建議先看

| 入口 | 這組比較要回答的問題 |
| --- | --- |
| [開池的 14 課](https://ai-poker-wizard.app/study#chapter/1/rfi)與[短碼的 10 課](https://ai-poker-wizard.app/study#chapter/1/short-rfi) | 50bb BTN 兩套解的開池率是 54.04% 和 53.80%。[43s](https://ai-poker-wizard.app/study/lesson/core-opening-button-low) 在其中一套全蓋，另一套幾乎全開。算完同花與不同花的組合數，再看哪些牌互換。兩套解的後續尺寸也可能不同。 |
| [盲戰的 24 課](https://ai-poker-wizard.app/study#chapter/1/bvb-preflop) | 先比較補盲、開池和全下。補盲被加注時，追蹤 [35bb 到 40bb 的 A9o](https://ai-poker-wizard.app/study/lesson/core-bvb-limp-nine)。直接開池遇到 3bet，再看 [50bb 的 44 和 55](https://ai-poker-wizard.app/study/lesson/core-bvb-open-fives)。 |
| [從 ChipEV 到泡沫](https://ai-poker-wizard.app/study/index/approach) | [剩 25% 的 HJ](https://ai-poker-wizard.app/study/approach/near/HJ/250/Q9o/raise/chip) 先對照 ChipEV，再換成剩 18%、16%、15.2%。全桌等碼、碼量相近、盲位短碼分開看。進階可讀[大盲加到 5bb，UTG 的 KQo 與 T9s](https://ai-poker-wizard.app/study/lesson/bubble-utg-small)。 |
| [決賽桌賞金賽](https://ai-poker-wizard.app/study/lesson/ft-prize-ten) | 小盲推 10bb，比較一般賽與 PKO。T9s 對上更強的全下範圍，為什麼反而能接？再往下一格看 98s。 |
| [80bb 的 A 高翻牌](https://ai-poker-wizard.app/study/lesson/ace-nine-second) | A❤️9🔷6☘️ 上，BB 拿 T9o 面對 6.1bb 滿池下注。對 LJ 蓋 79.54%，對 BTN 蓋 0.41%。分開看開池者的下注範圍和大盲各花色的跟注 EV。 |

## 本版範圍

- 七章依序有 101、24、32、21、14、55、27 課。等碼翻前涵蓋一般開池 14、短碼開池 10、面對開池 18、大盲防守 6、面對 3bet 15、擠壓與反擊 14、盲戰 24。非盲位 first-in 採不補盲的策略。
- 翻前 6,644 個決策，含 ChipEV 3,697、ICM 2,104、PKO 843。翻後僅 ChipEV 單挑，翻牌 756、轉牌 526，共計 7,926 個決策。各位置、深度、下注尺寸能查到的分支有別。
- 翻牌報表共 360 組對局，單加注池 187、3bet 池 124、4bet 池 49。其中 352 組雙方完整。單方完整報表合計 712 份，另外 8 份只計實際有過牌後決策的牌面。家族工具另有 67 組開池者與大盲的雙方完整資料，已包含於對局統計。
- 發布預檢通過 2,465 個資產，文章 HTML 和 Markdown 成對。相關 Python 測試通過 1,243 項，另 1 項缺私人解而跳過。320px 的 ICM 回應面板已修正並通過 3 項瀏覽器測試。依站主要求優先上線並暫停，這版只跑完 2,680 個課程與目錄畫面、6,268 個研究工具畫面。全站逐頁截圖與其餘瀏覽器互動驗證尚未完成。

## 暫停點與待辦

台北時間 08:17 暫停 GTOW 抓取與寫作。沒有自動續跑。下次經站主指示後，先用本機快取重播，保留現有順序與編號。

1. 擴充報表清單 330 份，已取回前 122 份，106 份完整，14 份無解，2 份不完整。第 112、116 份分別是 35bb 和 40bb 小盲對大盲 4bet 池的大盲報表，各有 1,701 與 1,753 類，未當成完整報表發布。還有 208 份未請求，下一份是第 123 份，100bb 盲戰 4bet 池。恢復後兩份請求間隔至少 120 秒，遇到 429 即停。
2. 私有基準、工作清單和回應保存在 report-fill 工作區的離線交接目錄。本版以 coverage-reports 的 .sample-122 快照、base-coverage.json 和 spread-base-coverage.json 重播。使用 `scripts.study_matchup_replay --coverage --through 110 --verify` 並指定對應的輸入和輸出。前 110 份須齊全，後續已到檔的資料也逐份驗證。每一對都要兩邊完整才會新增。
3. 已驗證 289 個後續行動，含此次儲存的 11 個大盲回應。剩 152 人、HJ 對 BB 的 `fu-11601-HJ-BB-R5-R15` 仍缺，先保留 AJs 草稿。離線重播的 486 個候選中有 104 個待補，這是決策數，不能當成文章數。
4. 決賽桌 PKO 17138 已核對前三個決策，BTN 面對再加注的 `ft-17138-BTN-BB-R2-R8-R16-R32` 留待續查。其他待辦包括非對稱泡沫桌與決賽桌的碼量輪換、80bb A63 的再加注回應、冷跟與冷 4bet 的其餘對照、盲戰的後續價格。未完成的草稿保留在各自工作區，沒有登錄進課程。
5. 恢復時先補跑四種寬度的課程畫面、兩種寬度的研究頁、其餘互動測試和圖片比對。原始回應與授權資料僅留私有存放處。
