"""Editorial index. Only reviewed excerpts are eligible for recommendations."""

from src.strategy.video_principles import PRINCIPLES

SOURCES = {
    "2021-07-28": ('Guided Practice', 'https://app.gtowizard.com/coaching/previous?video_id=51e7c4c2-015d-40f9-ac94-17557547579e', 4152, 'Saulo Costa'),
    "2022-01-05": ('The Mechanics of Cbet Sizing', 'https://www.youtube.com/watch?v=dVZ1CdESSTw', 3360, 'Tombos21'),
    "2022-07-06": ('River Bluffing Mechanics', 'https://app.gtowizard.com/coaching/previous?video_id=66c33f06-33e7-4655-b2e2-2d92059effa8', 2814, 'Donk Orleone'),
    "2022-10-12": ('BvB preflop play ICM vs cEV', 'https://app.gtowizard.com/coaching/previous?video_id=d8304b4f-d8a0-41d6-9372-0189af480354', 3973, 'Stoyan'),
    "2022-10-19": ('Building Heuristics with Aggregate Reports', 'https://www.youtube.com/watch?v=MbUGqC9wfGs', 2790, 'Tombos21'),
    "2022-11-09": ('How to study GTO solutions', 'https://www.youtube.com/watch?v=6XdV_0tePy4', 2462, 'Tombos21'),
    "2022-11-30": ('Blockers', 'https://www.youtube.com/watch?v=JbyOha1Q7m8', 2080, 'Qing Yang'),
    "2022-12-20": ('What Is Pot Geometry In Poker?', 'https://www.youtube.com/watch?v=FY-pBaYjZWs', 1685, ''),
    "2023-01-04": ('When does ICM become significant in MTTs?', 'https://www.youtube.com/watch?v=sPYbp8PufvI', 1563, 'Tombos21'),
    "2023-01-18": ('How to Check-Raise Flops', 'https://app.gtowizard.com/coaching/previous?video_id=e7722bd3-c606-4c19-98c8-e0314be8c097', 3048, 'Donk Orleone'),
    "2023-01-19": ('Pot Odds: A Key Concept for Successful Poker Players', 'https://www.youtube.com/watch?v=AcLnvm5nTaw', 1214, ''),
    "2023-01-25": ('3BPts IP as the initial raiser', 'https://app.gtowizard.com/coaching/previous?video_id=fa8b6796-28ed-45ba-ae7e-a2b3103fbfdf', 3465, 'TheWakko'),
    "2023-01-26": ('How ICM Impacts BB Defense in Poker', 'https://www.youtube.com/watch?v=n9bsVf8X00U', 1276, ''),
    "2023-02-08": ('When to Slowplay Strong Hands', 'https://www.youtube.com/watch?v=4490wFzezhE', 1775, 'Qing Yang'),
    "2023-02-22": ('Playing 3BP OOP as the Preflop Caller', 'https://app.gtowizard.com/coaching/previous?video_id=1bf42f74-497f-4540-bf61-bece5c2a44d1', 3339, 'TheWakko'),
    "2023-03-03": ('How to Understand GTO using EV Comparisons', 'https://www.youtube.com/watch?v=lHnh3vlmEZ4', 513, ''),
    "2023-03-08": ('Value to Bluff Ratios', 'https://www.youtube.com/watch?v=G5XVN8Up45E', 2080, 'Tombos21'),
    "2023-03-22": ('Comparing PKO and Classic MTTs', 'https://app.gtowizard.com/coaching/previous?video_id=35e3f015-3f95-41fe-9d8d-8d1178588f24', 3642, 'Mathias Maasberg'),
    "2023-04-05": ('Overbetting Turns and Rivers in MTTs', 'https://app.gtowizard.com/coaching/previous?video_id=9f51a1e7-ef23-4adf-b74b-7f0df5c42692', 3835, 'Stoyan'),
    "2023-04-20": ('5 Tips to Crush PKO Tournaments', 'https://www.youtube.com/watch?v=fvngjiZgZxY', 1005, ''),
    "2023-05-17": ('Key Differences Between IP and OOP', 'https://app.gtowizard.com/coaching/previous?video_id=8014845e-8efe-4dca-845e-baede08f04fe', 2895, 'Donk Orleone'),
    "2023-06-21": ('Mid-Big Stack ICM Leading up to the Bubble', 'https://app.gtowizard.com/coaching/previous?video_id=2e79cdd7-e124-4dc1-8994-0e80c42649d9', 3146, 'Mathias Maasberg'),
    "2023-06-29": ('The Battle of the Blinds: Tactics and Theory in MTTs', 'https://www.youtube.com/watch?v=UMd0asLfekg', 2275, ''),
    "2023-07-20": ('Introducing GTO Wizard AI', 'https://www.youtube.com/watch?v=mi5F1-69QOw', 736, ''),
    "2023-08-30": ('Complexity vs Simplicity', 'https://www.youtube.com/watch?v=LCwmQl6W9Ng', 2336, 'Tombos21'),
    "2023-09-20": ('HU MTT: Preflop Strategies', 'https://app.gtowizard.com/coaching/previous?video_id=a9d9183e-8c49-4b2e-9cec-861c39c14ae8', 3526, 'Mathias Maasberg'),
    "2023-10-04": ('Common Mistakes When Defending the BB', 'https://app.gtowizard.com/coaching/previous?video_id=475c15fa-534a-4cc7-9aef-bb7b93052e69', 2937, 'Qing Yang'),
    "2023-12-20": ('How To Split Your Betting Range', 'https://app.gtowizard.com/coaching/previous?video_id=bd95e51b-daf5-48ed-a98e-540e28335267', 2785, 'TheWakko'),
    "2024-02-01": ('The Mechanics of Bluff Catching in Poker', 'https://www.youtube.com/watch?v=UyWWEQv8QfY', 1223, ''),
    "2024-02-15": ('The Science of Hero Calling In Poker', 'https://www.youtube.com/watch?v=AVzjBLaZfqE', 949, ''),
    "2024-02-23": ('The Science of Hero Folding in Poker', 'https://www.youtube.com/watch?v=SguNbMaTijs', 901, ''),
    "2024-02-28": ('BB Defense Near the Bubble', 'https://app.gtowizard.com/coaching/previous?video_id=1e9a562b-7981-4fb0-93c9-735328cc0607', 1898, 'Tombos21'),
    "2024-03-06": ('The Mechanics of Double Barreling', 'https://app.gtowizard.com/coaching/previous?video_id=0bc349cd-a8f8-4be8-95f4-5e2bd3afec10', 2301, 'Donk Orleone'),
    "2024-03-21": ('5 ICM Tips to Crush Poker Tournaments', 'https://www.youtube.com/watch?v=5hPtmftNxTg', 1039, ''),
    "2024-04-24": ('Turn Probes in SRP vs BB', 'https://www.youtube.com/watch?v=3FlkZvxHMvE', 3226, 'Phemo'),
    "2024-05-01": ('Defending vs Turn Bets', 'https://app.gtowizard.com/coaching/previous?video_id=5ede7f0b-dbd2-40fb-8970-63c3394c9781', 1811, 'Donk Orleone'),
    "2024-05-23": ('Maria Konnikova on Managing Tilt & Lessons from Sherlock Holmes', 'https://www.youtube.com/watch?v=PLZ1zZ9y3p8', 3608, ''),
    "2024-06-26": ('Turn Donk Strategies for BB in SRP', 'https://app.gtowizard.com/coaching/previous?video_id=b1f6fe06-56d2-4786-b218-28c9667a0e88', 3376, 'Phemo'),
    "2024-07-10": ('Why Push/Fold Charts Suck', 'https://app.gtowizard.com/coaching/previous?video_id=a32e99bf-06a4-4f55-9226-6de7f24f0a49', 3506, 'Sido_Obc'),
    "2024-08-14": ('Why the Solver Mixes', 'https://app.gtowizard.com/coaching/previous?video_id=836507c7-e24d-4fb8-8e58-86413cf8bb36', 3012, 'Donk Orleone'),
    "2024-08-15": ('Turning Fish Into Chips', 'https://www.youtube.com/watch?v=EvvQb3Kq7Yc', 1399, ''),
    "2024-09-04": ('Postflop ICM – Adjusting As the Covered Stack', 'https://app.gtowizard.com/coaching/previous?video_id=f8cf6030-0018-46e9-9868-749c9eca9e26', 3317, 'Matt Hunt'),
    "2024-09-24": ('Stop Ignoring Postflop ICM!', 'https://www.youtube.com/watch?v=4Bwl8dv3cCI', 1796, ''),
    "2024-10-02": ('Playing Against ICM-Unaware Opponents', 'https://app.gtowizard.com/coaching/previous?video_id=185fbb32-0e68-47bc-a9ea-393354a7aa7c', 3453, 'Matt Hunt'),
    "2024-10-09": ('SRP vs BB - Facing Turn C-Bets', 'https://app.gtowizard.com/coaching/previous?video_id=49d355c9-e47a-48c5-bab8-feeb4b4cf500', 3046, 'Phemo'),
    "2024-10-16": ('Simplifying Stack Asymmetry', 'https://app.gtowizard.com/coaching/previous?video_id=e5a8f7bf-5e01-4137-8d22-73de4dd2ac87', 2121, 'Kevin Rabichow'),
    "2024-10-30": ('Blind vs Blind Battles 10-30bb Deep', 'https://app.gtowizard.com/coaching/previous?video_id=1344e4cc-23d9-41c9-b4be-bb20045bc92a', 2954, 'Stoyan'),
    "2024-11-27": ('Lessons from Triton High Roller Series', 'https://app.gtowizard.com/coaching/previous?video_id=af73ebf1-1af7-4dcc-a6a3-ff9ae7cda0ba', 2395, 'Espen Jørstad'),
    "2024-12-20": ('GTO Trainer Secrets: Use THESE Drills to Improve Faster!', 'https://www.youtube.com/watch?v=dJoqBaRrZxg', 3006, ''),
    "2025-01-24": ('How to Spot Your Biggest Leaks with GTO Wizard Analyzer 2.0', 'https://www.youtube.com/watch?v=2GghU5jzQys', 1107, ''),
    "2025-02-21": ('How to CRUSH Players Who Bet the Wrong Size!', 'https://www.youtube.com/watch?v=B4Mw_aLMims', 1652, ''),
    "2025-03-06": ('How to Play the Most Dangerous Board Textures', 'https://www.youtube.com/watch?v=bQCZ2jUD8MI', 938, ''),
    "2025-03-20": ('Range Betting Explained: When & Why You Should Always Bet', 'https://www.youtube.com/watch?v=I7S72od90fI', 1133, ''),
    "2025-04-02": ('Delayed C-Betting Strategy', 'https://app.gtowizard.com/coaching/previous?video_id=5624dc61-affd-481b-b158-51b3daec536f', 2865, 'Phemo'),
    "2025-04-14": ('The Truth About Mixed Strategies in Poker', 'https://www.youtube.com/watch?v=weDce4pWdAo', 1557, ''),
    "2025-04-23": ('All-In Dynamics at the Final Table', 'https://app.gtowizard.com/coaching/previous?video_id=c92249fd-65bd-4b51-a6ef-d61b374aaf6d', 3211, 'Mathias Maasberg'),
    "2025-05-07": ('Late-Street Exploits vs. Weaker Opponents', 'https://app.gtowizard.com/coaching/previous?video_id=53fa4b94-1121-43b8-9090-887ecadc1fda', 3108, 'Matt Hunt'),
    "2025-07-16": ('The Science of Draws', 'https://app.gtowizard.com/coaching/previous?video_id=53208671-a7f3-42da-b135-685c8eceef0f', 2604, 'Tombos21'),
    "2025-09-03": ('Key Heuristics for Playing 3-Bet Pots IP As the Preflop Raiser', 'https://app.gtowizard.com/coaching/previous?video_id=34647af5-f218-46e5-970a-4e7a1930af6b', 2514, 'TheWakko'),
    "2025-09-10": ('3-Way Flop Strategies As the Preflop Raiser', 'https://app.gtowizard.com/coaching/previous?video_id=22efaaf2-c470-4e4f-ab5e-6627ed209661', 2799, 'Stoyan'),
    "2025-09-17": ('Monotone Board Heuristics in Cash Games', 'https://app.gtowizard.com/coaching/previous?video_id=edb7c318-abe9-4370-a749-fa651cd1617e', 3084, 'Scrimitzu'),
    "2025-09-24": ('Check-Raising Flops in Single Raised Pots in Cash Games', 'https://app.gtowizard.com/coaching/previous?video_id=1e5c8003-7e6c-49e9-b763-7a71f130c096', 3423, 'Vanja'),
    "2025-09-25": ('Breaking Down a $933k Pot Using GTO Wizard AI', 'https://www.youtube.com/watch?v=1wXaX9JtAtw', 1131, ''),
    "2025-11-13": ('How to Study Poker Like a Pro With Uri Peleg', 'https://www.youtube.com/watch?v=Nf1u7z6FpKo', 634, ''),
    "2025-11-19": ('Evolving Cutoff Ranges Throughout Tournament Phases', 'https://app.gtowizard.com/coaching/previous?video_id=2c9f9a39-5ee8-4d3c-933a-018a57c7c41d', 3215, 'Mathias Maasberg'),
    "2025-11-26": ('How To Exploit Passive Players in Cash Games', 'https://app.gtowizard.com/coaching/previous?video_id=d35535f0-8890-443a-8777-22fd5392fb91', 2917, 'Vanja'),
    "2025-12-03": ('Hand Reading Made Simple', 'https://app.gtowizard.com/coaching/previous?video_id=3c2d2a78-f7a8-4ba7-945b-f46d1f2860b5', 3290, 'Andrew Brokos'),
    "2026-02-11": ('They Used the Wrong Bet Size, Now What?', 'https://app.gtowizard.com/coaching/previous?video_id=ad957a92-607c-42d5-8e2d-f7a3fd844409', 2752, 'Kevin Rabichow'),
    "2026-03-18": ('Unconventional Preflop Spots in MTTs', 'https://app.gtowizard.com/coaching/previous?video_id=be8ed2ff-b378-4507-bd63-72c711dd2755', 2694, 'Stoyan'),
    "2026-04-22": ('Thin Value-Betting in Different Tournament Stages', 'https://app.gtowizard.com/coaching/previous?video_id=fe0a9a5c-5729-488d-8ab5-ee5d5313cb28', 3478, 'Mathias Maasberg'),
    "2026-05-12": ('This Changes PLO Forever | Introducing PLO in GTO Wizard', 'https://www.youtube.com/watch?v=4xPYNQgGGQI', 1238, ''),
    "2026-05-13": ('How to Crush Live Cash Games', 'https://app.gtowizard.com/coaching/previous?video_id=f14e38f4-653f-4f1a-8136-1880c53cb398', 4599, 'Scrimitzu'),
    "2026-09-03": ('The Real Reason We Bet the Flop', 'https://www.youtube.com/watch?v=WtodbhpsCgo', 966, ''),
    "2026-09-09": ('Mastering Multiway Pots', 'https://app.gtowizard.com/coaching/previous?video_id=6c25131e-21f8-458f-9e4e-f120a9d60944', 3883, 'TheWakko'),
    "2026-09-24": ('Chip Leader 3-Bets You at the Final Table. What Now?', 'https://www.youtube.com/watch?v=A9F0BlFlULo', 1083, ''),
    "2026-12-07": ('A Big Blind Strategy You Can Actually Remember', 'https://www.youtube.com/watch?v=3Hf1uaJp6-w', 1468, ''),
    "2026-12-15": ('What the Solver Does With a Chip Lead', 'https://www.youtube.com/watch?v=URu1xDz0HRY', 1290, ''),
    "2026-12-22": ('This Lazy Strategy Almost Matches the Solver', 'https://www.youtube.com/watch?v=3p3-DwfhO7M', 976, ''),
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

VIDEOS.extend(
    _clip(m["date"], key, m["start"], m["end"], m["game_format"], m["tags"], m["context"])
    for key, m in PRINCIPLES.items()
)
