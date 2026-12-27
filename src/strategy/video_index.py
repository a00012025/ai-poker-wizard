"""Editorial index. Only reviewed excerpts are eligible for recommendations."""

import json
from pathlib import Path

from src.strategy.video_principles import PRINCIPLES

# Several editions have the same release day. Source keys include a provider
# id suffix for these, and stay stable when another lesson is published.
_sources = json.loads(Path(__file__).with_name("video_sources.json").read_text(encoding="utf-8"))
SOURCES = {
    key: (item["title"], item["url"], item["duration"], item["coach"])
    for key, item in _sources.items()
}
EXCLUDED = {key: item["exclude"] for key, item in _sources.items() if "exclude" in item}
TRANSCRIBED = {key for key, item in _sources.items() if item.get("captions") == "local-en"}
del _sources


def make_clip(date, key, start, end, game_format, tags, context):
    title, url, _, coach = SOURCES[date]
    seek = url.startswith("https://www.youtube.com/watch?v=")
    return dict(
        key=key, date=date, title=title, coach=coach, start_sec=start, end_sec=end,
        url=f"{url}&t={start}s" if seek else url, seek_supported=seek,
        game_format=game_format, tags=tags.split(), context=context,
        verification="local-en-reviewed" if date in TRANSCRIBED else "transcript-reviewed",
    )


VIDEOS = [
    make_clip(
        "2022-10-12", "bvb", 1957, 2069, "mtt",
        "preflop blind-vs-blind icm risk-premium sb bb 20bb",
        "盲位互打，20bb 在第一例是 BB，在第二例是 SB，對手碼量也不同。",
    ),
    make_clip(
        "2022-10-19", "reports", 1608, 1795, "",
        "study-methods aggregate-reports board-texture heuristics",
        "研究方法，示範用舊版 GTO Wizard 和試算表，現行介面可能不同。",
    ),
    make_clip(
        "2022-10-19", "reports-flop", 1932, 2137, "mtt",
        "study-methods aggregate-reports 30bb bb flop srp c-bet board-texture paired-board",
        "MTT 30bb，前位開池對 BB，聚合報表只比較翻牌第一個下注決策。",
    ),
    make_clip(
        "2022-12-20", "geometry", 195, 357, "",
        "pot-geometry geometric-sizing bet-sizing spr mdf polarization stack-off calculation",
        "單挑底池，假設對手只跟注或棄牌，若每街都跟就剛好在河牌打光。防守估算另假設下注方完全兩極化。",
    ),
    make_clip(
        "2022-12-20", "geometry-probe", 575, 753, "cash",
        "pot-geometry geometric-sizing turn probe-bet overbet river bb btn srp paired-board 100bb calculation",
        "100bb 現金桌單次加注池，BTN 對 BB，Q44 彩虹翻牌雙方過牌，轉牌 A、河牌 8。",
    ),
    make_clip(
        "2022-12-20", "geometry-small", 1319, 1456, "cash",
        "pot-geometry geometric-sizing flop bet-sizing polarization nut-advantage range-advantage check-raise hj bb srp paired-board 100bb",
        "100bb 現金桌單次加注池，HJ 開池、BB 跟注，J66 彩虹翻牌由 BB 過牌。",
    ),
    make_clip(
        "2023-01-18", "flop-xr", 350, 581, "cash",
        "flop check-raise bb btn srp 100bb range-analysis",
        "現金桌 100bb，BTN 開池，BB 跟注後面對翻牌持續下注。範例限這張乾燥牌面。",
    ),
    make_clip(
        "2023-01-19", "pot-odds", 49, 313, "",
        "pot-odds equity ev bet-sizing chip-ev calculation",
        "單挑底池，按籌碼計算打平門檻，忽略抽水。直接拿攤牌權益比較時，跟注後須沒有後續下注。",
    ),
    make_clip(
        "2023-01-19", "pot-odds-river", 357, 450, "",
        "river pot-odds bluffing bluff-catching polarization bet-sizing value-bet calculation",
        "單挑河牌，下注範圍只有必勝的價值牌和必輸的詐唬，防守方拿純抓詐牌。按籌碼 EV 比較。",
    ),
    make_clip(
        "2023-01-19", "pot-odds-flop", 891, 1007, "cash",
        "flop 3bet-pot co btn oop pot-odds equity-realization implied-odds reverse-implied-odds c-bet draws",
        "現金桌 100bb，CO 開池後跟注 BTN 的 3bet。K🔷9❤️6❤️ 翻牌，CO 過牌，BTN 下 33% 底池。",
    ),
    make_clip(
        "2023-01-26", "hj-covered", 512, 762, "mtt",
        "preflop icm bb hj blind-defense covered risk-premium",
        "翻前 HJ 開池，BB 被 cover。講師另外說明例題沒涵蓋的碼量差。",
    ),
    make_clip(
        "2023-03-22", "pko-ft", 2341, 2565, "mtt",
        "preflop pko final-table bubble co btn covered 35bb 3bet",
        "決賽桌泡沫期，CO 開池，BTN 35bb。兩組 CO 碼量也不同。",
    ),
    make_clip(
        "2023-04-20", "pko", 534, 652, "mtt",
        "preflop pko bounty-power pot-odds",
        "漸進賞金賽，這段介紹賞金換算概念與例題，沒有完整公式推導。",
    ),
    make_clip(
        "2023-04-20", "isolate", 652, 814, "mtt",
        "preflop pko isolation multiway 4bet",
        "PKO 翻前面對全下，身後還有其他玩家。",
    ),
    make_clip(
        "2024-02-01", "bluff-blockers", 900, 1159, "cash",
        "river bluff-catching blockers 3bet-pot co sb paired-board",
        "現金桌 CO 跟注 SB 的 3bet。862 翻牌雙方過牌，轉牌 8 由 SB 下注、CO 跟注，河牌 J 由 SB 全下。AQo 和 AKo 比較雙向阻擋，65s 示範保留詐唬。",
    ),
    make_clip(
        "2024-02-28", "bubble-cover", 1207, 1494, "mtt",
        "preflop icm bubble bb co blind-defense covered covering risk-premium",
        "泡沫期 CO 開池，BB 防守。對照其他開池位置時，別沿用這組範圍。",
    ),
    make_clip(
        "2024-03-21", "risk", 186, 401, "mtt",
        "icm bubble short-stack risk-premium final-table post-bubble",
        "MTT 不同賽事階段，短碼、中碼和大碼的風險溢價。",
    ),
    make_clip(
        "2024-03-21", "multi", 734, 918, "mtt",
        "preflop icm bb btn multiway blind-defense final-table squeeze",
        "剩三桌和決賽桌，前位開池、BTN 跟注，輪到 BB。限多人池。",
    ),
    make_clip(
        "2024-04-24", "probe", 982, 1224, "mtt",
        "bb btn oop turn srp probe-bet range-advantage blank",
        "MTT 單次加注池，BB 對 BTN，翻牌雙方過牌，轉牌是空白牌。",
    ),
    make_clip(
        "2024-04-24", "probe-high", 1929, 2104, "mtt",
        "bb btn oop turn srp probe-bet bet-sizing overcard board-texture",
        "MTT 單次加注池，BB 對 BTN，翻牌雙方過牌，轉牌高過翻牌的最大牌。",
    ),
    make_clip(
        "2024-05-23", "tilt", 2670, 2904, "",
        "mental-game tilt",
        "賽後心理復盤，整理情緒觸發點和贏回損失的衝動，事前規劃下次如何反應。來自訪談中的個人經驗。",
    ),
    make_clip(
        "2024-09-04", "covered-flop", 685, 836, "mtt",
        "btn bb ip flop srp icm risk-premium covered c-bet",
        "MTT 翻後 ICM，BTN 對 BB 單次加注池，Q95 翻牌。固定翻前範圍，討論碼量差距和單一下注尺寸的比較限制。",
    ),
    make_clip(
        "2024-09-24", "leakage", 1329, 1507, "mtt",
        "icm bubble ev leakage 40bb satellite calculation",
        "MTT 泡沫期，剩 33 人、30 人有獎，全桌 40bb。後段衛星賽只示範旁觀者拿票，沒有計算全下門檻。",
    ),
    make_clip(
        "2024-10-09", "turn-xr", 2037, 2352, "mtt",
        "bb btn oop turn srp double-barrel check-raise thin-value node-locking",
        "MTT 單次加注池，BB 對 BTN。鎖定後的詐唬比例也有變動，適合看機制。",
    ),
    make_clip(
        "2024-12-20", "trainer", 244, 454, "",
        "study-methods trainer",
        "練習設定示範，例題是現金桌 100bb 盲位互打的 3bet 池。介面以 2024 年版為準。",
    ),
    make_clip(
        "2025-09-17", "monotone", 457, 678, "cash",
        "flop monotone board-texture study-methods bet-sizing aggregate-reports",
        "現金桌單色翻牌報表，單次加注池，BB 過牌後 UTG 首次決定是否下注。限開池者的決策。",
    ),
    make_clip(
        "2025-09-25", "river-lock", 700, 978, "cash",
        "river node-locking hand-analysis co bb paired-board exploitative",
        "現金桌 CO 對 BB，轉牌下注滿池並被跟注。鎖定範圍是講師的假設，實戰對手是否這樣打仍未知。",
    ),
    make_clip(
        "2026-02-11", "wrong-size", 231, 521, "mtt",
        "hj bb ip 60bb flop 3bet-pot bet-sizing c-bet node-locking off-tree",
        "MTT 60bb，HJ 跟注 BB 的 3bet，翻牌由 BB 先下注。節點鎖定用於比較假設。",
    ),
]

VIDEOS.extend(
    make_clip(m["date"], key, m["start"], m["end"], m["game_format"], m["tags"], m["context"])
    for key, m in PRINCIPLES.items()
)
