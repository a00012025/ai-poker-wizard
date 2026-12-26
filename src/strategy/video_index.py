"""Editorial index. Only reviewed excerpts are eligible for recommendations."""

SOURCES = {
    "2022-10-12": ('BvB preflop play ICM vs cEV', 'https://app.gtowizard.com/coaching/previous?video_id=d8304b4f-d8a0-41d6-9372-0189af480354', 3973, 'Stoyan'),
    "2022-10-19": ('Building Heuristics with Aggregate Reports', 'https://www.youtube.com/watch?v=MbUGqC9wfGs', 2790, 'Tombos21'),
    "2022-12-20": ('What Is Pot Geometry In Poker?', 'https://www.youtube.com/watch?v=FY-pBaYjZWs', 1685, ''),
    "2023-01-18": ('How to Check-Raise Flops', 'https://app.gtowizard.com/coaching/previous?video_id=e7722bd3-c606-4c19-98c8-e0314be8c097', 3048, 'Donk Orleone'),
    "2023-01-19": ('Pot Odds: A Key Concept for Successful Poker Players', 'https://www.youtube.com/watch?v=AcLnvm5nTaw', 1214, ''),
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


def _clip(date, key, start, end, game_format, tags, context):
    title, url, _, coach = SOURCES[date]
    seek = url.startswith("https://www.youtube.com/watch?v=")
    return dict(
        key=key, date=date, title=title, coach=coach, start_sec=start, end_sec=end,
        url=f"{url}&t={start}s" if seek else url, seek_supported=seek,
        game_format=game_format, tags=tags.split(), context=context,
        verification="transcript-reviewed",
    )


VIDEOS = [
    _clip(
        "2022-10-12", "bvb", 1957, 2069, "mtt",
        "preflop blind-vs-blind icm risk-premium sb bb 20bb",
        "盲位互打，20bb 在第一例是 BB，在第二例是 SB，對手碼量也不同。",
    ),
    _clip(
        "2022-10-19", "reports", 1608, 1795, "",
        "study-methods aggregate-reports board-texture heuristics",
        "研究方法，示範用舊版 GTO Wizard 和試算表，現行介面可能不同。",
    ),
    _clip(
        "2022-10-19", "reports-flop", 1932, 2137, "mtt",
        "study-methods aggregate-reports 30bb bb flop srp c-bet board-texture paired-board",
        "MTT 30bb，前位開池對 BB，聚合報表只比較翻牌第一個下注決策。",
    ),
    _clip(
        "2022-12-20", "geometry", 195, 357, "",
        "pot-geometry geometric-sizing bet-sizing spr mdf polarization stack-off calculation",
        "單挑底池，假設對手只跟注或棄牌，若每街都跟就剛好在河牌打光。防守估算另假設下注方完全兩極化。",
    ),
    _clip(
        "2022-12-20", "geometry-probe", 575, 753, "cash",
        "pot-geometry geometric-sizing turn probe-bet overbet river bb btn srp paired-board 100bb calculation",
        "100bb 現金桌單次加注池，BTN 對 BB，Q44 彩虹翻牌雙方過牌，轉牌 A、河牌 8。",
    ),
    _clip(
        "2022-12-20", "geometry-small", 1319, 1456, "cash",
        "pot-geometry geometric-sizing flop bet-sizing polarization nut-advantage range-advantage check-raise hj bb srp paired-board 100bb",
        "100bb 現金桌單次加注池，HJ 開池、BB 跟注，J66 彩虹翻牌由 BB 過牌。",
    ),
    _clip(
        "2023-01-18", "flop-xr", 350, 581, "cash",
        "flop check-raise bb btn srp 100bb range-analysis",
        "現金桌 100bb，BTN 開池，BB 跟注後面對翻牌持續下注。範例限這張乾燥牌面。",
    ),
    _clip(
        "2023-01-19", "pot-odds", 49, 313, "",
        "pot-odds equity ev bet-sizing chip-ev calculation",
        "單挑底池，按籌碼計算打平門檻，忽略抽水。直接拿攤牌權益比較時，跟注後須沒有後續下注。",
    ),
    _clip(
        "2023-01-19", "pot-odds-river", 357, 450, "",
        "river pot-odds bluffing bluff-catching polarization bet-sizing value-bet calculation",
        "單挑河牌，下注範圍只有必勝的價值牌和必輸的詐唬，防守方拿純抓詐牌。按籌碼 EV 比較。",
    ),
    _clip(
        "2023-01-19", "pot-odds-flop", 891, 1007, "cash",
        "flop 3bet-pot co btn oop pot-odds equity-realization implied-odds reverse-implied-odds c-bet draws",
        "現金桌 100bb，CO 開池後跟注 BTN 的 3bet。K🔷9❤️6❤️ 翻牌，CO 過牌，BTN 下 33% 底池。",
    ),
    _clip(
        "2023-01-26", "hj-covered", 512, 762, "mtt",
        "preflop icm bb hj blind-defense covered risk-premium",
        "翻前 HJ 開池，BB 被 cover。講師另外說明例題沒涵蓋的碼量差。",
    ),
    _clip(
        "2023-03-22", "pko-ft", 2341, 2565, "mtt",
        "preflop pko final-table bubble co btn covered 35bb",
        "決賽桌泡沫期，CO 開池，BTN 35bb。兩組 CO 碼量也不同。",
    ),
    _clip(
        "2023-04-20", "pko", 534, 652, "mtt",
        "preflop pko bounty-power pot-odds",
        "漸進賞金賽，這段介紹賞金換算概念與例題，沒有完整公式推導。",
    ),
    _clip(
        "2023-04-20", "isolate", 652, 814, "mtt",
        "preflop pko isolation multiway",
        "PKO 翻前面對全下，身後還有其他玩家。",
    ),
    _clip(
        "2024-02-01", "bluff-blockers", 900, 1159, "cash",
        "river bluff-catching blockers 3bet-pot co sb paired-board",
        "現金桌 CO 跟注 SB 的 3bet。862 翻牌雙方過牌，轉牌 8 由 SB 下注、CO 跟注，河牌 J 由 SB 全下。AQo 和 AKo 比較雙向阻擋，65s 示範保留詐唬。",
    ),
    _clip(
        "2024-02-28", "bubble-cover", 1207, 1494, "mtt",
        "preflop icm bubble bb co blind-defense covered covering risk-premium",
        "泡沫期 CO 開池，BB 防守。對照其他開池位置時，別沿用這組範圍。",
    ),
    _clip(
        "2024-03-21", "risk", 186, 401, "mtt",
        "icm bubble short-stack risk-premium final-table",
        "MTT 不同賽事階段，短碼、中碼和大碼的風險溢價。",
    ),
    _clip(
        "2024-03-21", "multi", 734, 918, "mtt",
        "preflop icm bb btn multiway blind-defense final-table squeeze",
        "剩三桌和決賽桌，前位開池、BTN 跟注，輪到 BB。限多人池。",
    ),
    _clip(
        "2024-04-24", "probe", 982, 1224, "mtt",
        "bb btn oop turn srp probe-bet range-advantage blank",
        "MTT 單次加注池，BB 對 BTN，翻牌雙方過牌，轉牌是空白牌。",
    ),
    _clip(
        "2024-04-24", "probe-high", 1929, 2104, "mtt",
        "bb btn oop turn srp probe-bet bet-sizing overcard board-texture",
        "MTT 單次加注池，BB 對 BTN，翻牌雙方過牌，轉牌高過翻牌的最大牌。",
    ),
    _clip(
        "2024-05-23", "tilt", 2670, 2904, "",
        "mental-game tilt",
        "賽後心理復盤，整理情緒觸發點和贏回損失的衝動，事前規劃下次如何反應。來自訪談中的個人經驗。",
    ),
    _clip(
        "2024-09-04", "covered-flop", 685, 836, "mtt",
        "btn bb ip flop srp icm risk-premium covered c-bet",
        "MTT 翻後 ICM，BTN 對 BB 單次加注池，Q95 翻牌。固定翻前範圍，討論碼量差距和單一下注尺寸的比較限制。",
    ),
    _clip(
        "2024-09-24", "leakage", 1329, 1507, "mtt",
        "icm bubble ev leakage 40bb satellite calculation",
        "MTT 泡沫期，剩 33 人、30 人有獎，全桌 40bb。後段衛星賽只示範旁觀者拿票，沒有計算全下門檻。",
    ),
    _clip(
        "2024-10-09", "turn-xr", 2037, 2352, "mtt",
        "bb btn oop turn srp double-barrel check-raise thin-value node-locking",
        "MTT 單次加注池，BB 對 BTN。鎖定後的詐唬比例也有變動，適合看機制。",
    ),
    _clip(
        "2024-12-20", "trainer", 244, 454, "",
        "study-methods trainer",
        "練習設定示範，例題是現金桌 100bb 盲位互打的 3bet 池。介面以 2024 年版為準。",
    ),
    _clip(
        "2025-09-17", "monotone", 457, 678, "cash",
        "flop monotone board-texture study-methods bet-sizing aggregate-reports",
        "現金桌單色翻牌報表，單次加注池，BB 過牌後 UTG 首次決定是否下注。限開池者的決策。",
    ),
    _clip(
        "2025-09-25", "river-lock", 700, 978, "cash",
        "river node-locking hand-analysis co bb paired-board exploitative",
        "現金桌 CO 對 BB，轉牌下注滿池並被跟注。鎖定範圍是講師的假設，實戰對手是否這樣打仍未知。",
    ),
    _clip(
        "2026-02-11", "wrong-size", 231, 521, "mtt",
        "hj bb ip 60bb flop 3bet-pot bet-sizing c-bet node-locking off-tree",
        "MTT 60bb，HJ 跟注 BB 的 3bet，翻牌由 BB 先下注。節點鎖定用於比較假設。",
    ),
]
