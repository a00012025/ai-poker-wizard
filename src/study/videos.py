"""Apply the shared teaching examples to specific, independently solved lessons."""

from src.strategy.video_index import VIDEOS
from src.strategy.videos import video_lesson

# Only adapt the public commentary. Source titles and the shared video index stay verbatim.
_COURSE_TERMS = {
    "risk": {
        "takeaway": ("跟全下所需", "跟注全下所需"),
        "example": ("約 18 個百分點降到進圈後約 3 個百分點", "約 18% 降到進圈後約 3%"),
    },
    "bvb": {"concept": ("盲位互打", "BvB ")},
    "reshove-folds": {"example": ("BTN 能跟全下的 AA", "BTN 會跟注全下的 AA")},
}

_LESSONS = {
    "core-bubble-one-blind": (
        "bubble-cover",
        "這手 JTo 面對的是 HJ 開池。換個位置，先算兩家打光後各剩多少。"
        "全桌 30bb 時誰輸誰出局，換成 BB 15bb、HJ 25bb，HJ 輸了還有 10bb。",
    ),
    "bubble-blind-switch": (
        "risk",
        "本題固定在錢圈前，換的是全下的對手。BB 有 15bb，跟注 SB 的 10bb 全下輸了還有 5bb，"
        "跟注 BTN 的全下輸了就出局，連最低獎金也拿不到。",
    ),
    "core-pko": (
        "pko",
        "回到大盲拿 54s 這手，跟注要補 9bb，贏了才領得到小盲的賞金。"
        "用籌碼等值試算，把折合的 5.951bb 加進贏牌時能拿到的 21bb。換到決賽桌，這筆賞金得重新換算。",
    ),
    "core-bubble-short-blind": (
        "bvb",
        "回到小盲 10bb、大盲 15bb 這桌。兩家打光時，小盲輸了就出局，大盲輸了還有 5bb。"
        "小盲考慮 limp 時，還得想到大盲可能直接推，讓自己面臨出局的風險。",
    ),
    "core-rfi-lojack-fours": (
        "review-loss",
        "全桌 30bb，LJ 拿 44 漏開一次少賺 0.067bb。開到 2.1bb 後，跟注大盲全下比棄牌少賺 3.882bb。"
        "跟錯一次相當於漏開幾次？復盤時把這兩種決策分開，記下各有幾次機會，再比較累積的 EV 損失。",
    ),
    "core-bubble-nine": (
        "payout-threshold",
        "回到錢圈前，BTN 推 15bb，大盲棄牌留 14bb，跟注後平手能分到 15.75bb。"
        "看課文每千次跟注的試算，A9o 比 77 多了幾次獨贏、幾次平手？再查原解，哪手跟注的獎金 EV 高於棄牌？",
    ),
    "core-middle-deep-overpair": (
        "protection",
        "回到 30bb，LJ 在 9❤️7❤️3🔷 下 4.75bb。假設過牌就能攤牌，拿 T♠️T☘️ 時，光靠大盲棄牌能多拿多少？"
        "先算 5.7bb × 49.91% × 17.64%，再換成 A♠️A☘️ 重算。原解裡 AA 下注只比過牌多賺 0.004bb，剛才漏算了哪些結果？",
    ),
    "ft-depth-six": (
        "reshove-folds",
        "換成全桌 10bb，BTN 拿 A6o 開到 2bb，大盲加到 4bb。扣掉 A6o 後，大盲面對反推會棄 27.75 組、跟 15.85 組。"
        "先算棄牌率。假如大盲不再用 K6o 和 T9o 加注，少掉的 9.73 組要從分子、分母各扣多少？重算後還有六成嗎？",
    ),
    "ft-raise-sixes": (
        "induce",
        "回到小盲 14bb、大盲 16bb 這桌。先查小盲開到 2.5bb 的範圍，77 到 99、TT 到 AA 各有幾組？"
        "再看大盲拿 22 和 66，分別用推到 14bb 的獎金 EV 減去平跟的獎金 EV。哪手接近打平，哪手明顯吃虧？",
    ),
}


def study_videos() -> dict:
    clips = {clip["key"]: clip for clip in VIDEOS}
    fields = (
        "concept", "takeaway", "example", "boundary",
        "title", "reference_url", "at_sec", "end_sec", "seek_supported",
    )
    cards = {}
    for lesson, (key, application) in _LESSONS.items():
        clip = video_lesson(clips[key])
        cards[lesson] = {field: clip[field] for field in fields}
        for field, (old, new) in _COURSE_TERMS.get(key, {}).items():
            cards[lesson][field] = cards[lesson][field].replace(old, new)
        cards[lesson]["application"] = application
    return cards
