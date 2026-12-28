"""Multi-condition lookup through the same search and open operations exposed to MCP."""
import pytest

from src.post_session.study_tools import video_results
from src.strategy.videos import search_videos


@pytest.mark.parametrize("query,checks", [
    ("河牌拿一對考慮薄價值下注，先行動跟最後一個行動，評估方式有哪些差別？", ("先行", "後行", "攤牌", "過牌")),
    ("How does thin value on the river differ in position vs out of position?", ("先行", "後行", "攤牌")),
    ("河牌拿著中等牌力想抓詐唬，怎麼判斷手上的牌有沒有擋到關鍵組合？", ("價值", "詐唬", "擋")),
    ("前面平跟的人會拿大口袋對設陷阱，如何影響我從後面擠壓？", ("擠壓", "冷跟", "強牌")),
    ("決賽桌我是籌碼王，可是第二大籌碼緊坐在我左邊，翻前挑人施壓時要多考慮什麼？", ("領先", "第二", "溢價")),
    ("翻牌單挑沒中想先跟再詐唬，坐在有位置和沒位置的那一方，這個計畫的可行性差在哪？", ("不利位置", "有位置", "跟注")),
    ("翻前只加注過一次，從兩人變成三人看翻牌，加注方持續下注的頻率要怎麼調整？", ("單挑", "三人", "頻率", "尺寸")),
])
def test_first_lesson_addresses_the_decision_and_the_changed_condition(query, checks):
    first, = video_results(query, limit=1)["results"]
    lesson, = video_results(query, concept=first["id"])["results"]
    explanation = lesson["takeaway"] + lesson["application"]
    assert all(term in explanation for term in checks), explanation


def test_backdoor_flush_comparison_includes_the_worked_check_raise():
    query = "兩手都還沒成牌，只有一手帶後門同花，這個差別會怎麼影響翻牌過牌加注的選牌？"
    results = video_results(query)["results"]
    lessons = [video_results(query, concept=r["id"])["results"][0] for r in results]
    assert any("後門同花" in p["takeaway"] and "轉牌" in p["application"]
               and "同花聽牌" in p["application"] for p in lessons)
    assert all("面對過牌加注" not in p["concept"] for p in lessons)


def test_river_completion_does_not_retrieve_a_missed_draw_as_the_setup():
    query = "一路跟到河牌碰上第三槍，如果前兩街最明顯的同花聽牌剛好補到，抓詐唬的一對該怎麼篩？"
    results = video_results(query)["results"]
    assert results
    assert all("未成花" not in r["concept"] for r in results)
    assert any("成花" in r["concept"] and "三街" in r["concept"] for r in results)


@pytest.mark.parametrize("query,terms", [
    ("轉牌聽同花，光看底池賠率還不夠跟注時，怎麼估河牌能多贏多少才划算？", ("跟注", "命中", "多")),
    ("複盤轉牌圈時，怎麼看出翻牌下注方適不適合下超過一個底池？", ("轉牌", "超池")),
    ("十五個大盲在按鈕位偷盲，碰上很愛對小加注反推的大盲，哪些牌適合開小、哪些乾脆先推？", ("小開", "推", "跟")),
    ("河牌先行動拿強牌，手裡還擋住對方好幾組沒中的聽牌，這會怎麼影響過牌誘導的打算？", ("擋", "對方", "下注")),
])
def test_alternatives_survive_colloquial_phrasing(query, terms):
    candidates = video_results(query)["results"]
    assert candidates
    lesson, = video_results(query, concept=candidates[0]["id"])["results"]
    assert all(t in lesson["takeaway"] + lesson["application"] for t in terms)


@pytest.mark.parametrize("q", [
    "河牌同花聽牌未完成，拿一對抓詐唬應該留著那門花嗎？",
    "河牌聽花沒有補到，手裡拿那門花對抓詐唬有什麼影響？",
    "If a flush draw misses the river, how do I pick a bluff catcher with a blocker?",
    "河牌第三張同花沒來，一對面對第三槍怎麼挑抓詐唬？",
    "河牌沒有發出第三張紅心，一對面對第三槍怎麼挑抓詐唬？",
    "河牌沒有出現第三張同花，一對面對第三槍怎麼挑抓詐唬？",
    "河牌沒有補上第三張紅心，一對面對第三槍怎麼挑抓詐唬？",
    "河牌沒等到第三張紅心，一對面對第三槍怎麼挑抓詐唬？",
    "河牌沒能成花，一對面對第三槍怎麼挑抓詐唬？",
    "河牌沒補第三張紅心，一對面對第三槍怎麼挑抓詐唬？",
    "If the river does not complete the flush, how do I choose a bluff catcher with a spade blocker?",
    "If the river didn't complete the flush, how do I pick a bluff catcher with a spade blocker?",
    "If the river doesn't bring a third spade, how do I pick a bluff catcher with a spade blocker?",
    "河牌沒有開出第三張紅心，一對面對第三槍怎麼挑抓詐唬？",
    "河牌並未補出第三張同花，一對面對第三槍怎麼挑抓詐唬？",
    "河牌不是第三張同花，一對面對第三槍怎麼挑抓詐唬？",
    "河牌未能成花，一對面對第三槍怎麼挑抓詐唬？",
    "河牌沒有完成同花，拿一對抓詐唬怎麼看花色？",
    "If no third spade comes on the river, how do I pick a bluff catcher with a blocker?",
    "If the river is not a third spade, how do I choose a bluff catcher with a spade blocker?",
    "If the third spade does not come on the river, how do I choose a bluff catcher with a spade blocker?",
])
def test_a_missed_flush_never_turns_into_a_made_flush(q):
    results = video_results(q)["results"]
    assert results
    for hit in results:
        lesson, = video_results(q, concept=hit["id"])["results"]
        assert "落空" in lesson["takeaway"] + lesson["concept"]


def test_prior_flop_bet_must_not_turn_into_a_checked_through_flop():
    query = "翻牌下注 1/3 池後，如何判斷轉牌是否適合選擇 1.5 倍底池的超池下注？"
    results = video_results(query)["results"]
    assert results
    for r in results:
        assert "過過" not in r["scope"] and "延遲" not in r["concept"]
    assert "小注" in results[0]["concept"]


@pytest.mark.parametrize("game", ["", "cash"])
def test_a_second_barrel_is_not_a_probe_after_a_flop_check_back(game):
    q = "我在 BTN 翻牌下注被大盲跟注，轉牌新增同花聽牌，怎麼選擇超池下注的詐唬組合？"
    hits = search_videos(q, game)
    assert hits and all(not {"probe-bet", "delayed-c-bet"}.intersection(p["tags"]) for p in hits)


@pytest.mark.parametrize("q", [
    "翻牌我過牌加注被跟，轉牌空白牌怎麼挑可以繼續詐唬的牌？",
    "翻牌我過牌加注獲跟，轉牌如何決定哪些空氣可以繼續詐唬？",
])
def test_turn_follow_through_requires_a_called_flop_check_raise(q):
    hits = video_results(q)["results"]
    assert hits
    for hit in hits:
        scope = hit["scope"] + hit["concept"]
        assert "過牌加注" in scope and "翻牌" in scope and "轉牌" in scope
    assert any("詐唬" in p["concept"] or "續打" in p["concept"] or "繼續下注" in p["concept"] for p in hits)


def test_covering_stack_already_folded_is_not_the_second_stack_in_the_example():
    title = "同一桌籌碼只換座位為何開推量差近五成"
    preview, = video_results(title)["results"]
    assert "18BB" in preview["scope"]
    assert "次大" not in preview["scope"]


@pytest.mark.parametrize("query", [
    "河牌同花聽牌完成，順子聽牌落空，拿一對抓詐唬可以怎麼篩？",
    "If the straight draw misses but the flush hits the river, how do I choose a bluff catcher?",
])
def test_missing_a_straight_does_not_mean_the_flush_missed(query):
    results = video_results(query)["results"]
    assert results
    for r in results:
        lesson, = video_results(query, concept=r["id"])["results"]
        description = lesson["context"] + lesson["takeaway"]
        assert "成花" in description or "完成同花" in description


@pytest.mark.parametrize("query,criteria", [
    ("大盲在泡沫期跟全下，能淘汰對方和自己會出局的跟注門檻差在哪？", ("底池", "跟輸", "獎金")),
    ("快進錢圈，大盲面對全下怎麼抓跟注門檻？", ("跟贏", "跟輸", "棄牌")),
    ("只看見攤牌的底牌，複盤時該怎麼估計對方翻前開池有多寬？", ("開池", "機會", "位置")),
    ("小口袋對平跟等三條，自己很深但對方只剩二十盲，怎麼估隱含賠率？", ("雙方", "較短", "上限")),
    ("翻牌詐唬選大注或小注被跟，會怎麼改變轉牌繼續開火的空氣牌選擇？", ("大注", "小注", "第二槍", "跟注")),
    ("大盲翻牌兩張高牌沒中，面對小注和大注怎麼比較跟注門檻？", ("跟注額", "底池", "反超")),
])
def test_first_result_contains_the_comparison_procedure(query, criteria):
    first, = video_results(query, limit=1)["results"]
    lesson, = video_results(query, concept=first["id"])["results"]
    procedure = lesson["takeaway"] + lesson["application"]
    assert all(term in procedure for term in criteria), procedure


def test_three_way_sizing_experiment_reports_two_sizes_on_the_same_flop():
    title = "單挑變三人可先試降頻或縮小尺寸"
    lesson, = video_results(title, concept=title, include_example=True)["results"]
    example = lesson["example"]
    assert "三人" in example and "19.1%" in example and "38.4%" in example
    assert "3.4" in example


def test_thin_value_clips_include_the_worse_calls_discussion():
    title = "河牌後行為何反而較少薄取值"
    lesson, = video_results(title, concept=title)["results"]
    assert lesson["at_sec"] <= 133 and 313 <= lesson["end_sec"] <= 320
    assert "較差" in lesson["application"]


def test_bounty_eligibility_distinguishes_the_main_and_side_pots():
    q = "PKO 前面兩家都全下，自己只蓋住一位，贏到邊池能領誰的人頭？"
    hit, = video_results(q, limit=1)["results"]
    core, = video_results(q, concept=hit["id"])["results"]
    assert all(term in core["application"] for term in ("主池", "邊池", "現領"))
    assert "example" not in core
    demonstration, = video_results(q, concept=hit["id"], include_example=True)["results"]
    assert "5.8%" in demonstration["example"]
    assert demonstration["at_sec"] <= 603 and 630 <= demonstration["end_sec"] <= 660


@pytest.mark.parametrize("q,focus", [
    ("面對翻牌小注，堅果同花聽牌和小同花聽牌哪種適合過牌加注？", "堅果"),
    ("轉牌選半詐唬時，哪些情況卡順比兩頭順更適合繼續打？", "卡順"),
])
def test_semibluff_candidates_include_the_requested_draw_comparison(q, focus):
    results = video_results(q)["results"]
    assert any(focus in r["concept"] + r["scope"] for r in results)


def test_a_shallow_draw_question_does_not_presuppose_a_second_barrel():
    q = "翻牌聽兩頭順，剩餘籌碼很淺時，跟注和加注半詐唬怎麼取捨？"
    results = video_results(q)["results"]
    assert results
    for hit in results:
        p, = video_results(q, concept=hit["id"])["results"]
        assert any(t in p["takeaway"] + p["application"] for t in ("全下", "淺", "後手"))


@pytest.mark.parametrize("q", [
    "大盲位單挑兩張高牌都沒中，面對翻牌持續下注，怎麼比較大小注跟注門檻？",
    "大盲位單挑兩張高牌都沒中，面對翻牌持續下注，怎麼比較大小注跟注門檻？應該先做哪些準備？",
])
def test_caller_with_high_cards_is_not_the_player_choosing_a_continuation_bet(q):
    results = video_results(q)["results"]
    assert results
    assert all("隨後過牌" not in r["concept"] for r in results)


def test_turn_overbet_comparison_prioritizes_the_specified_runout():
    q = "轉牌讓翻牌跟注方多出不少順子組合，這時怎麼評估前一街下注方用超池尺寸的合理性？"
    hit, = video_results(q, limit=1)["results"]
    core, = video_results(q, concept=hit["id"])["results"]
    assert "順子" in core["takeaway"] and "兩對" in core["takeaway"]
    assert "超池" in core["application"]


@pytest.mark.parametrize("q,signals", [
    ("翻牌都是低牌沒聽花，跟了再加注後，打深時超對和暗三條為什麼要交換加注優先順序？", ("超對", "暗三條", "深")),
    ("三家看翻牌，大盲過牌後前位下小注，按鈕只跟或加一點，為什麼影響大盲拿弱頂對繼續？", ("按鈕", "加注", "大盲", "冷跟")),
    ("大場跟小場，泡沫到剛 ITM，哪個階段中碼要付的風險溢價較高？", ("泡沫", "進錢", "大場", "小場")),
    ("衛星賽剩三人取兩席，按鈕已經棄牌。兩盲先推與接推的拿票機率該怎麼分開估？", ("棄牌", "主動推", "跟推", "拿票")),
    ("三人池低張連接翻牌有聽花，大盲領打小注，我夾中間，為何身後還有按鈕沒動時不宜加太大？", ("按鈕", "大盲", "加注", "聽牌")),
    ("八人決賽桌，小盲再加注被按鈕跟進，能淘汰對手時小盲就該在翻牌更常下注嗎？", ("覆蓋", "按鈕", "過牌率")),
    ("決賽桌翻牌過牌加注被跟，轉牌才多了聽花，超對換一張牌的花色為什麼影響第二槍？", ("超對", "風險", "同花")),
    ("沒位置跟了翻前再加注，翻牌又跟一槍。對方常在成花轉牌把超對過回，我該怎麼研究領打取值？", ("過回", "超對", "領打")),
    ("現金桌單色翻牌兩邊都過，若有位置的人所有同花都會打，轉牌沒第四張時怎麼取值？", ("同花", "轉牌", "取值")),
    ("多人池翻牌過到按鈕，小口袋對沒中三條，為什麼比單挑更需要打小注？", ("保護", "高牌", "免費")),
    ("錦標賽河牌想多偷或多收薄價值，各要看自己還是對手的風險溢價？", ("自己", "對方", "風險溢價", "詐唬")),
    ("現金桌低公對乾面，猜按鈕 c-bet 太少，讓大盲多 donk。怎麼用 node lock 測讀錯的代價？", ("鎖", "領打", "反擊")),
    ("泡沫期的累進賞金賽，面對短碼開池，能淘汰他就該多用弱牌再加注嗎？", ("短碼", "開池", "棄", "再加注")),
])
def test_match_the_active_decision_instead_of_an_earlier_action(q, signals):
    first, = video_results(q, limit=1)["results"]
    point, = video_results(q, concept=first["id"])["results"]
    content = "".join(point[k] for k in ("context", "takeaway", "application"))
    assert all(term in content for term in signals), content


@pytest.mark.parametrize("question,signals", [
    ("決賽桌 UTG 僅 4bb 且即將漲盲，如何用 FGS 估算繼續等待幾手的代價？", ("盲", "棄")),
    ("前位跟注 3-bet，在低張彩虹翻牌面對大注，從 100bb 加深到 200bb 為何改變超對與暗三條的加注優先順序？", ("超對", "暗三條")),
    ("小盲被大盲覆蓋，PKO 決賽桌 10bb 時，跟普通比賽相比，為何會多補齊卻少用弱牌直接全下？", ("賞金", "補齊", "弱牌")),
    ("At 80bb, I open the button and the small blind 3-bets. Why are some suited aces better 4-bet bluffs than others? What's the tradeoff with just calling?", ("同花", "跟注")),
])
def test_depth_as_a_comparison_does_not_make_a_question_a_solver_lookup(question, signals):
    first, = video_results(question, limit=1)["results"]
    core, = video_results(question, concept=first["id"])["results"]
    assert all(s in core["takeaway"] + core["application"] for s in signals)


@pytest.mark.parametrize("game", ["Multi-table tournament", "Tournament"])
def test_spelled_out_tournament_cannot_receive_a_cash_only_four_bet_example(game):
    question = f"{game}, 80bb. Why are some suited aces better 4-bet bluffs than others? What's the tradeoff with just calling?"
    assert video_results(question)["results"] == video_results(question, "mtt")["results"]


@pytest.mark.parametrize("q,expected", [
    ("河牌先行拿強牌，對手不太會 thin value，下注又經常是 bluff，過牌等他打比較好嗎？", "2022-05-18-13e7cfa6@2722"),
    ("Heads up, I called the flop bet with a weak hand. Out of position, how can I steal after he checks the turn?", "2025-12-03@1045"),
    ("In position on the river, why is winning against half the callers not always enough for thin value?", "2024-09-11@133"),
    ("三人看翻牌，我大盲過，開池者打小，按鈕跟或只加一點，對我弱頂對繼續有什麼影響？", "2025-09-10@1498"),
    ("決賽桌有人開池，相比小盲棄牌，小盲跟進後大盲為何會棄更多也推更多？", "2026-01-21@2653"),
    ("對手好幾次拿弱牌跟到河牌，只看到攤牌的紀錄，要怎麼判斷該減少詐唬？", "showdown-bias@99"),
    ("多種尺寸的解點到河牌後只剩極少組合。怎麼判斷這條線值不值得練？", "2025-03-12@1532"),
    ("翻牌轉牌都過，河牌實戰下注卡在預解的兩個選項中間，怎麼查這尺寸最薄的取值牌？", "2026-07-01@5172"),
    ("現場多人池中暗三條，轉牌新增聽牌但原本的沒中，怎麼向頂對取值方便河牌打光？", "2026-10-21@5162"),
    ("比賽初期只看籌碼 EV，十盲前位拿大口袋對，前面都棄了為何只跟一個盲？", "2023-10-05@531"),
    ("轉牌只聽兩頭順，怎麼估算河牌中了還得多收多少，現在跟注才划算？", "implied-odds@2171"),
    ("全桌棄到小盲，他補齊。我在大盲怎麼分配免費看翻牌和加注的牌？", "bb-isolate@927"),
    ("我想把翻牌兩個很接近的下注尺寸合成一個，整體 EV 近似時怎麼檢查單手損失？", "simplify-sizes@663"),
    ("對手好幾次用弱牌跟到河牌，只有攤牌紀錄，樣本偏誤會怎麼影響詐唬調整？", "showdown-bias@99"),
    ("Mystery Bounty 接近開放抽賞金時，為什麼要事先累積能夠覆蓋對手的籌碼？", "2026-08-12-swBBxNXz@922"),
    ("神秘賞金決賽桌最大獎已經抽走，如何用剩餘賞金平均值重估跟短碼全下的誘因？", "2023-10-23@230"),
])
def test_specific_decision_outranks_a_generic_lesson_on_the_same_line(q, expected):
    hit, = video_results(q, limit=1)["results"]
    assert hit["id"] == expected


@pytest.mark.parametrize("runout,expected", [
    ("最後一張也沒紅心", "missed-flush"),
    ("最後一張來了第三顆紅心", "flush-completes"),
])
def test_only_the_last_card_resolves_a_flush_draw(runout, expected):
    q = f"翻牌兩顆紅心，轉牌沒紅心，{runout}。河牌一對只贏得了他吹牛的牌，抓他時怎麼看手上有大紅心？"
    results = search_videos(q)
    assert results and all(expected in hit["tags"] for hit in results)


def test_a_turn_miss_does_not_invert_a_river_completion():
    q = "轉牌沒成花，河牌出了第三張紅心，一對面對第三槍怎麼挑抓詐唬？"
    results = search_videos(q)
    assert results and all("flush-completes" in hit["tags"] for hit in results)


@pytest.mark.parametrize("q", [
    "轉牌第三張紅心成花，河牌沒有紅心，一對面對第三槍怎麼挑抓詐唬？",
    "On the turn the flush completes. The river is a blank. How do I choose a bluff catcher facing a triple barrel?",
])
def test_a_blank_river_does_not_undo_a_flush_completed_on_the_turn(q):
    results = video_results(q, "cash")["results"]
    assert results
    for hit in results:
        core, = video_results(q, "cash", concept=hit["id"])["results"]
        assert "轉牌已成花" in core["takeaway"]


@pytest.mark.parametrize("game", ["cash", "mtt"])
def test_river_check_value_still_transfers_when_caller_knows_the_format(game):
    query = "How does thin value on the river differ in position vs out of position?"
    hits = video_results(query, game)["results"]
    assert hits and hits[0]["id"] == "2024-09-11@133"


@pytest.mark.parametrize("q,wrong_outcome", [
    ("河牌沒出第三張同花，一對面對第三槍怎麼挑抓詐唬？", "flush-completes"),
    ("河牌沒有成花，一對面對超池下注怎麼挑抓詐唬？", "flush-completes"),
    ("翻牌下注方到了轉牌，白板沒成順，為何適合超池下注？", "straight-completes"),
])
def test_no_inverted_draw_outcome_even_if_the_catalog_lacks_an_exact_match(q, wrong_outcome):
    assert all(wrong_outcome not in p["tags"] for p in search_videos(q))


@pytest.mark.parametrize("query,game,source", [
    ("BB 過牌，UTG 小注，BTN 只跟或小幅加注，三人翻牌 BB 拿弱頂對繼續的差異在哪？", "mtt", "2025-09-10@1498"),
    ("三人底池 BTN 平跟，翻牌小口袋對沒有中暗三條，過到 BTN 為何可能比單挑更常小注保護？", "cash", "2026-09-09@529"),
    ("位置外跟注 BTN 3-bet 和翻牌持續下注。對手常在成花轉牌過回超對，怎麼研究主動領打？", "cash", "2025-11-26@1452"),
    ("BB 跟注轉牌滿池下注後，河牌面對全下，ICM 下第二對為何比頂對更適合抓詐？", "mtt", "2024-12-18@2391"),
    ("河牌拿強牌時遇到薄價值打得少但詐唬佔比高的對手，怎麼比較自己下注與過牌誘詐？", "cash", "2022-05-18-13e7cfa6@2722"),
    ("千人與兩百人比賽，泡沫到剛進圈，中碼對大碼的風險溢價為何可能反轉？", "mtt", "2024-01-24@321"),
    ("河牌非全下，擴大薄取值和增加詐唬時，各該關注誰的 ICM 壓力？", "mtt", "2026-06-03@1825"),
    ("現場開池後常有三四家跟，選邊緣開池牌時如何比較不同花高牌與小同花連張？", "cash", "2024-03-27@815"),
    ("如何比較 tracker 轉牌第二槍頻率與單一翻牌報表時對齊下注機會？", "", "2021-08-18@491"),
])
def test_mcp_restatement_keeps_roles_and_format_when_poker_terms_are_added(query, game, source):
    results = video_results(query, game or None)["results"]
    assert source in [r["id"] for r in results]


@pytest.mark.parametrize("river,expected", [("a blank club", "missed-flush"), ("a low spade", "flush-completes")])
def test_known_suits_resolve_a_double_flush_draw(river, expected):
    q = f"Two spades and two diamonds on the turn. The river is {river}. How do I rank bluff catchers with a high spade versus a high diamond?"
    results = search_videos(q)
    assert results and all(expected in hit["tags"] for hit in results)


@pytest.mark.parametrize("runout", [
    "河牌來了第三張黑桃，紅心同花聽牌沒中",
    "河牌紅心同花聽牌沒中，但來了第三張黑桃",
])
def test_one_completed_suit_is_not_equivalent_to_both_suits_missing(runout):
    results = search_videos(f"轉牌兩門同花聽牌，{runout}，一對面對第三槍怎麼挑抓詐唬？")
    assert results and all("flush-completes" in hit["tags"] for hit in results)


@pytest.mark.parametrize("query,wrong", [
    ("三人底池翻牌前位小注，BB 拿聽牌，BTN 跟注或棄牌如何改變 BB 的底池賠率？", "preflop"),
    ("MTT 跳獎壓力下，BB 跟注轉牌滿池下注後河牌面對全下，哪些阻擋牌與範圍因素會讓第二對比部分頂對更適合抓詐唬？", "preflop"),
    ("我在位置外 3bet，翻牌超對打了被跟。轉牌第三張同花出來，自己有沒有那門花會怎麼影響再打或過牌？", "donk-bet"),
])
def test_setup_must_not_displace_an_explicit_later_decision(query, wrong):
    assert all(wrong not in hit["tags"] for hit in search_videos(query))


@pytest.mark.parametrize("leader,follower,expected", [
    ("CO", "BTN", "2024-02-07@1681"),
    ("BTN", "CO", "2022-11-02@2548"),
])
def test_switching_first_and_second_stack_changes_the_responder_example(leader, follower, expected):
    q = f"決賽桌籌碼第一在 {leader}，第二在 {follower}。CO 開池後 BTN 怎麼在平跟、3-bet 和棄牌之間分配強牌？"
    assert [r["id"] for r in search_videos(q)] == [expected]


@pytest.mark.parametrize("line", [
    "CO 開池後 BTN 怎麼在冷跟和 3-bet 之間分配強牌？",
    "CO 率先開池後 BTN 怎麼在平跟與 3-bet 之間分配強牌？",
    "CO 開池後 BTN 怎麼在跟和 3-bet 之間分配強牌？",
])
def test_button_responding_to_an_open_has_not_open_limped(line):
    results = search_videos("決賽桌籌碼第一在 BTN，第二在 CO。" + line)
    assert results
    assert all("covering" in r["tags"] and "cold-call" in r["tags"] for r in results)


@pytest.mark.parametrize("q,expected", [
    ("決賽桌棄到按鈕，按鈕是全桌第一、大盲第二，跳獎壓力怎麼影響按鈕開多寬？", "2022-11-02@812"),
    ("Tournament, 25bb. EP opens, BTN can flat premiums, BB likes to squeeze. What risks do I face flatting small pairs on the button?", "2023-07-19@1030"),
    ("百來個盲深，按鈕開池被小盲 3-bet，大盲走了，同花小連張跟注要怎麼考慮後手？", "2026-02-03@1461"),
    ("大盲防守按鈕，低張連在一起的 flop 我有兩頭順。哪些理由會讓我選 check-raise 而非平跟？", "semi-bluff@1023"),
])
def test_first_hit_teaches_the_selected_players_decision(q, expected):
    assert search_videos(q, limit=1)[0]["id"] == expected


@pytest.mark.parametrize("q,opposite", [
    ("BTN 開池偷盲、BB 跟注，翻牌同時有順子及同花聽牌，BTN 小注被 BB 過牌加注，如何辨別哪些一對值得跟注繼續？", "semi-bluff@1023"),
    ("我在按鈕開池跟了小盲 3bet，乾燥 A 高翻牌被打小注。怎麼挑沒中對、但有後門的牌繼續？", "barrel-plan@472"),
    ("決賽桌棄到按鈕，按鈕是全桌第二、大盲第一，跳獎壓力怎麼影響按鈕開多寬？", "2022-11-02@812"),
])
def test_do_not_adopt_the_other_seats_action(q, opposite):
    assert opposite not in {r["id"] for r in search_videos(q)}


@pytest.mark.parametrize("q,game,signals", [
    ("盲戰翻牌過穿，SB 轉牌小注、河牌再打。BB 如何用對手價值牌與詐唬的組合數，檢驗小對配 A 是否更適合抓詐？", None, ("小注", "聽牌", "A", "踢腳")),
    ("決賽桌中前位開池遇 SB 極化 3-bet，如何拆解他面對反推的跟注與棄牌組合，比較同花小 A 和中口袋對反推的獎金 EV？", "mtt", ("跟推", "棄牌", "A7s", "TT")),
    ("BTN 翻牌小注被 BB 跟，轉牌新增一門同花聽牌。如何在卡順聽牌中選擇超池半詐唬或過回免費看河牌的組合？", None, ("卡順", "高張", "過回")),
    ("錦標賽三人池低連張翻牌，BB 領打，中間玩家拿堅果同花聽牌加注。若 BTN 推、BB 跟，如何評估哪些聽牌有足夠權益跟注？", "mtt", ("兩家", "補牌", "跟")),
    ("如何從手牌紀錄篩選 SB 面對一人開池、一人跟注的所有 squeeze 機會？用最終底池類型篩選會漏掉哪些原本棄牌的決策？", None, ("再加注", "棄牌", "平跟", "擠壓")),
])
def test_recover_a_worked_method_despite_missing_secondary_tags(q, game, signals):
    result, = video_results(q, game, limit=1)["results"]
    core, = video_results(q, game, concept=result["id"])["results"]
    assert all(term in core["application"] for term in signals)
    assert "example" not in core


def test_river_range_count_outranks_a_generic_semibluff_with_any_limit():
    query = "現金桌 3-bet 池轉牌過牌加注被跟，河牌順花聽牌都錯失。如何按價值和詐唬組合檢查河牌全下範圍是否過度詐唬？"
    all_hits = video_results(query, "cash")["results"]
    assert "落空" in all_hits[0]["concept"] and "過牌加注" in all_hits[0]["concept"]
    for limit in (1, 2):
        assert video_results(query, "cash", limit=limit)["results"] == all_hits[:limit]


def test_preview_limit_is_applied_after_removing_low_evidence_results():
    q = "Does a two-tone flop always call for a larger c-bet size?"
    full = video_results(q)["results"]
    assert len(full) >= 2
    assert video_results(q, limit=2)["results"] == full[:2]


def test_unrelated_single_hand_examples_do_not_fill_the_trainer_shortlist():
    q = "How should I study flop check-raises if the trainer uses a 33% c-bet but my cash pool mostly bets 75% on those same boards?"
    hits = video_results(q)["results"]
    assert hits and all("AK 該不該持續下注" not in item["concept"] for item in hits)


def test_strong_text_match_cannot_bypass_a_conflicting_format_or_solver_request():
    q = "決賽桌中前位開池遇 SB 極化 3-bet，如何拆解他面對反推的跟注與棄牌組合，比較同花小 A 和中口袋對反推的獎金 EV？"
    assert not video_results(q, "cash")["results"]
    assert not video_results("這手還沒結束，" + q)["results"]


@pytest.mark.parametrize("q,expected", [
    ("短碼從泡沫到進錢圈再到決賽桌，risk premium 怎麼變？還需要考慮哪些因素？", "短碼"),
    ("短碼小盲如何分配補齊和直接全下的強牌，應對大盲反推？我想多了解評估方法。", "小盲"),
])
def test_wordier_questions_do_not_replace_the_requested_stack_or_blind(q, expected):
    first, = video_results(q, limit=1)["results"]
    assert expected in first["concept"]


@pytest.mark.parametrize("q,game,terms", [
    ("開池遇 3-bet，同花 A 選哪個踢腳 4-bet，為何跟翻後有沒有位置有關？", "cash", ("4bet", "平跟", "踢腳")),
    ("百盲現金桌我開池遇到 3-bet。都是帶 A 的同花牌，為什麼換成翻後先講話，挑來 4-bet 的踢腳就可能不同？", "cash", ("4bet", "平跟", "踢腳")),
    ("翻牌乾到不行，我拿頂三條慢打。只剩一池半，對手卻會拿小對子一路付，慢打的理由還剩多少？", None, ("慢打", "跟", "轉")),
    ("Cash game, I defend BB and check a queen-high all-club flop. What makes the ace of clubs plus a non-club worth considering as a raise versus a c-bet?", "cash", ("單色", "A", "半詐唬")),
    ("決賽桌河牌純抓詐面對全下，跟輸就出局。已知棄牌、跟贏、跟輸的獎金 EV，如何求跟注所需的最低詐唬頻率？", "mtt", ("差額", "棄牌", "跟贏", "跟輸")),
    ("三人池翻牌 BB 過牌，前位下注 BTN 棄牌，或前位過牌 BTN 下注。如何控制行動順序和範圍差異，公平比較 BB 是否過度棄牌？", None, ("大盲", "行動", "身後")),
])
def test_explicit_contrast_keeps_the_action_being_compared(q, game, terms):
    hit, = video_results(q, game, limit=1)["results"]
    point, = video_results(q, game, concept=hit["id"])["results"]
    teaching = "".join(point[k] for k in ("concept", "context", "takeaway", "application"))
    assert all(t in teaching for t in terms), teaching


@pytest.mark.parametrize("q,wrong", [
    ("At 100bb cash, why might I raise more and limp less from the small blind when rake goes up, assuming no flop, no drop?", "overlimp"),
    ("六人桌打到單挑，BTN 頻繁跛入且常用強牌跛入再推。BB 如何分配過牌免費看翻牌和隔離加注的範圍？", "trap"),
    ("After checking back the turn, how do I judge if a flush-completing river credibly represents value when my bluff needs a top pair to fold?", "bluff-suit"),
    ("錦標賽 BTN 為剝削過緊 BB 而超寬開池，被 BB 跟注後，兩張高牌翻牌 BB 過牌，如何檢驗是否仍適合全範圍小額續打？", "high-card-call"),
])
def test_curated_principle_cannot_override_the_acting_player_or_texture(q, wrong):
    assert all(p["key"] != wrong for p in search_videos(q))


def test_opening_into_frequent_three_bets_is_not_blind_defense_against_an_open():
    q = "六人決賽桌中碼前位開池，左側大碼頻繁 3-bet，另有極短碼。ICM 下如何調整開池範圍、尺寸與對再加注的防守，減少開池後被迫棄牌的損失？"
    hits = search_videos(q, "mtt")
    assert all("blind-defense" not in r["tags"] for r in hits)


def test_aggressive_blinds_still_allow_a_comparison_with_open_limping():
    q = "站立遊戲需要贏池時，棄到 BTN，兩盲常攻擊跛入也常 3-bet。中等起手牌面對再加注難以繼續時，如何比較跛入與開池？"
    hits = video_results(q)["results"]
    assert any("站立" in hit["scope"] and "跛入" in hit["concept"] for hit in hits)


@pytest.mark.parametrize("question", [
    "線下對手河牌常過牌跟注、很少加注，有位置拿普通踢腳頂對，如何從較差牌跟注組合和下注尺寸檢驗薄價值下注是否優於過牌？",
    "I act last on the river against a passive opponent who rarely raises. How do I check a thin value bet with top pair against checking back?",
])
def test_single_position_is_context_when_asking_about_passive_opponents(question):
    preview, = video_results(question, limit=1)["results"]
    core, = video_results(question, concept=preview["id"])["results"]
    assert all(t in core["application"] for t in ("頻率", "加權", "跟注", "過回"))


def test_blocking_its_kicker_reduces_trips_even_without_holding_the_paired_rank():
    question = "成對翻牌的後門聽牌與過牌加注"
    point, = video_results(question, concept="backdoor-raise@1715")["results"]
    core = point["takeaway"] + point["application"]
    assert "example" not in point
    assert all(t in core for t in ("踢腳", "QJ", "JT", "三條"))


@pytest.mark.parametrize("query,terms", [
    ("單挑對手連打三街，河牌黑桃聽牌落空，拿一對抓詐時怎麼比較擋住價值牌和擋掉落空同花的影響？", ("價值牌", "花色", "詐唬")),
    ("三人池翻牌在大盲拿一對，面對小注且身後還有人，為何不用自己守滿單挑最低防守頻率？", ("身後", "分擔", "加注")),
    ("錦標賽十幾個盲，棄到 SB，如何在推棄以外建立跛入策略，遇大盲加注怎麼分配？", ("補齊", "加注", "強牌")),
    ("How should I compare chip EV and ICM on heads-up flops at a final table when studying c-bet frequency?", ("翻前範圍", "ICM", "淘汰")),
    ("按鈕在成對的乾燥翻牌下小注，大盲怎麼挑可以過牌加注的半詐唬，哪些轉牌會改善？", ("踢腳", "改善", "順子")),
    ("大盲對上按鈕的小注，低張成對的乾燥翻牌該從哪些牌找 check-raise 半詐唬？", ("踢腳", "順子", "轉牌")),
])
def test_additional_context_retains_the_matching_mechanism(query, terms):
    lessons = search_videos(query)
    assert any(all(t in p["takeaway"] + p["application"] + p["boundary"] for t in terms)
               for p in lessons)


@pytest.mark.parametrize("query", [
    "河牌第二對無位置，如何比較打阻擋注與過牌，考慮較差牌跟注和對手加注的風險？",
    "我在河牌沒位置拿第二對，怎麼比較阻擋注和過牌，還有被加注的風險？",
])
def test_raising_a_river_block_bet_does_not_mean_the_bettor_check_raised(query):
    hits = search_videos(query)
    assert hits and all("check-raise" not in hit["tags"] for hit in hits)
    assert any("block-bet" in hit["tags"] and "加注" in hit["application"] for hit in hits)


@pytest.mark.parametrize("outcome", ["完成前門同花", "前門花完成", "補上後門同花"])
def test_a_completed_suit_does_not_teach_bluffing_with_a_missed_draw(outcome):
    query = f"對手一路跟注，河牌{outcome}。沒攤牌價值時，如何評估堅果同花阻擋牌對詐唬的影響？"
    hits = search_videos(query)
    assert hits and all(hit["key"] != "bluff-suit" for hit in hits)
    assert any("river-flush" in hit["tags"] and "詐唬" in hit["concept"] for hit in hits)


def test_the_same_suit_can_complete_or_miss_in_a_colloquial_river_question():
    query = "我在河牌沒有攤牌價值，手上是那門花的 A，前門花{}，怎麼判斷適不適合繼續唬？"
    assert all("river-flush" not in p["tags"] for p in search_videos(query.format("沒完成")))
    hits = search_videos(query.format("完成"))
    assert hits and all("river-flush" in p["tags"] for p in hits)
