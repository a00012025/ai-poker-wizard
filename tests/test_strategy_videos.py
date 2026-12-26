import pytest


# Natural questions collected independently of the matching rules.
@pytest.mark.parametrize("query, expected", [
    ("快進錢圈，我在大盲對 CO 開池，兩邊籌碼量互換會差多少？", 'bubble-cover'),
    ("決賽桌 UTG open，按鈕平跟，我在 BB 還能照單挑的範圍守嗎？", 'multi'),
    ("衛星賽還差一個人就拿門票，中碼要不要直接坐等？", None),
    ("打漸進賞金賽，對方頭上的獎金要當成底池裡多了幾個 bb？", 'pko'),
    ("有沒有教人怎麼把一堆不同翻牌的統計整理成下次能用的筆記？", 'reports'),
    ("想練四張牌的 PLO，雙花 AA 在翻前被 3bet 怎麼打？", None),
    ("大盲守完，翻牌 973 雙方都過，轉牌掉 2，這裡換我先下注的邏輯是什麼？", 'probe'),
    ("對方 flop turn 連開兩槍，我沒位置，想知道哪些牌適合在第二條街 check raise。", 'turn-xr'),
    ("同花聽牌在河牌沒中，要挑哪些組合拿來三槍詐唬？", None),
    ("對手下的注碼在解樹裡根本沒有，賽後要怎樣研究這一手？", 'wrong-size'),
    ("打 cash 翻牌一次發三張黑桃，有沒有這種牌面的打法整理？", 'monotone'),
    ("最近一直輸，怎麼調整 bankroll 和降級標準？", None),
    ("被連續反超後腦袋一直想把錢打回來，有什麼方法能讓自己冷靜？", 'tilt'),
    ("想學看自己手牌擋到哪些組合，來決定河牌該不該接對方的 bluff。", 'bluff-blockers'),
    ("錦標賽最後三個人想談 deal，怎麼算各自能分到多少？", None),
    ("泡泡快破，我只剩幾個大盲了，怎麼評估拚出局的代價？", 'risk'),
    ("想在 GTO Wizard 裡自己設練習條件，要去哪裡調？", 'trainer'),
    ("打現場桌有什麼肢體動作能看出對手是不是在偷？", None),
    ("剩 20bb，小盲前面都棄了，考慮 ICM 的話盲對盲翻前怎麼規劃？", 'bvb'),
    ("泡沫期 CO 偷盲，我在 BB，想看我能淘汰他跟他能淘汰我這兩種例子。", 'bubble-cover'),
    ("現金桌 100bb 盲戰，小盲 limp 後大盲怎麼抓隔離加注尺寸？", None),
    ("翻牌 973 我在大盲 check，對方也 check，轉牌 K 這張高牌出來我能主動打嗎？", 'probe-high'),
    ("剛開始用 Wizard，怎麼設定 Trainer 才能一直練同一種場景？", 'trainer'),
    ("想看怎麼用 Wizard 匯入整場比賽的手牌自動評分。", None),
    ("決賽桌前位加注，BTN 只跟，我在大盲要一起進去看翻牌嗎？", 'multi'),
    ("打 MTT 過了翻牌還要考慮 ICM 嗎？想看對方籌碼比我多、我輸了會出局的例子。", 'covered-flop'),
    ("PKO 開賽前想先弄懂，賞金池跟一般獎金池各分多少、最後冠軍自己的賞金歸誰？", None),
    ("看 solver 的各種 flop 彙總數據時，哪些東西值得記在筆記裡？", 'reports'),
    ("翻牌跟了一槍，轉牌我過牌他又打，想學這時候怎麼選加注的牌。", 'turn-xr'),
    ("對手翻牌和轉牌都跟了，我在按鈕怎麼決定河牌要不要再打一槍？", None),
    ("打賞金賽想跟短碼的 all in，怎麼把 bounty 折成籌碼算進去？", 'pko'),
    ("有沒有講常規桌 monotone flop 的課？這類牌面我一直搞不懂。", 'monotone'),
    ("我想看一般現金桌翻牌三張不同花色又有對子的例子。", None),
    ("明明都是抓雞牌，為什麼手裡有沒有某一張花色會影響我該不該跟？", 'bluff-blockers'),
    ("我是短籌碼，離錢圈只差兩名，要怎麼理解這時候冒的風險？", 'risk'),
    ("進錢圈後剩 8bb 坐在 UTG，想背一張推牌表，有範圍可以看嗎？", None),
    ("大盲跟注，9 7 3 翻牌沒人打，轉牌來一張 2，我想學這種 blank 上的 probe。", 'probe'),
    ("實戰對手喜歡打 43% pot，軟體只給三成跟半池，這種沒對上的 sizing 要怎麼處理？", 'wrong-size'),
    ("自己當翻前進攻方，想簡化翻牌持續下注，只留一種尺寸要怎麼挑？", None),
    ("打牌一上頭就開始亂跟，尤其是剛輸大池的時候，有沒有講這個的？", 'tilt'),
    ("比賽遇到 ICM 壓力，想研究有效二十個大盲的 SB vs BB 翻前策略。", 'bvb'),
    ("決賽桌剩兩個人，單挑按鈕 limp 進來，翻牌後怎麼打？", None),
    ("想複盤泡泡期 CO open，我在大盲，誰 cover 誰對防守差多少？", 'bubble-cover'),
    ("打現金桌翻牌三張同花，怎麼研究 sizing 跟最高那張牌的關係？", 'monotone'),
    ("MTT 到 FT，前面有人開又有按鈕跟，我大盲還能 squeeze 哪些牌？", 'multi'),
    ("有沒有 PKO 教學在講怎麼把人頭錢折成籌碼？", 'pko'),
    ("昨天連吃兩次 bad beat 就整個上頭，賽後怎麼整理才不會再爆掉？", 'tilt'),
    ("cash 100bb，BTN 打 cbet，大盲在 K95r 怎麼挑牌打 check raise？", 'flop-xr'),
    ("比賽 BTN 跟 BB 翻牌都過，turn 掉一張白板，大盲要怎麼想 probe？", 'probe'),
    ("錦標賽盲打盲，20 大盲在小盲跟大盲的 ICM 壓力會一樣嗎？", 'bvb'),
    ("MTT 前位開到大盲，30bb 有沒有用報表找哪些 flop 不適合一直 cbet 的例子？", 'reports-flop'),
    ("賞金賽短碼推了，後面還一堆人沒動，要平跟還是加注隔離？", 'isolate'),
    ("想看 cash 河牌抓雞怎麼看 blocker，最好有三 bet pot 的例子。", 'bluff-blockers'),
    ("昨天打比賽被 BB 3bet，翻牌他只打 20% 這種 solver 沒給的尺寸，怎麼回去研究？", 'wrong-size'),
    ("衛星賽快進圈時別人互撞，我沒下場也會賺 EV 嗎？", 'leakage'),
    ("怎麼用 GTO Trainer 只練同一張 flop 的花聽？", 'trainer'),
    ("MTT 翻前大盲被 HJ 蓋住，面對他開池要怎麼看 ICM 防守範圍？", 'hj-covered'),
    ("比賽按鈕開池被大盲跟，BB 只多我一點跟他有我兩倍多，翻牌持續下注會有差嗎？", 'covered-flop'),
    ("短碼從泡沫到進錢圈再到決賽桌，risk premium 怎麼變？", 'risk'),
    ("用 aggregate reports 歸納出來的打法，怎麼做筆記以後才找得到同一批牌面？", 'reports'),
    ("錦標賽大盲跟了翻牌，BTN 轉牌打第二槍但他很少薄價值，想看怎麼用 node lock 研究轉牌過牌加注。", 'turn-xr'),
    ("一般 MTT 跟 PKO 快上決賽桌，按鈕 35bb 面對 CO 開池的打法有何不同？", 'pko-ft'),
    ("現金桌 BTN 翻牌過回來，BB 轉牌拿到白板怎麼打 probe bet？", None),
    ("錦標賽想研究河牌 3bet 池抓詐的阻擋牌，有 ICM 的例子嗎？", None),
    ("想找 PLO 四張牌的單色翻牌下注尺寸教學。", None),
    ("PKO 翻牌後三人池，有人直接推，轉牌要不要為了人頭再打邊池？", None),
    ("有 GTO Wizard AI 剛發表時的功能介紹影片嗎？", None),
    ("GTO Trainer 哪個訂閱方案能解鎖無限練習？", None),
    ("我這手還沒打完，泡泡期 CO 開池我大盲被 cover，快告訴我要不要跟！", None),
    ("正在打 PKO，前面短碼剛推，剩十秒，幫我決定要不要隔離。", None),
    ("現金桌 100bb 按鈕對大盲，想看 river 過牌加注怎麼配 bluff。", None),
    ("有沒有專門教 MTT 翻前 HJ 面對 BB 3bet 要用哪些牌 4bet 的影片？", None),
    ("我在打的這手還有十秒，泡沫期 CO 推了，我大盲被 cover 拿 AQ 要跟嗎？", None),
    ("還坐在桌上，剛翻出三張同花，我該下多少？請馬上回答。", None),
    ("live hand right now, BB defense on bubble", None),
    ("GTO Trainer 怎麼設定，還沒作答", None),
    ("想看別人肢體反應，發現對手 tilt 怎麼打？", None),
    ("BB probe 973 轉牌來 T", "probe-high"),
    ("錢圈前打光，旁邊棄牌的人為什麼也賺到獎金 EV？", "leakage"),
    ("HJ 開池碼比我深，我在 BB 翻前防守要注意什麼？", "hj-covered"),
    ("泡沫期 BB 防守", "bubble-cover"),
    ("turn probe overcard", "probe-high"),
    ("cash river bluff catching blockers", "bluff-blockers"),
    ("我正在打牌，泡沫期 BB 防守怎麼做", None),
    ("泡沫期 BB 防守還沒作答", None),
    ("MTT", None),
    ("MTT 河牌抓詐阻擋牌", None),
    ("Chip EV 大盲防守", None),
    ("泡沫期 BB 防守，但我在打衛星賽", None),
])
def test_video_intent(query, expected):
    from src.strategy.videos import search_videos
    results = search_videos(query, limit=1)
    assert [c["key"] for c in results] == ([expected] if expected else [])
    if results and results[0]["seek_supported"]:
        assert results[0]["url"].endswith(f'&t={results[0]["start_sec"]}s')


def test_description_chapters_precede_auto_and_keep_unrendered_times():
    from src.strategy.video_sources import youtube_chapters
    import json
    page = json.dumps({"shortDescription": "0:00 Intro\n8:32: Covered\n(4:13 – A1)\n2024 sale",
                       "key":"AUTO_CHAPTERS","chapterRenderer":{"title":{"simpleText":"auto"},"timeRangeStartMillis":0}})
    assert youtube_chapters(page) == ("description", [(0,"Intro"), (253,"A1"), (512,"Covered")])


def test_youtube_auto_label_and_incomplete_page():
    from src.strategy.video_sources import youtube_chapters
    data = '{"key":"AUTO_CHAPTERS","chapterRenderer":{"title":{"simpleText":"Pricing"},"timeRangeStartMillis":68400}}'
    assert youtube_chapters(data) == ("auto", [(68, "Pricing")])
    assert youtube_chapters("consent") == ("missing", [])


def test_clip_contract():
    from src.strategy.video_index import VIDEOS, SOURCES, EXCLUDED
    assert not EXCLUDED.keys() & {v["date"] for v in VIDEOS}
    assert {v["date"] for v in VIDEOS} == SOURCES.keys() - EXCLUDED.keys()
    assert len({v["key"] for v in VIDEOS}) == len(VIDEOS)
    for clip in VIDEOS:
        _, url, duration, _ = SOURCES[clip["date"]]
        assert 0 <= clip["start_sec"] < clip["end_sec"] <= duration
        assert url.startswith(("https://www.youtube.com/watch?v=", "https://app.gtowizard.com/coaching/previous?video_id="))
        assert clip["summary"] and clip["question"] and clip["context"]


@pytest.mark.parametrize("query", ["泡沫期 BB 防守現在要決定", "currently playing, BB defense on bubble", "明明是現金桌卻講泡沫期 BB 防守", "泡沫期轉牌 BB 防守", "turn probe 4bet pot"])
def test_reject_live_or_conflicting_context(query):
    from src.strategy.videos import search_videos
    assert not search_videos(query)


@pytest.mark.parametrize("query,key,anchor", [
    ("賽後想練 Trainer 兩個選項的 EV 差很小", "trainer", 418),
    ("如何在 Trainer 專練花聽？", "trainer", 385),
    ("研究衛星賽快進圈，旁觀者也能受益嗎？", "leakage", 1455),
    ("回看 cash K95r，BB 拿 QJs 卡順如何過牌加注？", "flop-xr", 494),
    ("回看 cash K95r，BB 拿兩對 K5 有必要慢打嗎？", "flop-xr", 378),
    ("我想比較 973 翻牌過過，轉牌來 T 的 probe 尺寸", "probe-high", 2022),
    ("昨天打 PKO，短碼翻前推了，後面還有人。我該平跟還是再加注把他們趕走？", "isolate", 683),
    ("錦標賽大盲在 T32 過牌跟注。轉牌 8 我過牌他下注，很少用第二對打價值，頂對加注還有意義嗎？", "turn-xr", 2252),
])
def test_find_the_explanation_inside_a_clip(query, key, anchor):
    from src.strategy.videos import search_videos

    hits = search_videos(query, limit=1)
    assert [(hit["key"], hit.get("at_sec")) for hit in hits] == [(key, anchor)]
    lesson = hits[0]
    for field in ("concept", "takeaway", "example", "application", "boundary"):
        assert lesson[field].strip()
    assert lesson["start_sec"] <= anchor < lesson["end_sec"]
    if lesson["seek_supported"]:
        assert lesson["reference_url"].endswith(f"&t={anchor}s")
    else:
        assert lesson["reference_url"] == lesson["url"]


@pytest.mark.parametrize("query", [
    "現金桌 CO 跟 SB 的 3bet，8628J 河牌小盲推。從阻擋牌看，AKo 和 AQo 哪個適合 SB 全下詐唬？",
    "回看一手 MTT 100bb BTN 對 BB，K95 彩虹面我過牌，他下注，怎麼用卡順過牌加注？",
    "錦標賽翻牌 T32 雙方過牌，轉牌 8 我過牌他下注，第二對很少打價值，我還能用頂對加注嗎？",
    "MTT 翻牌過過，轉牌 BB 再過牌，怎麼面對 BTN 的延遲持續下注？",
    "正在決策，現金桌河牌抓詐阻擋牌",
    "還在打這手牌，幫我選 QJs 在 K95r 要不要過牌加注",
])
def test_nearby_concept_must_not_answer_the_wrong_decision(query):
    from src.strategy.videos import search_videos

    assert not search_videos(query)


def test_clip_reference_is_secondary_to_a_standalone_explanation():
    from src.strategy.videos import video_note

    caption, url = video_note("泡沫期怎麼有沒進池的人也會賺獎金 EV？")
    assert "514" in caption and "698" in caption and "1,212" in caption
    assert caption.index("514") < caption.index("Stop Ignoring Postflop ICM")
    assert url.endswith("&t=1368s")


def test_teaching_points_are_auditable_against_the_selected_excerpt():
    from src.strategy.video_index import VIDEOS
    from src.strategy.video_knowledge import KNOWLEDGE

    assert {clip["key"] for clip in VIDEOS} == KNOWLEDGE.keys()
    for clip in VIDEOS:
        points = KNOWLEDGE[clip["key"]]
        assert points and len({p["concept"] for p in points}) == len(points)
        for part in points:
            assert clip["start_sec"] <= part["at_sec"] < clip["end_sec"]
            assert all(part[field] for field in ("concept", "terms", "takeaway", "example", "application", "boundary"))


@pytest.mark.parametrize("query,anchor", [
    ("錦標賽拿到第二多籌碼，其他短碼先出局我可以跳很多級，為何碰上領先者壓力更高？", 359),
    ("對手打光出局，旁觀的人獎金期望值反而增加，價值從哪裡來？", 1368),
    ("現金桌，兩對要怎麼比較能不能慢打？例如 K5 和 K9。", 378),
    ("我想把情緒觸發點寫下來，下次遇到一樣的事可以提前做什麼準備？", 2758),
    ("在 Trainer 裡怎麼讓題目變難一點，降低明顯選項的比例？", 418),
    ("I want to study the difference between AQ and AK as bluff catchers.", 1049),
    ("現金桌 3bet 池，想學擋住對手詐唬為什麼反而不好抓詐", 1049),
])
def test_search_the_teaching_point_without_a_literal_video_title(query, anchor):
    from src.strategy.videos import search_videos

    assert [v["at_sec"] for v in search_videos(query, limit=1)] == [anchor]


@pytest.mark.parametrize("query", [
    "這手轉牌面對全下，我有第二對。",
    "我想知道怎麼評估現在學習效果有沒有比較好？",
    "同一張翻牌，想研究一個完全不同的下注狀況",
    "K95r 打現金桌，BTN 想決定要不要下持續注，選回哪個尺寸？",
    "剩最後一桌，我在比賽還沒打完時，想問怎麼研究 ICM",
])
def test_similar_language_without_the_teaching_decision_is_not_evidence(query):
    from src.strategy.videos import search_videos

    assert not search_videos(query)


@pytest.mark.parametrize("question,expected_at", [
    ("昨天打錦標賽，按鈕位開池我守大盲，973 兩家都過。轉牌來 2，想複盤兩邊的強牌分布怎麼影響我先下注的決定？", 1073),
    ("昨天打錦標賽，按鈕位開池我守大盲，973 兩家都過。轉牌來 K，想複盤兩邊的強牌分布怎麼影響我先下注的決定？", 1942),
    ("昨晚打漸進賞金賽，短碼翻前推了，我能淘汰他，後面還有人沒動。我想弄懂這顆頭值多少籌碼，該怎麼算進底池賠率？", 549),
])
def test_the_right_clip_with_the_wrong_teaching_point_still_fails(question, expected_at):
    from src.strategy.videos import search_videos

    assert search_videos(question, limit=1)[0]["at_sec"] == expected_at
