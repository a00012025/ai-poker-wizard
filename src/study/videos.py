"""Comparisons chosen for individual lessons. Clip metadata stays in the search index."""

from src.strategy.video_index import VIDEOS

_LESSONS = {
    "core-bubble-one-blind": (
        "bubble-cover",
        "課文是 HJ 開池，影片換成 CO。先看大盲能不能淘汰開池方，再比較兩桌的防守範圍。",
    ),
    "bubble-blind-switch": (
        "risk",
        "課文固定大盲的 15bb，換了全下的對手。影片換成短碼面對籌碼領先者。沿著藍線看，進錢圈前後的風險溢價差多少？",
    ),
    "core-pko": (
        "pko",
        "課文用 54s 面對小盲全下，試算跟注門檻。影片換成大盲有機會一次拿兩份賞金。先看比賽還剩多少人，再比較賞金能換算成多少籌碼。",
    ),
    "core-bubble-short-blind": (
        "bvb",
        "課文的小盲有 10bb，大盲有 15bb。影片把有效籌碼固定在 20bb。你坐大盲面對 30bb 的小盲，或坐小盲面對 75bb 的大盲，哪一桌打光的壓力較大？",
    ),
}


def study_videos() -> dict:
    clips = {clip["key"]: clip for clip in VIDEOS}
    fields = "title", "url", "start_sec", "end_sec", "seek_supported"
    return {
        lesson: {**{field: clips[key][field] for field in fields}, "note": note}
        for lesson, (key, note) in _LESSONS.items()
    }
