"""Editorial index. Only reviewed excerpts are eligible for recommendations."""

SOURCES = {
    "2022-10-12": ('BvB preflop play ICM vs cEV', 'https://app.gtowizard.com/coaching/previous?video_id=d8304b4f-d8a0-41d6-9372-0189af480354', 3973, 'Stoyan'),
    "2022-10-19": ('Building Heuristics with Aggregate Reports', 'https://www.youtube.com/watch?v=MbUGqC9wfGs', 2790, 'Tombos21'),
    "2023-01-18": ('How to Check-Raise Flops', 'https://app.gtowizard.com/coaching/previous?video_id=e7722bd3-c606-4c19-98c8-e0314be8c097', 3048, 'Donk Orleone'),
    "2023-01-26": ('How ICM Impacts BB Defense in Poker', 'https://www.youtube.com/watch?v=n9bsVf8X00U', 1276, ''),
    "2023-03-22": ('Comparing PKO and Classic MTTs', 'https://app.gtowizard.com/coaching/previous?video_id=35e3f015-3f95-41fe-9d8d-8d1178588f24', 3642, 'Mathias Maasberg'),
    "2023-04-20": ('5 Tips to Crush PKO Tournaments', 'https://www.youtube.com/watch?v=fvngjiZgZxY', 1005, ''),
    "2023-07-20": ('Introducing GTO Wizard AI', 'https://www.youtube.com/watch?v=mi5F1-69QOw', 736, ''),
    "2024-02-01": ('The Mechanics of Bluff Catching in Poker', 'https://www.youtube.com/watch?v=UyWWEQv8QfY', 1223, ''),
    "2024-02-28": ('BB Defense Near the Bubble', 'https://app.gtowizard.com/coaching/previous?video_id=1e9a562b-7981-4fb0-93c9-735328cc0607', 1898, 'Tombos21'),
    "2024-03-21": ('5 ICM Tips to Crush Poker Tournaments', 'https://www.youtube.com/watch?v=5hPtmftNxTg', 1039, ''),
    "2024-04-24": ('Turn Probes in SRP vs BB', 'https://www.youtube.com/watch?v=3FlkZvxHMvE', 3226, 'Phemo'),
    "2024-05-23": ('Maria Konnikova on Managing Tilt & Lessons from Sherlock Holmes', 'https://www.youtube.com/watch?v=PLZ1zZ9y3p8', 3608, ''),
    "2024-09-04": ('Postflop ICM – Adjusting As the Covered Stack', 'https://app.gtowizard.com/coaching/previous?video_id=f8cf6030-0018-46e9-9868-749c9eca9e26', 3317, 'Matt Hunt'),
    "2024-09-24": ('Stop Ignoring Postflop ICM!', 'https://www.youtube.com/watch?v=4Bwl8dv3cCI', 1796, ''),
    "2024-10-09": ('SRP vs BB - Facing Turn C-Bets', 'https://app.gtowizard.com/coaching/previous?video_id=49d355c9-e47a-48c5-bab8-feeb4b4cf500', 3046, 'Phemo'),
    "2024-12-20": ('GTO Trainer Secrets: Use THESE Drills to Improve Faster!', 'https://www.youtube.com/watch?v=dJoqBaRrZxg', 3006, ''),
    "2025-09-17": ('Monotone Board Heuristics in Cash Games', 'https://app.gtowizard.com/coaching/previous?video_id=edb7c318-abe9-4370-a749-fa651cd1617e', 3084, 'Scrimitzu'),
    "2025-09-25": ('Breaking Down a $933k Pot Using GTO Wizard AI', 'https://www.youtube.com/watch?v=1wXaX9JtAtw', 1131, ''),
    "2026-02-11": ('They Used the Wrong Bet Size, Now What?', 'https://app.gtowizard.com/coaching/previous?video_id=ad957a92-607c-42d5-8e2d-f7a3fd844409', 2752, 'Kevin Rabichow'),
    "2026-05-12": ('This Changes PLO Forever | Introducing PLO in GTO Wizard', 'https://www.youtube.com/watch?v=4xPYNQgGGQI', 1238, ''),
}

EXCLUDED = {
    "2023-07-20": "AI 發表與舊版功能導覽，未選入策略教學。",
    "2026-05-12": "PLO 產品發表及介面示範，超出本批 NLHE 範圍。",
}


def _clip(date, key, start, end, game_format, tags, context, summary, question):
    title, url, _, coach = SOURCES[date]
    seek = url.startswith("https://www.youtube.com/watch?v=")
    return dict(
        key=key, date=date, title=title, coach=coach, start_sec=start, end_sec=end,
        url=f"{url}&t={start}s" if seek else url, seek_supported=seek,
        game_format=game_format, tags=tags.split(), context=context,
        summary=summary, question=question, verification="transcript-reviewed",
    )


VIDEOS = [
    _clip(
        "2022-10-12", "bvb", 1957, 2069, "mtt",
        "preflop blind-vs-blind icm risk-premium sb bb 20bb",
        "盲位互打，20bb 在第一例是 BB，在第二例是 SB，對手碼量也不同。",
        "比較對上 30bb 與 75bb 時兩家的泡沫係數，練習讀出雙向風險。",
        "兩例都有一位玩家拿 20bb，為什麼還要看位置和對方碼量？",
    ),
    _clip(
        "2022-10-19", "reports", 1608, 1795, "",
        "study-methods aggregate-reports board-texture heuristics",
        "研究方法，示範用舊版 GTO Wizard 和試算表，現行介面可能不同。",
        "講師把聚合報表的篩選條件、適用牌面比例和練習連結記進同一張表，示範怎麼保存一條能回頭驗證的規則。",
        "下週重做研究時，你需要哪些欄位才能找回同一組翻牌？",
    ),
    _clip(
        "2022-10-19", "reports-flop", 1932, 2137, "mtt",
        "study-methods aggregate-reports 30bb bb flop srp c-bet board-texture paired-board",
        "MTT 30bb，前位開池對 BB，聚合報表只比較翻牌第一個下注決策。",
        "跟著講師先按最高牌篩選翻牌，再從過牌最多的牌面找反例，檢查前位開池者的持續下注規則。",
        "固定最高牌的範圍後，哪些成對牌面會讓你重新檢查原來的規則？",
    ),
    _clip(
        "2023-01-18", "flop-xr", 350, 581, "cash",
        "flop check-raise bb btn srp 100bb range-analysis",
        "現金桌 100bb，BTN 開池，BB 跟注後面對翻牌持續下注。範例限這張乾燥牌面。",
        "從 K95 彩虹面的兩對、頂對到卡順，逐類看 BB 怎麼組成過牌加注範圍。",
        "K9、K5 和 95 都是兩對，哪張轉牌會讓你重新評估它們的相對強度？",
    ),
    _clip(
        "2023-01-26", "hj-covered", 512, 762, "mtt",
        "preflop icm bb hj blind-defense covered risk-premium",
        "翻前 HJ 開池，BB 被 cover。講師另外說明例題沒涵蓋的碼量差。",
        "把 HJ 碼量較多的例題與對稱碼量對照，檢查大盲整體棄牌比例。",
        "只知道 HJ 能淘汰你，還缺哪些資料才能比較兩組防守範圍？",
    ),
    _clip(
        "2023-03-22", "pko-ft", 2341, 2565, "mtt",
        "preflop pko final-table bubble co btn covered 35bb",
        "決賽桌泡沫期，CO 開池，BTN 35bb。兩組 CO 碼量也不同。",
        "比較一般賽與 PKO 的 BTN 跟注和 3bet 範圍，追蹤整體差異從哪個行動而來。",
        "想單獨量出賞金的影響，還要固定哪些條件？",
    ),
    _clip(
        "2023-04-20", "pko", 534, 652, "mtt",
        "preflop pko bounty-power pot-odds",
        "漸進賞金賽，這段介紹賞金換算概念與例題，沒有完整公式推導。",
        "講師用 Bounty Power 把賞金換成錦標賽籌碼，再看為了爭取賞金要冒多少風險。",
        "面對短碼全下時，其他玩家的行動如何改變你要投入的籌碼？",
    ),
    _clip(
        "2023-04-20", "isolate", 652, 814, "mtt",
        "preflop pko isolation multiway",
        "PKO 翻前面對全下，身後還有其他玩家。",
        "比較只跟注和再加注隔離，觀察身後玩家能否一起爭奪賞金。",
        "決定是否隔離時，你會先確認誰能拿到誰的賞金？",
    ),
    _clip(
        "2024-02-01", "bluff-blockers", 900, 1159, "cash",
        "river bluff-catching blockers 3bet-pot co sb paired-board",
        "現金桌 CO 跟注 SB 的 3bet，牌面 8628J，河牌面對全下。比較前先確認 SB 走到河牌的範圍。",
        "比較 65s、AQo 和 AKo 抓詐時，分別擋住了 SB 哪些價值牌和詐唬牌。",
        "如果只看牌力，會漏掉 AQo 與 AKo 在阻擋效應上的哪些差別？",
    ),
    _clip(
        "2024-02-28", "bubble-cover", 1207, 1494, "mtt",
        "preflop icm bubble bb co blind-defense covered covering risk-premium",
        "泡沫期 CO 開池，BB 防守。對照其他開池位置時，別沿用這組範圍。",
        "先看全桌相同碼量，再比較 CO cover 大盲和大盲 cover CO 的防守範圍。",
        "如果兩人碼量只差一點，你會先比較哪兩張表？",
    ),
    _clip(
        "2024-03-21", "risk", 186, 401, "mtt",
        "icm bubble short-stack risk-premium final-table",
        "MTT 不同賽事階段，短碼、中碼和大碼的風險溢價。",
        "沿著時間軸追蹤三種碼量，特別看短碼在錢圈前後的轉折。",
        "進錢圈和上決賽桌時，三條曲線的相對位置有什麼變化？",
    ),
    _clip(
        "2024-03-21", "multi", 734, 918, "mtt",
        "preflop icm bb btn multiway blind-defense final-table squeeze",
        "剩三桌和決賽桌，前位開池、BTN 跟注，輪到 BB。限多人池。",
        "並排比較跟注和再加注範圍，找出兩個賽段中改變行動的牌。",
        "多人池裡，哪些跟注牌在另一個賽段會消失？",
    ),
    _clip(
        "2024-04-24", "probe", 982, 1224, "mtt",
        "bb btn oop turn srp probe-bet range-advantage blank",
        "MTT 單次加注池，BB 對 BTN，翻牌雙方過牌，轉牌是空白牌。",
        "973 翻牌雙方過牌，轉牌發 2。講師把兩家的勝率分布拆成最強、次強和最弱的部分，說明怎麼分析 BB 的轉牌試探下注。",
        "只看最強的 2% 和看最強的 20%，你對哪一家佔優的判斷相同嗎？",
    ),
    _clip(
        "2024-04-24", "probe-high", 1929, 2104, "mtt",
        "bb btn oop turn srp probe-bet bet-sizing overcard board-texture",
        "MTT 單次加注池，BB 對 BTN，翻牌雙方過牌，轉牌高過翻牌的最大牌。",
        "973 翻牌雙方過牌，並排看 K 與 T 兩張高牌，對照 BB 試探下注的尺寸和兩家強牌的勝率分布。",
        "T 和 K 都比 9 大，哪張牌和原本的順子聽牌關係更密切？",
    ),
    _clip(
        "2024-05-23", "tilt", 2670, 2904, "",
        "mental-game tilt",
        "賽後心理復盤，來自受訪者的個人經驗，適合整理情緒觸發點。",
        "Maria Konnikova 示範怎麼記下引發 tilt 的情境、當時的反應，以及下次遇到時的具體做法。",
        "回想最近一次失去冷靜的時刻，你會怎麼寫下「如果再遇到這件事，我就……」？",
    ),
    _clip(
        "2024-09-04", "covered-flop", 685, 836, "mtt",
        "btn bb ip flop srp icm risk-premium covered c-bet",
        "MTT 翻後 ICM，BTN 對 BB 單次加注池。講師固定翻前範圍以隔離碼量差距的影響。",
        "BTN 有 45bb，BB 從 100bb 改成 46bb。對照 Q95 翻牌上的持續下注和兩家的風險溢價。",
        "兩次 BTN 都被 cover，這個實驗固定了哪些條件，又改了哪個變數？",
    ),
    _clip(
        "2024-09-24", "leakage", 1329, 1507, "mtt",
        "icm bubble ev leakage 40bb satellite",
        "MTT 泡沫期，剩 33 人、30 人有獎，全桌 40bb。後段換成衛星賽簡化模型。",
        "用泡沫期的獎金期望值曲線和衛星賽例題，追蹤兩人打光時，沒參與底池的玩家分到多少價值。",
        "一方出局損失的獎金期望值，和贏家增加的金額為什麼對不上？",
    ),
    _clip(
        "2024-10-09", "turn-xr", 2037, 2352, "mtt",
        "bb btn oop turn srp double-barrel check-raise thin-value node-locking",
        "MTT 單次加注池，BB 對 BTN。鎖定後的詐唬比例也有變動，適合看機制。",
        "BB 在 T32 翻牌跟注，轉牌 8 面對 BTN 第二槍。講師用節點鎖定移除薄價值下注，觀察 BB 過牌加注的變化。",
        "若 BTN 不再用第二對或更弱的成手牌下注，BB 用頂對加注後，還有哪些較弱的牌能跟？",
    ),
    _clip(
        "2024-12-20", "trainer", 244, 454, "",
        "study-methods trainer",
        "練習設定示範，例題是現金桌 100bb 盲位互打的 3bet 池。介面以 2024 年版為準。",
        "示範如何在 GTO Trainer 固定翻牌、指定聽牌類型，或只練兩個行動 EV 接近的決策。",
        "想專練同一張翻牌上的同花聽牌，應該固定哪些條件，哪些留給系統抽選？",
    ),
    _clip(
        "2025-09-17", "monotone", 457, 678, "cash",
        "flop monotone board-texture study-methods bet-sizing aggregate-reports",
        "現金桌翻牌研究，先看 3bet 池，再用 UTG 對 BB 示範篩選。不同底池的數值要分開讀。",
        "用彙總報表篩選單色面，再按最高牌分成 A、K 到 T、9 以下三組，比較下注尺寸。",
        "篩選後要讀哪一列，才不會把所有翻牌的平均值當成單色面的結果？",
    ),
    _clip(
        "2025-09-25", "river-lock", 700, 978, "cash",
        "river node-locking hand-analysis co bb paired-board exploitative",
        "現金桌 CO 對 BB，轉牌下注滿池並被跟注。鎖定範圍是講師的假設，實戰對手是否這樣打仍未知。",
        "重建 Q3244 河牌，鎖定 BB 面對全下時的跟注範圍，再看 CO 拿 22 的選擇怎麼變。",
        "若假設 BB 拿順子也會棄牌，為什麼還要固定他面對全下前的下注策略？",
    ),
    _clip(
        "2026-02-11", "wrong-size", 231, 521, "mtt",
        "hj bb ip 60bb flop 3bet-pot bet-sizing c-bet node-locking off-tree",
        "MTT 60bb，HJ 跟注 BB 的 3bet，翻牌由 BB 先下注。節點鎖定用於比較假設。",
        "BB 在 QT4 翻牌把下注從四成底池改為兩成。講師再鎖定 BB 全範圍下注，檢查 HJ 沿用原本棄牌頻率會怎樣。",
        "要驗證對手用了非標準尺寸是否真的吃虧，除了下注大小還要比較哪兩家的行動？",
    ),
]
