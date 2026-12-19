# 依任務選技能

共用工作流程見 [AGENTS.md](../../AGENTS.md)。只載入當前任務需要的技能。

| 何時使用 | 技能 |
| --- | --- |
| 修改行為前，選擇可離線重現的測試 | [testable-change](testable-change/SKILL.md) |
| 用文字、截圖或 JSON 復盤已結束的手牌 | [analyze-poker-hand](analyze-poker-hand/SKILL.md) |
| 依手牌編號追查錯誤、修正快照 | [fix-hand](fix-hand/SKILL.md) |
| 批次分辨規則驗證器的誤報與解析錯誤 | [triage-hand-validation](triage-hand-validation/SKILL.md) |
| 下載 PokerCraft 手牌、配對圖片並核對標籤 | [pokercraft-scraping](pokercraft-scraping/SKILL.md) |
| 重播預測或量測截圖辨識準確率 | [ocr-benchmark](ocr-benchmark/SKILL.md) |
| 截圖辨識改動提交前，比對新舊版本逐手差異 | [verify-ocr-no-regression](verify-ocr-no-regression/SKILL.md) |
| 本人 GTOW 登入失效或同步失敗 | [restore-gtow-session](restore-gtow-session/SKILL.md) |
| 需要在專用瀏覽器檢視 GTOW 介面 | [inspect-gtow-ui](inspect-gtow-ui/SKILL.md) |
| 產生或驗證 GTOW Trainer 練習連結 | [gtow-trainer-drill](gtow-trainer-drill/SKILL.md) |
| 唯讀查詢 Supabase 資料 | [query-supabase-readonly](query-supabase-readonly/SKILL.md) |
| 部署正式環境或排查部署問題 | [deploy-production](deploy-production/SKILL.md) |
| 打包並發布 Chrome 擴充功能 | [release-extension](release-extension/SKILL.md) |
