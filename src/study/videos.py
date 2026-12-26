"""Apply the shared teaching examples to specific, independently solved lessons."""

from src.strategy.video_index import VIDEOS
from src.strategy.videos import video_lesson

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
        cards[lesson]["application"] = application
    return cards
