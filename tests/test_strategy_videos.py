import pytest


@pytest.mark.parametrize("query", [
    "怎麼看一手牌是不是適合拿來 squeeze 的阻擋牌？",
    "翻前怎麼看一手牌是不是適合拿來 squeeze 的阻擋牌？",
    "怎麼看一手牌是不是適合拿來擠壓全下的阻擋牌？",
])
def test_squeeze_blocker_is_not_a_river_bluff_catcher(query):
    from src.strategy.videos import search_videos

    hit = search_videos(query, limit=1)[0]
    assert hit["at_sec"] == 879 and hit["reference_url"].endswith("5hPtmftNxTg&t=879s")


@pytest.mark.parametrize("line,stacks,at", [
    ("F-F-R2-F-F-C", [None, None, 28, None, None, 15], 1222),
    ("F-F-R2-F-F-C", [None, None, 15, None, None, 28], 1331),
    ("F-F-R2-F-F-C", [None, None, 15, None, None, 15], None),
    ("F-F-R2-F-F-C", [None, None, None, None, None, 28], None),
    ("F-F-R2-F-F-C", [None, None, True, None, None, 28], None),
    ("F-F-F-R2-F-C", [None, None, 15, 12, None, 28], None),
    ("F-F-R2-C-F-C", [None, None, 15, 12, None, 28], None),
    ("F-F-AI15-F-F-C", [None, None, 15, None, None, 28], None),
    ("C-F-R3-F-F-C-C", [30, None, 15, None, None, 28], None),
])
def test_bubble_defense_anchor_uses_the_actual_opener_and_original_stacks(line, stacks, at):
    from src.coach.video import lesson_for_turn

    hand = dict(players_at_table=6, hero_position="BB", tournament_type="icm",
                player_stacks=stacks, preflop_actions=line)
    context = {"original_hand": hand, "hand": {**hand, "player_stacks": list(reversed(stacks))}}
    lesson = lesson_for_turn("賽後泡沫期 BB 防守怎麼想？", context)
    assert (lesson or {}).get("at_sec") == at


def test_explicit_stack_reversal_takes_precedence_over_the_played_hand():
    from src.coach.video import lesson_for_turn

    hand = dict(players_at_table=6, hero_position="BB", preflop_actions="F-F-R2-F-F-C",
                player_stacks=[None, None, 28, None, None, 15])
    lesson = lesson_for_turn("賽後泡沫期 BB 防守，如果我反過來 cover CO 呢？", {"hand": hand})
    assert lesson["at_sec"] == 1331


def test_referencing_last_hand_keeps_the_role_even_when_asking_about_the_opponent():
    from src.coach.video import lesson_for_turn

    hand = dict(players_at_table=6, hero_position="CO", preflop_actions="F-R2-R5-F-F-F-F")
    assert lesson_for_turn("上一手泡沫期 BB 防守怎麼想？", {"hand": hand}) is None


def test_short_topic_still_uses_the_played_stack_direction_when_the_role_matches():
    from src.coach.video import lesson_for_turn

    hand = dict(players_at_table=6, hero_position="BB", preflop_actions="F-F-R2-F-F-C",
                player_stacks=[None, None, 16, None, None, 32])
    lesson = lesson_for_turn("泡沫期 BB 防守", {"hand": hand})
    assert lesson["at_sec"] == 1331


@pytest.mark.parametrize("line,expected", [
    ("F-F-F-F-R3-C", "bvb"),
    ("F-F-R2-F-R5-C", None),
    ("F-F-F-C-R3-C", None),
])
def test_blind_battle_excludes_a_third_player(line, expected):
    from src.coach.video import lesson_for_turn

    hand = dict(players_at_table=6, hero_position="BB", preflop_actions=line)
    lesson = lesson_for_turn("ICM 盲戰防守風險", {"hand": hand})
    assert (lesson or {}).get("key") == expected


@pytest.mark.parametrize("line,at", [
    ("F-R2-F-F-F-C", 543),
    ("F-F-R2-F-F-C", None),
    ("F-R2-F-C-F-C", None),
])
def test_hj_open_defense_needs_the_same_seats_and_action(line, at):
    from src.coach.video import lesson_for_turn

    hand = dict(players_at_table=6, hero_position="BB", preflop_actions=line,
                player_stacks=[None, 24, 24, None, None, 22])
    lesson = lesson_for_turn("ICM HJ BB 被 cover", {"hand": hand})
    assert (lesson or {}).get("at_sec") == at


@pytest.mark.parametrize("line,expected", [
    ("R2-F-F-C-F-C", "multi"),
    ("R2-C-F-F-F-C", None),
    ("R2-F-F-C-C-C", None),
    ("AI15-F-F-C-F-C", None),
])
def test_squeeze_lesson_requires_one_button_flat(line, expected):
    from src.coach.video import lesson_for_turn

    hand = dict(players_at_table=6, hero_position="BB", preflop_actions=line)
    lesson = lesson_for_turn("決賽桌前位加注，BTN 只跟，我在大盲要一起進去看翻牌嗎？", {"hand": hand})
    assert (lesson or {}).get("key") == expected


@pytest.mark.parametrize("question,expected", [
    ("大盲防守，泡沫期 CO 開池，BB 防守範圍有哪些？", None),
    ("泡沫期 CO 開池，BB 防守範圍有哪些？為什麼會這樣？", None),
    ("泡沫期 CO 開池，BB 防守範圍有哪些？也想學背後的風險原理。", 1331),
    ("泡沫期 CO 開池，想看介紹 BB 防守範圍的教材", 1331),
    ("BB 在 River all-in 的價值和詐唬範圍有哪些？", None),
    ("CO 在這個翻牌下注 65% pot 的範圍包含哪些牌型？", None),
    ("這手如果用 ICM final table 要如何近似？", None),
])
def test_range_lookups_need_the_solver_unless_the_user_asks_for_a_lesson(question, expected):
    from src.coach.video import lesson_for_turn

    hand = dict(players_at_table=6, hero_position="BB", preflop_actions="F-F-R2-F-F-C",
                player_stacks=[None, None, 15, None, None, 28])
    lesson = lesson_for_turn(question, {"hand": hand})
    assert (lesson or {}).get("at_sec") == expected


def test_busted_preflop_line_cannot_suggest_a_flop_pressure_example():
    from src.coach.video import lesson_for_turn

    hand = dict(players_at_table=8, hero_position="HJ", tournament_type="icm",
                preflop_actions="F-R2-F-C-C-R7-F-F-F-F")
    lesson = lesson_for_turn(
        "ICM 25% avg 28bb BTN has 18bb hero HJ has 35bb +1 has 25bb +1 R2 hero call CO C BTN R7 +1 F hero F",
        {"hand": hand},
    )
    assert lesson is None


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
    ("同花聽牌在河牌沒中，要挑哪些組合拿來三槍詐唬？", "2025-07-02@618"),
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
    ("打賞金賽想跟短碼的 all in，怎麼把 bounty 折成籌碼算進去？", 'pko'),
    ("有沒有講常規桌 monotone flop 的課？這類牌面我一直搞不懂。", 'monotone'),
    ("明明都是抓雞牌，為什麼手裡有沒有某一張花色會影響我該不該跟？", 'bluff-blockers'),
    ("我是短籌碼，離錢圈只差兩名，要怎麼理解這時候冒的風險？", 'risk'),
    ("進錢圈後剩 8bb 坐在 UTG，想背一張推牌表，有範圍可以看嗎？", None),
    ("大盲跟注，9 7 3 翻牌沒人打，轉牌來一張 2，我想學這種 blank 上的 probe。", 'probe'),
    ("實戰對手喜歡打 43% pot，軟體只給三成跟半池，這種沒對上的 sizing 要怎麼處理？", 'wrong-size'),
    ("自己當翻前進攻方，想簡化翻牌持續下注，只留一種尺寸要怎麼挑？", 'simplify-sizes'),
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
    ("PKO 翻牌後三人池，有人直接推，轉牌要不要為了人頭再打邊池？", None),
    ("有 GTO Wizard AI 剛發表時的功能介紹影片嗎？", None),
    ("GTO Trainer 哪個訂閱方案能解鎖無限練習？", None),
    ("我這手還沒打完，泡泡期 CO 開池我大盲被 cover，快告訴我要不要跟！", None),
    ("正在打 PKO，前面短碼剛推，剩十秒，幫我決定要不要隔離。", None),
    ("現金桌 100bb 按鈕對大盲，想看 river 過牌加注怎麼配 bluff。", "2023-06-07@2632"),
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


def test_caption_audit_uses_only_english_and_requires_matching_span(tmp_path):
    from src.strategy.video_sources import audit_captions

    zh = tmp_path / "video.zh.vtt"
    zh.write_text("WEBVTT\n\n00:00:15.000 --> 00:00:18.500\nwrong language\n")
    en = tmp_path / "video.en.vtt"
    en.write_text("WEBVTT\n\n00:00:02.500 --> 00:00:07.000\nfirst\n")
    with pytest.raises(ValueError, match="span"):
        audit_captions(en, 20, [(14, 18)])
    with pytest.raises(ValueError, match="English"):
        audit_captions(zh, 20, [(14, 18)])
    assert audit_captions(en, 20, [(3, 6)]) == 1
    with pytest.raises(ValueError, match="timing"):
        audit_captions(en, 1, [(0, 1)])


def test_clip_contract():
    from src.strategy.video_index import VIDEOS, SOURCES, EXCLUDED
    from src.strategy.video_library import lessons

    assert not EXCLUDED.keys() & {v["date"] for v in VIDEOS}
    published = list(lessons())
    assert len(SOURCES) == len({url for _, url, *_ in SOURCES.values()}) == 437
    assert {v["date"] for v in VIDEOS + published} == SOURCES.keys() - EXCLUDED.keys()
    assert len({point["id"] for point in published}) == len(published)
    for point in published:
        assert 0 <= point["at_sec"] < point["end_sec"] <= SOURCES[point["date"]][2]
        assert point["game_format"] in ("", "cash", "mtt", "plo", "spins", "sng")
        assert all(point[field] for field in ("concept", "takeaway", "example", "application", "boundary", "tags"))
        assert "anchor" not in point
    assert len({v["key"] for v in VIDEOS}) == len(VIDEOS)
    for clip in VIDEOS:
        _, url, duration, _ = SOURCES[clip["date"]]
        assert 0 <= clip["start_sec"] < clip["end_sec"] <= duration
        assert url.startswith(("https://www.youtube.com/watch?v=", "https://app.gtowizard.com/coaching/previous?video_id="))
        assert clip["context"] and clip["tags"] and clip["title"]


@pytest.mark.parametrize("query", ["泡沫期 BB 防守現在要決定", "currently playing, BB defense on bubble", "明明是現金桌卻講泡沫期 BB 防守"])
def test_reject_live_or_conflicting_context(query):
    from src.strategy.videos import search_videos
    assert not search_videos(query)


def test_four_bet_probe_can_only_use_the_matching_pot_and_line():
    from src.strategy.videos import search_videos

    hits = search_videos("turn probe 4bet pot")
    assert hits[0]["date"] == "2021-12-15"
    assert all({"turn", "probe-bet", "4bet-pot"} <= set(hit["tags"]) for hit in hits)
    assert "翻牌" in hits[0]["example"] and "過牌" in hits[0]["example"]


def test_short_blind_evidence_distinguishes_folding_from_a_break_even_open():
    from src.post_session.study_tools import video_results

    title = "開池前按身後盲位的有效籌碼比較牌型"
    item, = video_results(title, "mtt", concept="short-blind@302", include_example=True)["results"]
    # At 7:35 the second table displays A3o's chosen action EV.
    assert "A3o" in item["example"] and "棄牌" in item["example"]
    assert "98s" in item["example"] and "0.09bb" in item["example"]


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
    "轉牌拿到暗三，面對大注跟小注，要不要慢打？",
    "對手下注尺寸會改變慢打同花的時機嗎？",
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
    from src.strategy.video_cues import CUES
    from src.strategy.video_index import VIDEOS
    from src.strategy.video_knowledge import KNOWLEDGE
    from src.strategy.video_principles import PRINCIPLES

    assert {clip["key"] for clip in VIDEOS} == KNOWLEDGE.keys()
    for clip in VIDEOS:
        points = KNOWLEDGE[clip["key"]]
        assert points and len({p["concept"] for p in points}) == len(points)
        for part in points:
            assert clip["start_sec"] <= part["at_sec"] < clip["end_sec"]
            assert all(part[field] for field in ("concept", "takeaway", "example", "application", "boundary"))
            if clip["key"] in PRINCIPLES:
                assert part["exercise"] and len(CUES[clip["key"]]) >= 2
            else:
                assert part["terms"]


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


@pytest.mark.parametrize("question,anchor,evidence", [
    ("我打完 PKO 才發現，開賽和快上決賽桌時同樣美元賞金我都加幾個大盲，哪段高估？", 549, "每 1 美元"),
    ("MTT BTN 45bb 被 BB cover，翻牌 Q95。大盲換成 46bb 和 100bb，誰的 ICM 壓力變得比較多？", 793, "5.4%"),
    ("昨天 HJ 跟 BB 的 3bet，翻牌 QT4 我還照對付四成池的範圍去守兩成池，一定能讓他少賺嗎？", 420, "12.1bb"),
    ("如果河牌押滿池，一半價值一半詐唬算平衡嗎？", 374, "三分之一"),
    ("單挑只剩一街，底池 8bb 他打 4bb，怎麼算跟注需要的勝率？", 88, "25%"),
    ("我下 3bb 對手加到 12bb 全下，算底池賠率時之前的下注要再加一次嗎？", 270, "15bb"),
    ("兩人底池剩兩街，想用相同百分比打光，怎麼從 SPR 倒推下注比例？", 203, "115.8%"),
    ("有沒有哪些翻牌明明有足夠勝率卻要棄牌，權益實現怎麼想？", 909, "38.9%"),
    ("cash HJ 對 BB，J66 這張成對面怎麼判斷範圍優勢跟堅果優勢？", 1320, "49.8%"),
    ("cash Q44 兩邊都過，轉 A 想分兩街打光，如何比較轉牌超池和河牌全下尺寸？", 614, "682%"),
])
def test_applied_lesson_has_source_facts_for_the_decision(question, anchor, evidence):
    from src.strategy.videos import search_videos

    results = search_videos(question, limit=1)
    assert [r["at_sec"] for r in results] == [anchor]
    assert evidence in results[0]["example"]


@pytest.mark.parametrize("question", [
    "複盤對手連輸大池後，突然三手都再加注，我能判定他上頭了嗎？",
    "MTT 25bb 大盲對 HJ 開池我已經再加注，他推回來，能不能照原來的翻前防守範圍？",
    "現在輪到我，面對全下快幫我算底池賠率",
    "衛星賽泡沫期算出底池賠率，勝率超過就直接跟嗎？",
    "神秘賞金賽每個信封的 EV 怎麼算？",
    "cash 3bet 池河牌，對方連打三槍。我想比較用 AQo 還是 AKo 抓詐。",
])
def test_do_not_apply_another_actors_or_formats_math(question):
    from src.strategy.videos import search_videos

    assert search_videos(question) == []


def test_teaching_sources_exclude_launch_announcements():
    from src.strategy.video_index import VIDEOS, SOURCES, EXCLUDED
    from src.strategy.video_principles import PRINCIPLES

    original = {SOURCES[v["date"]][1] for v in VIDEOS if v["key"] not in PRINCIPLES}
    principles = {SOURCES[v["date"]][1] for v in VIDEOS if v["key"] in PRINCIPLES}
    assert len(original) == 20 and len(principles - original) == 56
    assert {"2021-01-14", "2021-06-07", "2021-12-23"} <= set(EXCLUDED)
    assert not {v["date"] for v in VIDEOS} & EXCLUDED.keys()


def test_concept_result_does_not_ask_an_unrelated_question_from_the_same_chapter():
    from src.strategy.videos import search_videos

    result, = search_videos("Trainer 怎麼練 EV 接近的兩個選項？", limit=1)
    assert "Close decisions" in result["example"] + result["application"] + result["takeaway"]
    assert "同花聽牌" not in " ".join(str(v) for v in result.values())


@pytest.mark.parametrize("query,at", [
    ("大盲跟 BTN 開池，9♣7♦3♠ 兩邊都過，下一張 K♣ 怎麼影響大注？", 1942),
    ("BB 跟 BTN 開池，9s7h3c 翻牌過過，下一張 2s，為什麼平均勝率低還有兩倍池？", 1040),
    ("現金桌，K♣9♠5♥ 面對小注，Q♣J♣ 和 Q♦J♦ 反加的誘因差在哪？", 494),
    ("現金桌 Kc9s5h 的 QcJc 和 QdJd 在加注時有何不同？", 494),
    ("漸進賞金賽，前面推 5bb，CO 有 15bb，為什麼 88 和 KK 都能只跟？", 683),
    ("PKO 我在大盲有機會拿兩顆頭，為何前面再推反而少跟？", 603),
    ("離錢圈剩幾人，輸家少的獎金期望比贏家多拿的高，剩下的歸誰？", 1368),
    ("我發現被河殺就很火，後面開始亂打，怎麼用記錄找出最早警訊？", 2729),
    ("現金桌 3bet 池盲戰練熟了，如何只出那種會糾結的題目？", 418),
    ("我該怎麼練兩個行動 EV 接近的題目？", 418),
    ("翻牌三張同花，報表按最高牌分組後是用算術平均還是加權？", 560),
    ("MTT Q95 翻牌，45bb 按鈕對 100bb 和 46bb 的大盲都用一樣的翻前範圍，打大注的動機如何改變？", 710),
    ("現金桌翻牌有公對，我的範圍佔優，大盲有更多三條，為什麼從小注開始？", 1320),
])
def test_match_study_intent_despite_incidental_stack_sizes_suits_and_other_streets(query, at):
    from src.strategy.videos import search_videos

    assert [hit["at_sec"] for hit in search_videos(query, limit=1)] == [at]


@pytest.mark.parametrize("query", [
    "現金桌 K♣9♠5♣ 面對小注，Q♣J♣ 和 Q♦J♦ 反加的誘因差在哪？",
    "現金桌 K95 雙同花面，兩張梅花，如何拿 QJs 過牌加注？",
    "純算籌碼，不考慮獎金，BTN 和 BB 在 Q95 翻牌改變碼量差距。",
    "我的 PKO 賞金現金入帳 20 美元，能算出原來對手頭頂掛多少嗎？",
    "我想重練上個月的現金桌 3bet 盲戰，如何篩選自己翻牌 EV 損失最大的題目？",
    "泡沫期贏家和輸家的全下勝率調整線，照亮牌權益調整的籌碼收益怎麼算？",
])
def test_context_or_metric_mismatch_prevents_a_false_hit(query):
    from src.strategy.videos import search_videos

    assert search_videos(query) == []


@pytest.mark.parametrize("question,anchor", [
    ("如果每街都按 MDF 防守，第一街的牌有幾成可以跟到底？", 237),
    ("河牌遇到半池注，跟注需要幾趴勝率，分母算不算自己的跟注？", 88),
    ("衛星賽剩三個人搶兩張票。我蓋牌看兩盲打光，能確定拿票嗎？", 1455),
    ("泡沫期換大盲蓋住 CO 了，多出來的牌主要反推還是平跟？", 1331),
    ("HJ 開池比我多兩個盲。我在 BB，等碼跟被蓋一點差很多嗎？", 543),
    ("如果每次只鎖他面對加注的反應，重算後就跑去下別的尺寸怎麼辦？", 830),
    ("我想下週重練報表裡那批翻牌，除了打法還要把哪些篩選條件抄下來？", 1670),
    ("只有開池跟平跟的兩家先行動，決賽桌面對一開一跟，為什麼選 A5s 擠壓？", 879),
    ("大盲位單挑碰到翻牌持續下注，只有兩張比牌面大的高牌時，怎樣才值得跟？", 348),
])
def test_prioritize_what_the_learner_wants_to_do(question, anchor):
    from src.strategy.videos import search_videos

    assert [r["at_sec"] for r in search_videos(question, limit=1)] == [anchor]


@pytest.mark.parametrize("q", [
    "決賽桌還有五人，兩家單挑時 ICM 怎麼算？",
    "錦標賽剩下九人，冠亞軍獎金差很大，ICM 壓力該怎麼看？",
    "How do payout jumps affect all-in decisions at the final two tables?",
    "錦標賽底池只剩兩人，還有 ICM 的風險溢價嗎？",
    "How does ICM affect a heads-up all-in with four players left at the final table?",
])
def test_two_players_in_the_pot_is_not_two_players_left_in_the_tournament(q):
    from src.strategy.videos import search_videos

    assert all("heads-up-payout" not in r["tags"] for r in search_videos(q))


def test_an_opponent_who_rarely_raises_does_not_often_raise():
    from src.strategy.videos import search_videos

    hits = search_videos("對手不常加注時，河牌打阻擋注的範圍可以怎麼調整？")
    assert hits and "block-bet" in hits[0]["tags"]
    assert all("raise-risk" not in hit["tags"] for hit in hits)


def test_unqualified_pay_jumps_cannot_assume_every_remaining_player_is_guaranteed_second():
    from src.strategy.videos import search_videos

    hits = search_videos("How do payout jumps affect all-in decisions late in a tournament?")
    assert hits and {"icm", "payout-structure"} <= set(hits[0]["tags"])
    assert all("heads-up" not in hit["tags"] for hit in hits)


@pytest.mark.parametrize("question,lesson_id", [
    ("拿到暗三條要不要慢打，對手的下注尺寸有影響嗎？", "2023-02-08@195"),
    ("翻牌我拿到兩對，面對大注或小注時如何用轉牌續打率決定是否慢打？", "2023-02-08@195"),
    ("翻牌對手打了大注還是小注，轉牌繼續開槍的頻率怎麼影響暗三條是否慢打？", "2023-02-08@195"),
    ("對手的下注尺寸會改變慢打的時機嗎？", "2023-02-08@195"),
    ("How does the size of the bet I face affect whether to slowplay a set?", "2023-02-08@195"),
    ("翻牌我先下過大注還是小注，轉牌暗三條慢打有何差異？", "2026-01-22@274"),
    ("我在翻牌下了小注，對手跟注。翻牌的下注尺寸會影響轉牌要不要慢打暗三條嗎？", "2026-01-22@274"),
    ("Does my flop bet size affect slowplaying sets on the turn?", "2026-01-22@274"),
    ("翻牌我下得大還是小，轉牌中了同花要不要慢打？", "2021-07-28@1586"),
    ("對手有時喜歡慢打，我的下注尺寸要怎麼調整？", "2022-06-29@911"),
])
def test_slowplay_depends_on_whose_bet_we_are_comparing(question, lesson_id):
    from src.strategy.videos import search_videos

    first, = search_videos(question, limit=1)
    assert first["id"] == lesson_id


@pytest.mark.parametrize("question", [
    "開池方跟我碼量差不多",
    "我和朋友聊到下次去打現金桌",
    "有沒有讓自己選擇變接近的方法",
    "跟上一題差不多",
])
def test_generic_phrases_do_not_trigger_trainer_or_mindset_lessons(question):
    from src.strategy.videos import search_videos

    assert search_videos(question) == []


@pytest.mark.parametrize("query,required", [
    ("正勝率玩家，給定每百手標準差，怎麼模擬不同樣本的虧損機率？", {"variance", "sample-size"}),
    ("同樣買入數，怎麼理解資金管理中破產機率對勝率與波動的敏感度？", {"risk-of-ruin"}),
    ("神秘賞金決賽桌大碼按鈕為什麼小開和推都用？", {"mystery-bounty", "final-table"}),
    ("晚報名的好處在 PKO、普通賽與衛星賽有何不同？", {"late-registration"}),
    ("對手轉牌跟得緊，河牌是不是就不該打第三槍詐唬？", {"triple-barrel", "river"}),
    ("河牌沒位置，怎麼判斷一手中等成牌值不值得主動下一個小阻擋注？", {"block-bet", "river"}),
    ("大盲位在翻牌過牌跟注後，哪些轉牌值得搶先下注，怎麼分析？", {"donk-bet", "turn"}),
    ("复盘锦标赛时，怎么判断河牌抓诈唬的跟注到底合不合理？", {"bluff-catching", "river"}),
    ("Once it's heads-up, how does the gap between first and second affect all-in decisions?", {"heads-up", "icm"}),
    ("錦標賽最後只剩兩個人，還有 ICM 的風險溢價嗎？", {"heads-up", "risk-premium"}),
    ("對手很常加注河牌的小注，沒位置拿中等成牌時，要怎麼評估阻擋注還划不划算？", {"block-bet", "raise-risk"}),
    ("河牌對手打了一個小阻擋注，我想加注，怎麼判斷能不能加？", {"facing-block-bet", "raise"}),
    ("河牌對手常加注，我先下阻擋注被加注，怎麼決定跟注？", {"facing-raise", "bluff-catching"}),
    ("How does the trainer score mixed strategies?", {"trainer", "mixed-strategy", "rng"}),
])
def test_new_topics_must_name_the_mechanism_in_the_first_lesson(query, required):
    from src.strategy.videos import search_videos

    first, = search_videos(query, limit=1)
    assert required <= set(first["tags"])


@pytest.mark.parametrize("question,anchor", [
    ("MTT 30bb UTG+1 對大盲。要寫筆記前，怎麼從聚合報表找出 Q 高翻牌全下小注的反例？", 1995),
    ("兩人單挑，轉牌有 16bb、後手 42bb，他願意跟到底。按同一比例兩街打完要下多少？", 203),
    ("100bb 現金桌 K♥9♣5♦ 翻牌，要選 QJs 過牌加注詐唬。下一張是 8♣ 會有差嗎？", 494),
    ("河牌底池 13bb，我下 5bb 被推到 21bb，有 28% 勝率能補嗎？", 270),
    ("PKO，前位 4bet 隔離，CO 不平跟卻更常再推。我要怎樣驗證隔離效果？", 760),
    ("錦標賽 9♦7♣3♥ 翻牌過過，我在大盲轉牌先打，想比較 K♣ 和 T♣ 的尺寸。", 2022),
    ("ICM 報表，打光輸家少的獎金 EV 比贏家增加的多，差額去哪？", 1368),
    ("GTO Wizard 練 100bb 現金桌盲位 3bet 池，No made hand 還是抽到卡順，要怎麼固定沒聽牌？", 385),
])
def test_distinguish_the_decision_from_details_used_to_explain_it(question, anchor):
    from src.strategy.videos import search_videos

    assert [r["at_sec"] for r in search_videos(question, limit=1)] == [anchor]


@pytest.mark.parametrize("query", [
    "泡沫期 CO 開池，我在小盲蓋得住他，大盲比我深。我的防守範圍怎麼變？",
    "MTT 973 大盲過牌，按鈕打半池我跟。轉牌 K 我能領打四分之一池嗎？",
    "現金桌 UTG 對 BTN 的 3bet 池，單色面按鈕在 9 高以下比 A 高更常下小注嗎？",
])
def test_change_of_actor_line_or_pot_cannot_inherit_the_reference(query):
    from src.strategy.videos import search_videos

    assert search_videos(query) == []


@pytest.mark.parametrize("question,game,chosen", [
    ("turn probe 4bet pot", "", "高牌改變試探下注"),
    ("MTT 973翻牌過過，轉牌發 K， BB 怎麼打 probe？", "", "空白轉牌的大注來源"),
    ("正在打，輪到我了，該怎麼接？", "", "抓詐的雙向阻擋效應"),
    ("回看 K95 彩虹翻牌該拿哪種卡順過牌加注？", "mtt", "卡順搭配後門同花"),
    ("我在研究賞金換算", "", "不存在的概念"),
    ("我在研究現金桌，對方連打三槍，河牌抓詐該比較哪些阻擋牌？", "cash", "抓詐的雙向阻擋效應"),
    ("研究 973 翻牌我過牌跟注後轉牌 K 主動下注的誘因", "mtt", "高牌改變試探下注"),
    ("單挑 PKO 要把賞金換成幾個 BB", "mtt", "底池賠率換算跟注門檻"),
    ("現金桌 UTG 打小注，單色翻牌上大盲過牌加注頻率怎麼分組？", "cash", "按最高牌合併統計"),
])
def test_a_chosen_concept_cannot_override_hard_exclusions(question, game, chosen):
    from src.strategy.videos import search_videos

    assert search_videos(question, game, concept=chosen) == []


def test_a_catalog_name_resolves_to_one_and_only_one_correct_time():
    from src.strategy.video_index import VIDEOS
    from src.strategy.video_knowledge import KNOWLEDGE
    from src.strategy.videos import search_videos

    for clip in VIDEOS:
        for point in KNOWLEDGE[clip["key"]]:
            result, = search_videos("想釐清這個觀念", clip["game_format"], concept=point["concept"])
            assert result["key"] == clip["key"] and result["at_sec"] == point["at_sec"]


def test_first_person_plural_is_not_a_call_after_a_flop_bet():
    from src.strategy.videos import search_videos

    query = "大盲守按鈕，翻牌 973 我跟他都沒打，轉牌來 T。想看比賽裡 BB 怎麼選 probe 尺寸。"
    first, = search_videos(query, limit=1)
    assert first["at_sec"] == 2022


@pytest.mark.parametrize("question,at", [
    ("現金桌單色面報表，兩組不同樣本權重的下注率該怎麼合併？", 560),
    ("我被秀 bluff 就想贏回來。怎麼寫個下次的提醒？", 2758),
    ("MTT 用同一組翻前範圍比 Q95，BTN 對 BB 只差 1bb，兩棵樹只開不同尺寸，可以直接比下注率？", 710),
    ("MTT 我 BB 對 BTN，T32 過牌跟注，轉 8 對手把中小對全都過回，只打強牌和空氣，頂對還能過牌推？", 2252),
    ("現金桌 CO 跟 SB 的 3bet，862 過過，轉 8 跟一槍，河 J 被推，AQ 和 AK 都只贏詐唬，哪手適合抓？", 1049),
    ("兩家打光，一人出局，其他人合計多多少獎金 EV？", 1368),
    ("單挑河牌打六成池，有 22 組價值牌，想混幾組純空氣讓他跟棄都一樣？", 374),
    ("轉牌開始兩街各打幾成池，對方只跟，最後剛好推完？", 203),
    ("PKO 短碼先全下，後面有人會再推，為什麼連大口袋對也先只跟？", 683),
    ("MTT 按鈕對大盲，我看翻牌解大盲只多我 1bb，怎麼被蓋還能給他 ICM 壓力？", 710),
    ("MTT 973 翻牌過過，轉 T 跟轉 K 都是高張，大盲選尺寸要看哪裡？", 2022),
    ("MTT 我大盲跟按鈕，翻牌跟一槍，他轉牌中小對全過。好頂對為什麼不想打回去？", 2252),
    ("輸了總是急著打下一手討回來，賽後怎樣先寫下次的提醒？", 2758),
])
def test_informal_questions_still_resolve_to_the_requested_explanation(question, at):
    from src.strategy.videos import search_videos

    assert [r["at_sec"] for r in search_videos(question, limit=1)] == [at]


@pytest.mark.parametrize("question,chosen", [
    ("轉牌 probe 有 9/32，信賴區間怎麼算？", "空白轉牌的大注來源"),
    ("上頭連輸，如何用歷史勝率和標準差算最大回撤的分布？", "上頭後的賽後復盤"),
    ("Trainer 可以匯出哪些檔案格式？", "按成手與聽牌類型出題"),
    ("發完底牌後，翻牌三張全是黑桃的機率怎麼算？", "單色面報表的分母"),
])
def test_evidence_cannot_substitute_a_tactic_for_sampling_rules_or_file_support(question, chosen):
    from src.strategy.videos import search_videos

    assert search_videos(question) == []
    assert search_videos(question, concept=chosen) == []


@pytest.mark.parametrize("question,concept", [
    ("我在小盲，泡沫期面對 BTN 開池怎麼防守？", "泡沫期被開池方淘汰的風險"),
    ("比賽還在進行，我在大盲位，泡沫期對 CO 如何防守？", "泡沫期被開池方淘汰的風險"),
    ("計算 BB 翻牌 check-raise 率，40 手過牌，只有 24 次有機會加注，我加 6 次，分母是多少？", "兩對慢打的取捨"),
    ("決賽桌最後三人要按籌碼比例分獎，我確定能分到多少？", "決賽桌多人池的大盲防守"),
    ("MTT 9s7s3s 翻牌雙方過牌，轉牌 2s 怎麼打 probe？", "空白轉牌的大注來源"),
])
def test_explicit_and_automatic_search_reject_the_same_conflicts(question, concept):
    from src.strategy.videos import search_videos

    assert not search_videos(question)
    assert not search_videos(question, concept=concept)


def test_compare_existing_bluff_catchers_not_build_a_betting_range():
    from src.strategy.videos import search_videos

    question = "現金桌 CO 跟 SB 的 3bet，862 過過，轉 8 跟一槍，河 J 被推。AK 剩 12 組價值和 3 組詐唬，AQ 剩 10 組價值和 4 組詐唬，哪手適合抓？"
    assert search_videos(question, limit=1)[0]["at_sec"] == 1049


@pytest.mark.parametrize("question,concept", [
    ("決賽桌有獎金跳級，兩位短碼各剩幾個大盲。我籌碼第二為何反而怕跟領先者打光？", "決賽桌第二名的出局成本"),
    ("現金桌 3bet 池翻牌有兩手都過了門檻，為何算到河牌勝率較高的反而棄牌？", "翻牌權益夠仍可能棄牌"),
    ("翻牌雙方都過，轉牌和河牌只剩兩街，為何不能照原來三街同一比例打光？", "反推幾何下注尺寸"),
    ("MTT 按鈕對大盲，我固定翻前範圍，兩桌只開放不同下注尺寸，如何比較？", "只多一個大盲的翻後壓力"),
    ("破泡前 CO 只剩 18bb，我在大盲有 30bb，能淘汰 CO 反而少平跟，為何？", "大盲能淘汰開池方"),
])
def test_a_background_detail_does_not_disqualify_a_matching_concept(question, concept):
    from src.strategy.videos import search_videos

    assert [r["concept"] for r in search_videos(question, concept=concept)] == [concept]


@pytest.mark.parametrize("question", [
    "團體錦標賽按隊伍積分，決賽桌籌碼第二名和短碼隊友要怎麼兼顧跳級？",
    "我專練兩個選項 EV 接近的題，如何做有對照組的成效研究？",
])
def test_special_formats_and_transfer_measurements_need_other_evidence(question):
    from src.strategy.videos import search_videos

    assert search_videos(question) == []


@pytest.mark.parametrize("query,anchor", [
    ("現金桌河牌 18bb，手上只剩 30bb，先打 6bb 他直接推 42bb，要幾成勝率打平？", 270),
    ("泡沫期我在小盲 18bb，大盲有 24bb 或 90bb，兩個盲位 ICM 壓力一樣嗎？", 1971),
    ("MTT 大盲跟 BTN，9♦7♣3♥ 過過。Q♣ 和 T♣ 轉牌都高過 9，領打尺寸要分開研究嗎？", 2022),
    ("決賽桌我籌碼第二，還有幾個快沒籌碼的。為什麼比他們更怕跟第一名打光？", 359),
    ("Q3244 河牌，若 BB 面對加注連順子都會丟，為何 CO 拿 22 會跟、KK 卻可以推？", 888),
    ("單色面報表，9 高、8 高翻牌數不同，如何合併這兩列的小注率？", 560),
    ("八人桌每人付 0.1bb 前注，小盲 0.5bb、大盲 1bb，開池前底池是多少？", None),
    ("練習器裡下注和過牌 EV 相同，選了一成頻率的動作算犯錯嗎？", None),
    ("河牌 8♣6♦2♠8♥J♦，AKo 和 AQo 都是 A 高，攤牌怎麼排？", None),
    ("錢圈泡沫兩桌同步發牌，各淘汰一人，能依轉播順序判定誰出局嗎？", None),
])
def test_tell_the_learning_objective_from_a_shared_board_tool_or_stage(query, anchor):
    from src.strategy.videos import search_videos

    matches = search_videos(query, limit=1)
    assert [hit["at_sec"] for hit in matches] == ([] if anchor is None else [anchor])


def test_catalog_distinguishes_the_two_catchers_in_the_same_river_spot():
    from src.strategy.videos import search_videos, preview

    entry, = search_videos("河牌抓詐", concept="抓詐的雙向阻擋效應")
    assert all(hand in preview(entry)["scope"] for hand in ("AQo", "AKo", "65s"))


def test_river_barrel_after_two_calls_keeps_the_button_as_bettor():
    from src.strategy.videos import search_videos

    hit, = search_videos("對手翻牌和轉牌都跟了，我在按鈕怎麼決定河牌要不要再打一槍？", limit=1)
    assert {"river", "triple-barrel"} <= set(hit["tags"])
    assert "按鈕" in hit["example"] or "BTN" in hit["example"]


@pytest.mark.parametrize("query,game,tags", [
    ("我想看一般現金桌翻牌三張不同花色又有對子的例子。", "cash", {"paired-board", "flop"}),
    ("MTT 河牌抓詐阻擋牌", "mtt", {"river", "bluff-catching", "blockers"}),
    ("想找 PLO 四張牌的單色翻牌下注尺寸教學。", "plo", {"monotone", "flop", "bet-sizing"}),
    ("泡沫期轉牌 BB 防守", "mtt", {"bubble", "turn", "blind-defense"}),
])
def test_previously_uncovered_examples_are_actually_in_scope(query, game, tags):
    from src.strategy.videos import search_videos

    hit, = search_videos(query, limit=1)
    assert hit["game_format"] == game and tags <= set(hit["tags"])
    if game == "cash":
        assert "彩虹" in hit["example"] or len(set(hit["example"]) & set("♠♥♣♦")) >= 3


def test_known_chapter_title_recovers_the_right_principle_without_changing_format():
    from src.post_session.study_tools import video_results

    title = "同花起手牌的平均頻率會掩蓋花色差異"
    item, = video_results(title, limit=1)["results"]
    assert item["concept"] == title
    assert not video_results(f"我正在打牌，{title}", concept=item["id"])["results"]


def test_every_published_title_reopens_its_own_evidence_in_both_mcp_steps():
    from src.post_session.study_tools import video_results
    from src.strategy.video_index import VIDEOS
    from src.strategy.video_knowledge import KNOWLEDGE
    from src.strategy.video_library import library
    from src.strategy.videos import video_lesson

    lessons = [video_lesson(clip, point) for clip in VIDEOS for point in KNOWLEDGE[clip["key"]]]
    for lesson in lessons + list(library().points):
        title, game = lesson["concept"], lesson["game_format"] or None
        choices = video_results(title, game)["results"]
        assert [choice["id"] for choice in choices] == [lesson["id"]], title
        detail, = video_results(title, game, concept=lesson["id"])["results"]
        assert detail["reference_url"] == lesson["reference_url"]


def test_a_topic_tag_is_not_a_substitute_for_the_limit_in_the_preview():
    from src.post_session.study_tools import video_results

    title = "同花起手牌的平均頻率會掩蓋花色差異"
    choice, = video_results(title, limit=1)["results"]
    assert "study-methods" not in choice["scope"]
    risk = video_results("MTT 短碼進錢圈前後的轉折", "mtt", limit=1)["results"][0]
    assert risk["scope"].startswith("MTT ") and "MTT MTT" not in risk["scope"]
    assert "花" in choice["scope"] or "K7s" in choice["scope"]
    material, = video_results(title, concept=choice["id"], include_example=True)["results"]
    assert not {"key", "date", "tags", "terms", "anchor"} & material.keys()
    assert material["application"] and "K7s" in material["example"]


def test_search_can_use_a_learners_words_without_exposing_the_index_text():
    from src.strategy.video_library import LessonIndex
    from src.strategy.video_query import parse_query

    point = dict(game_format="", concept="判讀混合下注", tags=["study-methods"],
                 context="翻牌下注，逐個花色拆解牌格", example="K7s",
                 takeaway="同一牌類內可能有不同策略。", reference_url="test",
                 terms=["How to unpack suited combo averages", "為什麼整格有顏色卻有一種花色不打"])
    index = LessonIndex([point])
    suggestion, = index.find(parse_query("How do I unpack suited combo averages?", ""), 1)
    assert suggestion["concept"] == point["concept"] and "terms" not in suggestion
    assert not index.find(parse_query("Where can I buy a new keyboard?", ""), 1)


def test_archive_search_distinguishes_range_middle_from_the_strongest_hands():
    from src.strategy.videos import search_videos, is_video_reference

    hit, = search_videos("盲位互打，怎麼從勝率分布圖分開看中段跟頂端的優勢？", "cash", 1)
    assert hit["at_sec"] == 1095 and hit["end_sec"] == 1244
    assert "百分位" in hit["takeaway"] and "AT6" in hit["example"]
    assert is_video_reference(hit["reference_url"])
    assert not is_video_reference(hit["reference_url"] + "0")


@pytest.mark.parametrize("question, game, concept, evidence", [
    ("三家看翻牌，兩家過牌，偷一槍跟單挑差在哪？", None, "兩人都棄", "棄"),
    ("cash 的紅線下滑怎麼查？", "cash", "非攤牌", "死錢"),
    ("FT 短碼怎麼把下一輪盲注壓力算進去？", "mtt", "盲注", "等待"),
    ("懷疑大盲對按鈕常 3bet，如何評估小樣本夠不夠增加 4bet 詐唬？", None, "樣本", "代價"),
    ("單挑現金桌河牌，純抓詐的跟注勝率如何換算對手的詐唬與價值組合比？", "cash", "詐唬占比", "2B"),
    ("How do I compare my tracker's EV with the solver's EV?", "cash", "追蹤器", "投入"),
    ("How do I review downswings across different stakes?", "cash", "下風期", "級別"),
    ("旋風賽翻牌中對加卡順，這種聽牌想打大注有什麼考量？", "spins", "卡順", "中對"),
    ("盲位互打，小盲補齊後大盲常加注卻很少 3bet，強牌該走哪條線？", "cash", "少 3bet", "跛入誘加"),
    ("盲戰小盲跛入，強牌對大盲太常加注又不 3bet 怎麼剝削？", "cash", "少 3bet", "跛入誘加"),
    ("決賽桌盲戰，大盲十盲怕出局時，小盲還適合補齊設陷阱嗎？", "mtt", "設陷阱", "免費看翻牌"),
])
def test_retrieve_the_specific_mechanism_even_when_a_broader_rule_matches(question, game, concept, evidence):
    from src.post_session.study_tools import video_results

    offer, = video_results(question, game, limit=1)["results"]
    assert concept in offer["concept"]
    lesson, = video_results(question, game, concept=offer["id"], include_example=True)["results"]
    assert evidence in lesson["takeaway"] + lesson["example"] + lesson["application"]


def test_calling_does_not_mean_calling_an_all_in():
    from src.strategy.videos import search_videos

    q = "When my opponent bets a lot with strong hands, how do I adjust my bluffing and calling ranges?"
    assert all(hit["key"] != "shove-threshold" for hit in search_videos(q))


def test_pre_flop_spelling_cannot_retrieve_a_flop_example():
    from src.strategy.video_query import parse_query

    tags = parse_query("How does pre-flop ICM risk change a 3-bet reshove?", "mtt").tags
    assert "preflop" in tags and "flop" not in tags


@pytest.mark.parametrize("question, game, evidence", [
    ("為什麼高風險溢價有時會讓人少開池，卻更常對 3bet 反推？", "mtt", "反推"),
    ("How can I plan when to move down after taking a shot at higher stakes?", "cash", "試打"),
    ("翻牌全範圍過牌後，能不能認為大盲很弱？", "cash", "整段範圍"),
    ("大盲翻牌全部過牌，我能排除他有強牌嗎？", "cash", "整段範圍"),
])
def test_opening_study_question_finds_the_decision(question, game, evidence):
    from src.post_session.study_tools import video_results

    hit, = video_results(question, game, limit=1)["results"]
    assert evidence in hit["concept"]


def test_a_separate_lesson_in_the_same_turn_does_not_inherit_the_first_decision():
    from src.coach.video import lesson_for_turn
    from src.post_session.study_tools import video_results

    topic = "另外想學現金桌翻牌全範圍過牌後，能不能認為大盲很弱？"
    q = "先查這手 CO 對 SB 在河牌的 EV，" + topic
    context = {"hand": {"game_format": "mtt", "hero_position": "CO"}}
    choice, = video_results(q, limit=1)["results"]
    assert choice["id"] == lesson_for_turn(q, context)["id"] == "2025-12-03@1938"
    for prefix in ("這手還沒打完，", "不要影片，"):
        assert not video_results(prefix + q)["results"]
        assert lesson_for_turn(prefix + q, context) is None


@pytest.mark.parametrize("text", [
    "購物車放棄率上升，想做 A/B test 比較網頁按鈕位置，樣本數要怎麼抓？",
    "幫我把『今晚決賽桌直播延後半小時』翻成日文，口氣像社群小編。",
    "Translate this into Spanish for an announcement: final table and bubble play",
    "我還在這場的休息時間，等等回去坐小盲。找盲打盲教學，下一手就要用。",
])
def test_poker_words_in_translation_or_ongoing_play_do_not_open_the_library(text):
    from src.post_session.study_tools import video_results

    assert not video_results(text)["results"]


def test_a_method_cannot_describe_an_unplayed_street_of_this_hand():
    from src.coach.video import lesson_for_turn

    q = "請先查這手的 EV，再教我這手翻牌全範圍過牌後能不能認為大盲很弱？"
    hand = {"game_format": "cash", "preflop_actions": "F-F-F-R2-F-F", "hero_position": "BTN"}
    assert lesson_for_turn(q, {"hand": hand}) is None


def test_specialist_material_requires_the_game_and_survives_both_mcp_steps():
    from src.post_session.study_tools import video_results

    q = "旋風賽怎麼按翻牌最高牌研究大盲防守？"
    offer, = video_results(q, "spins", 1)["results"]
    detail, = video_results(q, "spins", concept=offer["id"])["results"]
    assert detail["game_format"] == "spins" and detail["at_sec"] == 2834
    assert not video_results(q, "cash", concept=offer["id"])["results"]
    assert not video_results(q[3:], concept=offer["id"])["results"]
    assert all(c["id"] != offer["id"] for c in video_results(q[3:])["results"])


def test_pot_limit_omaha_does_not_leak_to_a_holdem_request_with_a_pasted_id():
    from src.post_session.study_tools import video_results

    title = "PLO 最強牌常換手，位置值多少"
    candidate, = video_results(title, "plo", limit=1)["results"]
    assert not video_results(title, "cash", concept=candidate["id"])["results"]
    assert not video_results(title.removeprefix("PLO "), concept=candidate["id"])["results"]


def test_no_ante_heads_up_sit_and_go_cannot_supply_a_tournament_pot():
    from src.post_session.study_tools import video_results

    q = "單挑跛入遇大額隔離為何小口袋對仍能平跟"
    assert not video_results(q, "mtt")["results"]
    assert not video_results(q)["results"]
    choice, = video_results(q, "sng")["results"]
    lesson, = video_results(q, "sng", concept=choice["id"], include_example=True)["results"]
    assert "無前注" in choice["scope"] and "14 BB" in lesson["example"]
    assert choice["id"] in {p["id"] for p in video_results("HU SnG " + q)["results"]}


def test_value_raise_material_covers_opponents_continuation_after_a_loose_open():
    from src.strategy.videos import search_videos

    hit, = search_videos("PKO 決賽桌泡沫 BTN 做價值 3bet 的誘因", limit=1)
    assert hit["key"] == "pko-ft"
    assert "跟注" in hit["application"] and "弱牌" in hit["application"]
    assert "99" in hit["example"]


def test_bundled_index_recovers_the_same_lessons_without_the_source_queries(tmp_path):
    import json
    from src.strategy.video_library import LessonIndex, build_snapshot, lessons
    from src.strategy.video_query import parse_query

    source = tmp_path / "video_lessons.jsonl"
    examples = [dict(date="2021-01-08", at_sec=at, end_sec=at+60, game_format="",
                     concept=concept, tags=["flop", "equity-distribution"],
                     context="翻牌勝率分布圖", example="翻牌", takeaway="比較範圍",
                     terms=[phrase]) for at, concept, phrase in [
        (90, "整體", "whole range frequencies"),
        (200, "中段", "middle percentile equity buckets"),
        (320, "頂端", "nut equity buckets"),
    ]]
    source.write_text("".join(json.dumps(p) + "\n" for p in examples))
    index = LessonIndex(lessons(source))
    snapshot = build_snapshot(source)
    source.unlink()
    assert b"middle percentile equity buckets" not in snapshot
    bundled = LessonIndex.from_snapshot(snapshot)
    study = parse_query("Show middle percentile equity buckets", "")
    hits = bundled.find(study, 3)
    assert hits[0]["at_sec"] == 200
    assert hits == index.find(study, 3)
    assert hits[0]["reference_url"] in bundled.urls
    assert bundled.titles["中段"] == hits[0]


@pytest.mark.parametrize("question, expected", [
    ("有大盲前注，輪到我坐 BB 面對 min open，怎麼算自己跟注的價錢？", {"ante", "pot-odds"}),
    ("20 顆想練 resteal，為什麼反推會挑同花小 A 而放掉兩張大牌？", {"reshove", "blockers"}),
    ("MTT 從五十盲縮到二十，前位開小口袋對跟同花連張哪個要先砍？", {"implied-odds", "open-raise"}),
    ("三家看翻牌最後講話，兩個都敲，偷一槍跟單挑池差在哪裡？", {"multiway", "fold-equity"}),
    ("我在後面 check back，轉牌對方又敲，補打一槍跟翻牌就打有什麼差？", {"delayed-c-bet"}),
    ("大盲跟完翻牌，哪些轉牌開始會先領打？", {"turn", "donk-bet"}),
    ("FT 短碼要不要等跳獎，怎麼算下一輪盲注的壓力？", {"future-game-simulation"}),
    ("從 MTT 跳去打 6max cash，為什麼抽水重就少平跟？", {"rake", "preflop"}),
    ("現金桌的紅線往下、藍線往上，這樣就是太常棄嗎？", {"redline"}),
    ("週日開太多桌，常常按習慣出牌，怎樣找能專心的桌數？", {"multi-tabling", "psychology"}),
    ("對手 3bet 很兇，如何判斷小樣本夠不夠拿來多做 4bet 詐唬？", {"sample-size", "exploit"}),
])
def test_learning_questions_find_the_decision_mechanism_in_the_shortlist(question, expected):
    from src.post_session.study_tools import video_results
    from src.strategy.videos import search_videos

    ids = {m["id"] for m in video_results(question)["results"]}
    assert any(expected <= set(m["tags"]) and m["id"] in ids for m in search_videos(question))


@pytest.mark.parametrize("q, unrelated", [
    ("小盲面對後位短碼全下，後面大盲籌碼更深，什麼條件適合再推隔離或只平跟？", {"limped-pot"}),
    ("大盲跟完翻牌，轉牌沒中卻先領打。通常哪類轉牌讓主動權換邊？", {"probe-bet"}),
])
def test_a_prior_call_or_shove_rules_out_examples_from_a_different_line(q, unrelated):
    from src.strategy.videos import search_videos

    items = search_videos(q)
    assert items and all(not unrelated.intersection(r["tags"]) for r in items)
    assert any({"turn", "donk-bet"} <= set(r["tags"]) or "isolation" in r["tags"] for r in items)


@pytest.mark.parametrize("text", [
    "打神祕賞金，現在會抽到多少要怎麼用剩餘賞金分布估值？",
    "神秘賞金賽只剩一個大信封，如何換算跟全下門檻？",
])
def test_progressive_bounties_cannot_answer_remaining_envelope_distributions(text):
    from src.post_session.study_tools import video_results

    assert video_results(text)["status"] == "no_results"


@pytest.mark.parametrize("question,game,mechanism", [
    ("Facing a small bet, why might a stronger kicker make a thin value raise less profitable than calling?",
     "cash", "弱踢腳"),
    ("In position covering the opener, why might I flat more strong hands on the bubble than with a quarter of the field left?",
     "mtt", "覆蓋開池者"),
    ("大盲對槍口跟對 BTN 的 pot odds 一樣，防守範圍卻不同。差在翻後有多難打嗎？",
     "mtt", "開池位置"),
    ("兩份求解策略用的尺寸和比例差很多，設定和收斂條件要怎麼對？", None, "接近均衡"),
    ("我翻牌在後位 check back，轉牌對手又敲，這時延遲下注跟翻牌就打的考量差在哪？",
     "mtt", "第二次過牌"),
    ("錦標賽翻前再加注尺寸落在求解器兩個選項之間，怎麼比較相鄰分支和判斷跟注策略能否沿用？",
     "mtt", "驗證直覺"),
    ("接近錢圈且有極短碼，中碼被小盲大碼全下施壓，如何估計大盲跟注的額外獎金風險？",
     "mtt", "跟注全下的門檻"),
])
def test_comparison_candidates_cover_what_actually_changes(question, game, mechanism):
    from src.post_session.study_tools import video_results

    choices = video_results(question, game)["results"]
    selected = next((hit for hit in choices if mechanism in hit["concept"]), None)
    assert selected, choices
    lesson, = video_results(question, game, concept=selected["id"])["results"]
    assert not {"terms", "vocabulary"} & lesson.keys()


@pytest.mark.parametrize("question,required", [
    ("決賽桌剩兩個人，獎金級距很大，跟全下還要多加風險溢價嗎？", {"heads-up-payout"}),
    ("賞金賽他頭上很貴，對手推了我能為了人頭跟寬嗎？", {"bounty-eligibility"}),
    ("復盤按鈕開池，我在小盲平跟，大盲還沒動有什麼風險？", {"squeeze", "blind-defense"}),
    ("At a final table I have the chip lead. Which stacks can I attack with wider opens?", {"chip-leader", "open-raise"}),
    ("翻牌暗三條，對手常打三槍，先跟留他繼續唬有什麼好處？", {"slowplay", "flop"}),
    ("翻牌過牌加注尺寸怎麼選，才能讓河牌還能推？", {"geometric-sizing", "check-raise"}),
    ("翻牌大盲跟了一槍，轉牌出小對子可以搶先打嗎？", {"turn", "donk-bet", "paired-board"}),
    ("翻牌按鈕過回來，轉牌出小對子，大盲該怎麼選搶先打的牌？", {"turn", "probe-bet", "paired-board"}),
    ("翻牌在按鈕位有第二對，對方過給我，什麼時候也過回去？", {"flop", "second-pair"}),
    ("转牌我有同花听牌，看赔率不够跟，河牌命中再赚钱能算进去吗？", {"pot-odds", "draws"}),
    ("转牌听花，想直接推让他把一对扔了，怎么估值不值？", {"fold-equity", "calculation"}),
    ("I had a flush draw and got called twice. I missed. Does holding the ace of that suit matter if I fire again?", {"river", "bluff", "blockers"}),
    ("The river puts a third spade on board. With the ace of spades, can I turn my hand into a bluff?", {"river-flush"}),
    ("I opened the button and the big blind called. Why bet just a quarter pot on a dry king-high flop with so many hands?", {"c-bet", "bet-sizing"}),
    ("After two bets, what would justify betting more than pot on a blank river?", {"river", "overbet"}),
])
def test_questions_about_an_action_retrieve_the_decision_being_made(question, required):
    from src.strategy.videos import search_videos

    results = search_videos(question)
    assert results and required <= set(results[0]["tags"]), [item["concept"] for item in results]


@pytest.mark.parametrize("question,mechanism", [
    ("河牌過牌後被打大注，哪種抓唬牌要擋掉什麼、留下什麼？", {"bluff-catching"}),
    ("轉牌同花聽牌賠率不夠，河牌命中再多賺一筆怎麼算？", {"pot-odds"}),
    ("轉牌聽花直接推讓人棄牌，怎麼算需要多少棄牌率才打平？", {"fold-equity"}),
    ("大盲的翻牌防守我想專門練小注，怎麼練才知道哪些牌丟太多？", {"trainer", "blind-defense"}),
])
def test_explicit_mechanism_survives_beyond_the_first_preview(question, mechanism):
    from src.strategy.videos import search_videos

    candidates = search_videos(question)
    assert candidates
    for result in candidates:
        assert mechanism <= set(result["tags"]), result["concept"]


@pytest.mark.parametrize("query,wrong", [
    ("河牌我先過牌，被對手打很大。拿來抓唬的牌要擋到什麼、又最好別擋到什麼？", "2021-09-08@3161"),
    ("I’m reviewing a final table where I had the chip lead. Which middle stacks should I target with wider opens, and when should I back off?", "2024-06-27@521"),
    ("按鈕翻牌過回來，轉牌是小對子，大盲可以搶先打嗎？", "2021-10-27@1227"),
    ("按鈕開池，小盲棄了，我在大盲想平跟，已經放的那一盲怎麼影響防守？", "2021-12-15@881"),
])
def test_reject_references_for_the_other_role_or_texture(query, wrong):
    from src.strategy.videos import search_videos

    hits = search_videos(query)
    assert hits and wrong not in {hit["id"] for hit in hits}
    assert not search_videos(query, concept=wrong)


@pytest.mark.parametrize("query", [
    "The other player has the chip lead at our final table. Can I still open wider against him?",
    "決賽桌我是大碼，後面盲位比我多，開池要擔心什麼？",
])
def test_a_big_stack_facing_the_chip_leader_cannot_use_the_leaders_opening_lesson(query):
    from src.strategy.videos import search_videos

    assert all(not {"chip-leader", "open-raise"} <= set(hit["tags"]) for hit in search_videos(query))


@pytest.mark.parametrize("question,mechanism", [
    ("為什麼有些牌在小盲適合拿來 3bet，平跟反而很難打？", {"3bet", "small-blind"}),
    ("转牌来了比翻牌都大的一张，怎么判断适不适合再开一枪？", {"turn", "overcard"}),
    ("單挑可以整個範圍小打的翻牌，多一個人跟進來要怎麼調整？", {"multiway", "flop"}),
    ("練 3bet 底池，拿超對翻牌轉牌都打一半，河牌只剩一點。怎麼安排三條街的大小？", {"geometric-sizing", "3bet-pot"}),
    ("两家跟注后，我在大盲补注，看赔率很划算但小顶对老输大池子。怎么筛牌？", {"multiway", "domination"}),
    ("比赛里说的风险溢价是什么意思？它是怎么改变跟注门槛的？", {"risk-premium", "pot-odds"}),
    ("為什麼快進錢圈時，跟別人全下跟自己先推要分開學？", {"shove-incentive", "fold-equity"}),
    ("I made the final two tables, when should I start using ICM in my reviews?", {"icm", "chip-ev"}),
])
def test_the_betting_or_review_decision_takes_precedence_over_hand_class(question, mechanism):
    from src.strategy.videos import search_videos

    choices = search_videos(question)
    assert choices and mechanism <= set(choices[0]["tags"]), [hit["concept"] for hit in choices]
