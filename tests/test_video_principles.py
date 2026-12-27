"""Route by the learner's goal, keeping strategy evidence separate from teaching examples."""

import pytest

from src.coach.video import lesson_for_turn
from src.strategy.videos import search_videos


@pytest.mark.parametrize("question,at", [
    ("存了幾十手 MTT 牌譜，怎樣做有效復盤才知道先修哪個決策？", 848),
    ("為什麼有範圍優勢，卻很少用大尺寸？", 2189),
    ("怎麼衡量一手牌需要多少保護？EQR 能直接告訴我嗎？", 2385),
    ("How do I measure the equity denied by a bet?", 2385),
    ("想學河牌拿有攤牌價值的牌轉詐唬，怎麼看機會成本？", 450),
    ("兩種牌組合數一樣，如何把到達率算進詐唬占比？", 847),
    ("如果把所有同花聽牌都下注，混合策略簡化後要檢查哪條線？", 165),
    ("ICM 全下跟注的勝率門檻怎麼從獎金 EV 換算？", 268),
    ("想學用鎖定節點測對手偏差，為什麼要固定上游到達範圍？", 775),
    ("為什麼翻牌同樣都是小牌，連接性不同會影響超對下注嗎？", 478),
    ("已經棄牌的短碼，為何仍會影響按鈕開池範圍？", 683),
])
def test_search_returns_a_reusable_method_and_a_way_to_check_it(question, at):
    result = search_videos(question, limit=1)
    assert [v["at_sec"] for v in result] == [at]
    lesson = result[0]
    assert lesson["application"] and lesson["boundary"] and lesson["exercise"]
    assert lesson["example"] and lesson["reference_url"]


@pytest.mark.parametrize("question", [
    "假如有效籌碼變成 20bb 呢？",
    "FT 七人，籌碼 18/42/37/28/19/60/21，HJ 的 open range 如何？",
    "如果翻牌跟了，轉牌來 7♥，BB 繼續下注半池，88 怎麼打？",
    "如果轉牌是沒幫助的 4♠，我應該繼續開第二槍詐唬嗎？",
    "這手為什麼只有帶紅心的 AA 選小注？",
    "只要這手保護下注各尺寸的頻率，不用講解。",
    "ICM FT，stack sizes 33,4,7,11,15. HJ all in hero SB call 99",
    "照我的牌局紀錄，哪類問題最常令我掉 EV？",
    "查我的手牌紀錄，哪些失誤最值得先修？",
    "這手 99 的保護價值怎麼算？",
    "那如果是聽花呢？",
    "如果是同花聽牌呢？",
    "如果我 flop raise 33%，turn 要下注多少？",
    "在 turn 這張 K，我正確的詐唬和價值下注範圍呢？",
    "同花牌的範圍哪些要下注哪些要棄牌？為什麼？",
    "這手 A9o 面對全下，底池賠率是多少？",
    "這手 99 面對半池要多少勝率才打平？",
    "這手 AA 在 765 彩虹翻牌打半池還是過牌？",
])
def test_one_node_or_personal_data_is_not_a_request_for_a_method(question):
    from src.strategy.learning_goal import learning_goal

    assert learning_goal(question) == "solver"
    assert lesson_for_turn(question, {"hand": {"game_format": "mtt"}}) is None


def test_command_line_preview_refuses_a_standalone_stack_lookup():
    from src.strategy.videos import video_note

    assert video_note("假如有效籌碼變成 20bb 呢？") is None


@pytest.mark.parametrize("question", [
    "這局還沒結束，先解釋怎麼判斷要不要保護",
    "正在打 MTT，想學如何衡量保護的價值",
    "PLO 的範圍優勢和堅果優勢有什麼區別？",
    "不要用影片，為什麼要保護過牌範圍？",
    "不需要影片，請解釋保護下注怎麼量化。",
    "請勿使用影片。怎麼量化保護下注？",
    "影片不用，怎麼量化保護下注？",
    "我正打錦標賽，給我影片，怎麼量化保護下注？",
    "我現在在牌桌，給我影片，怎麼量化保護下注？",
    "跟我講如何保護帳號，不要被盜",
    "我現在要跟還是棄？請用影片說明河牌我只贏詐唬怎麼算跟注門檻。",
    "我在打錦標賽，快給我影片說明怎麼判斷小盲補齊還是推。",
    "我现在要推还是弃？先说一般怎么判断小盲补齐还是推。",
    "I'm playing an MTT. How should I decide whether to limp from the SB?",
    "對手在等我，給我影片教我短碼小盲怎麼判斷補齊還是推。",
    "轮我了！給我影片，短碼小盲怎麼判斷補齊還是推？",
    "現在換我了，教我短碼小盲怎麼判斷補齊還是推？",
    "我還在比賽，我想用影片學如何量化保護。",
    "練習題我還沒想好，請先給我影片講解底池賠率。",
    "Playing live now, please give me a video of how to calculate pot odds",
])
def test_teaching_words_do_not_override_scope_or_opt_out(question):
    assert not search_videos(question)

@pytest.mark.parametrize("question,topic", [
    ("以前我在其他街拿到兩張同花聽牌，怎麼看哪些牌應該下注哪些該過牌？", None),
    ("這手轉牌雙花，我也想學怎麼比較兩門花色，哪些牌下注更划算？", "two-draw-bluff"),
    ("怎麼區分有攤牌價值的河牌詐唬，跟純空氣的代價？", "bluff-cost"),
    ("大盲防守時只看勝率明明夠，為什麼跟進去常常拿不回來？", "realization"),
    ("复盘怎么验证对手转牌弃牌过多的假设，应该怎么锁定？", "lock-upstream"),
    ("多桌賽每週復盤，要優先練常常小錯還是偶爾大錯？", "review-loss"),
    ("河牌對手錯過的聽牌很多，只贏詐唬時該如何估他打不打得夠？", "missed-draws"),
    ("抽到一張小對子，怎麼測過牌還能贏的時候詐唬成本有多高？", "bluff-cost"),
    ("快到錢圈，輸光的代價為什麼比贏到同量籌碼大？", "stage-pressure"),
])
def test_find_the_lesson_by_the_decision_being_studied(question, topic):
    result = lesson_for_turn(question, {"hand": {"game_format": "mtt"}})
    assert (result or {}).get("key") == topic


@pytest.mark.parametrize("question", [
    "這個 line 到河牌，哪些牌要 bluff，哪些該 give up？為什麼？",
    "Turn 我的過牌和下注範圍各自有哪些？",
    "這把為什麼大盲的頂對要對第二槍加注？",
    "刚才那手为什么要保护，查一下我的下注频率",
    "查我的紀錄，找出上週河牌抓詐輸最多的那幾手。",
    "牌局还在进行中，怎么判断这个牌面有没有范围优势？",
])
def test_review_words_cannot_bypass_a_single_node_or_a_live_request(question):
    assert lesson_for_turn(question, {"hand": {"game_format": "mtt"}}) is None


@pytest.mark.parametrize("question,key", [
    ("在有公對的翻牌全範圍打小，怎麼用不同位置的範圍檢驗？", "paired-flop"),
    ("轉牌配對到中張，跟配對到底張，怎麼分辨誰的三條變多？", "paired-turn"),
    ("翻牌下注被跟，轉牌來高張，為什麼有時該踩煞車？", "overcard-turn"),
    ("翻牌加入第三個人，持續下注怎麼調整？", "multiway-flop"),
    ("為何加注能同時保護跟收價值？", "bet-purpose"),
    ("有強牌我想過牌誘導，怎樣選才不會擋掉他的下注？", "trap"),
    ("同時有順子跟同花聽牌，一張和兩張命中率怎麼算？", "outs"),
    ("How is the equity I need to call different from MDF?", "mdf"),
    ("為什麼有的動作 EV 相同，打出來的頻率卻差了好幾倍？", "mixed-ev"),
    ("為什麼兩個聽牌都八張能中，卻一手加注另一手只跟？", "semi-bluff"),
    ("對手轉牌只跟，怎麼研究河牌有沒有超池下注的空間？", "overbet"),
    ("河牌沒成花，用這門花色詐唬會不會擋到對方的棄牌？", "bluff-suit"),
    ("衛星賽，為什麼拿票前也可能要棄掉超強起手牌？", "ticket"),
    ("我能淘汰短碼，他還敢小開。怎麼看出是否在誘推？", "induce"),
    ("手上有 A 就適合反推嗎？怎麼檢查對手棄牌率有沒有變高？", "reshove-folds"),
    ("錦標賽打到單挑，怎麼研究小盲補齊後的反推？", "hu-limp"),
    ("泡沫期平跟怕後面擠壓，怎麼比較不同賽段？", "flat-risk"),
    ("復盤時遇到對手下了一個解裡顯示 0% 的尺寸，範圍怎麼重建？", "zero-frequency"),
])
def test_new_method_matches_the_causal_question(question, key):
    matches = search_videos(question, limit=1)
    assert [m["key"] for m in matches] == [key]


@pytest.mark.parametrize("question", [
    "河牌我有黑桃 K，單純想確認同花比順子大嗎？",
    "只想知道衛星賽門票能不能轉讓。",
    "怎麼知道過牌後能不能去上廁所？",
    "我在小盲補齊，還有六家沒棄牌，單挑的玩法可以直接照搬嗎？",
    "想學翻牌要不要直接推，把後兩街的錢一次打完才好嗎？",
])
def test_related_vocabulary_alone_does_not_justify_a_reference(question):
    assert not lesson_for_turn(question, None)


@pytest.mark.parametrize("question,expected", [
    ("想學下注者挑詐唬牌的原理，拿 A 會不會反而擋掉太多會棄的手牌？", "bluff-ranks"),
    ("頂對要不要轉牌開第二槍，不同踢腳怎樣影響保護的機會？", "second-barrel"),
    ("單挑，調整對手全下範圍會怎麼改變跟注的盈虧？", "shove-threshold"),
    ("小盲跛入後，大盲全下，怎麼判斷小盲能跟注的範圍？", "shove-threshold"),
    ("我在小盲補齊後面對大盲全下，要怎麼推估我跟推的範圍？", "shove-threshold"),
    ("複盤河牌，只贏對方詐唬，如何按對方下注的尺寸算出我跟注的門檻？", "pot-odds-river"),
    ("河牌怎麼估讓對手空氣牌沒辦法自動賺錢的整體防守率？", "mdf"),
    ("衛星賽，同額門票怎麼算接全下需要的勝率？", "ticket"),
    ("怎麼算每一街走到該路線的權重，再換算各動作的頻率？", "reach"),
    ("兩個同點數組合只換花色，怎麼看不同下注的 EV 差？", "two-draw-bluff"),
    ("兩街要用相同比例打光有效籌碼，要怎麼抓下注尺寸？", "geometry"),
    ("翻牌過回之後 BB 怎麼判斷哪些牌值得轉牌主動打？", "probe-range"),
    ("怎麼學把只算籌碼跟算獎金的壓力分開比較，哪種人最怕出局？", "stage-pressure"),
    ("同樣的牌力，花色不同要怎麼分析河牌抓詐？", "bluff-blockers"),
    ("幫我查這手的踢腳，再教我怎麼分別檢查擋掉對手會跟和會棄的牌。", "bluff-ranks"),
    ("轉牌兩人過回那手，如何判斷大盲在哪些情形適合在翻牌雙方過牌後 probe？", "probe-range"),
])
def test_distinguish_who_is_acting_and_which_quantity_is_wanted(question, expected):
    assert (lesson_for_turn(question, None) or {}).get("key") == expected


@pytest.mark.parametrize("q", [
    "這手 AA 在河牌拿來抓詐到底該不該跟？也請說原因。",
    "這手混頻只想確認是否漏掉其中一種注碼和頻率。",
    "我正在打牌，如何衡量權益剝奪？",
    "我在等對手行動，請解釋 ICM 全下跟注門檻。",
    "It's my action in this tournament, tell me how to measure equity denial.",
    "现在桌上在等我下注，怎么量化保护？",
    "倒數最後十秒，提醒我怎麼估算跟注的門檻。",
])
def test_no_automatic_method_for_an_immediate_decision(q):
    assert not lesson_for_turn(q, {"hand": {"game_format": "mtt"}})



@pytest.mark.parametrize("q,key", [
    ("怎麼分辨他真的會一直跟，還是我只看到他亮出好牌？", "showdown-bias"),
    ("同一類題目重做都會，怎麼驗證換一張翻牌也會分析？", "flop-transfer"),
    ("How do I check whether I memorized a hand instead of learning the spot?", "flop-transfer"),
    ("大盲防守要怎麼按對方開池大小和位置練？", "defense-chart"),
    ("多人平跟，在後位想打成單挑，怎麼估該加到多少？", "iso-size"),
    ("转牌听顺，直接跟不划算，中了之后还要多赢多少？", "implied-odds"),
    ("轉牌落後時怎麼計算隱含賠率？", "implied-odds"),
    ("怎麼估隱含賠率才能知道補牌後要賺多少？", "implied-odds"),
    ("小同花中牌還可能輸更多，反向隱含賠率怎麼算？", "reverse-implied"),
    ("現金桌用小對子等三條，到底需要多少後手才夠？", "set-mine"),
    ("河牌總怕被加就直接攤牌，怎麼知道自己有沒有少收一街？", "thin-value"),
    ("深碼有頂對，翻牌怎樣規劃才不會一路打光？", "deep-plan"),
    ("人家翻牌沒打，下一張我先講話，如何判斷要不要主動出手？", "probe-range"),
    ("對面一出手我就只猜一張牌，怎麼每輪多留幾種可能？", "read-ranges"),
    ("先撇開我的底牌，怎麼看哪一邊比較常拿到超強的牌？", "range-or-nuts"),
    ("大盲跟進的價格很便宜，怎麼知道是否難以回本？", "realization"),
    ("錢圈前，我後面兩個人都只剩很少籌碼，第一個加注前要注意什麼？", "stack-distribution"),
    ("河牌只贏唬人的牌，怎麼算對手得多常在騙才值得付錢？", "pot-odds-river"),
    ("淘汰人能領錢的比賽，要怎麼把頭上的錢換成籌碼？", "pko"),
    ("What makes a good overbet candidate on the river?", "overbet"),
    ("河牌想唬人，手上的 A 和沒中的同花同花色一定更好嗎？", "bluff-suit"),
    ("我平常常跟三四個人一起看翻牌，原本可以下注的小對子要怎麼看？", "multiway-flop"),
    ("怎麼在只發一樣門票的賽事判斷籌碼夠不夠安全？", "ticket"),
])
def test_colloquial_questions_identify_a_method_without_naming_it(q, key):
    assert (lesson_for_turn(q, {}) or {}).get("key") == key


@pytest.mark.parametrize("q", [
    "他常常跟到底，誰會贏？",
    "現金局全下後要發兩次嗎，怎麼看長期期望值？",
    "這手還在等我選，教我判斷河牌薄價值。",
    "我只是要查自己的紀錄，有多少次中三條後遇到加注？",
    "只看昨天這手翻牌面對小注，查我拿 88 過牌跟注的 EV。",
    "單挑誰先行動，我需要規則說明。",
])
def test_anecdotes_and_one_hand_requests_do_not_trigger_method_replies(q):
    assert not lesson_for_turn(q, None)


@pytest.mark.parametrize("q,mode", [
    ("昨天大盲拿 44 跟注，先說我這手還能不能跟，再教我想中暗三條要留多少後手。", "supplement"),
    ("先說我這次轉牌過牌是不是送他白看，接著教我別的牌怎樣判斷需不需要保護。", "supplement"),
    ("先評剛才那把，再教我用沒看過的牌面驗收，不靠背答案。", "supplement"),
    ("怎樣才算學會一類題目，而不是只背這手的答案？", "method"),
    ("不談這手的底牌，怎麼判斷兩邊誰有強牌優勢？", "method"),
    ("一般怎麼量化下注 75% 的保護價值？", "method"),
    ("請用影片解釋河牌下注 33％ 底池，最低防守頻率和跟注勝率的差別？", "method"),
])
def test_compare_the_current_hand_only_when_the_learner_includes_that_goal(q, mode):
    from src.coach.video import response_mode

    assert response_mode(lesson_for_turn(q, {"hand": {"game_format": "mtt"}}), q) == mode


@pytest.mark.parametrize("q,key", [
    ("河牌只贏詐唬，同牌力怎麼根據花色挑可以跟的那幾手？", "catch-removal"),
    ("三個人看翻牌，前面已下注，我夾在中間，為什麼很便宜還不能跟？", "sandwich"),
    ("轉牌超池被跟，河牌中了中對，如何決定要攤牌還是詐唬？", "bluff-cost"),
    ("換一手現金桌，兩家跟進我才加注，先看這次加注，再教我比較隔離的尺寸。", "iso-size"),
])
def test_follow_up_keeps_the_right_actor_and_resets_the_game_for_a_new_hand(q, key):
    old = {"hand": {"game_format": "mtt"}}
    assert (lesson_for_turn(q, old) or {}).get("key") == key


@pytest.mark.parametrize("q,key", [
    ("被動現金桌前面兩個人先平跟，怎樣選牌跟入還是隔離加注？", "overlimp"),
    ("泡沫期身後的人有的比我深，有的比我淺，什麼情況下反而能更積極？", "bubble-attack"),
    ("大盲面對很小的持續下注，怎麼挑沒成牌但適合過牌加注的牌？", "backdoor-raise"),
    ("翻牌大盲面對小注，高牌沒中要怎麼挑跟注或棄牌？", "high-card-call"),
    ("四分之一池時，沒有後門同花怎麼檢查大盲還能過牌加注嗎？", "dry-raise"),
])
def test_change_one_precondition_before_reusing_a_strategy(q, key):
    assert (lesson_for_turn(q, {}) or {}).get("key") == key


@pytest.mark.parametrize("q", [
    "我在按鈕加注，跟了大盲的再加注。翻牌他只打小注，我怎麼挑沒中的高牌跟注？",
    "ITM 錦標賽，小盲平跟後大盲怎麼選牌隔離加注還是過牌？",
    "轉牌落了第三張同花，怎麼挑沒有後門的牌過牌加注？",
])
def test_a_method_with_one_actor_or_pot_type_cannot_authorize_the_opposite(q):
    assert not lesson_for_turn(q, {})


@pytest.mark.parametrize("q", [
    "我翻前開，翻牌沒打，對手轉牌再過來，想看怎麼打第二次機會。",
    "對面一跟，我沒中下一張就不曉得怎麼辦。",
    "兩個人跟了前面加注，後面怎麼抓 squeeze 的大小？",
    "下注太小，是不是就代表他沒有強牌？",
])
def test_similar_phrases_cannot_change_the_action_or_the_aggressor(q):
    match = lesson_for_turn(q, {"hand": {"game_format": "mtt"}})
    assert (match or {}).get("key") not in {"wrong-size", "bluff-blockers", "probe-range", "barrel-plan"}


@pytest.mark.parametrize("q,key", [
    ("怎麼按工作流程分類我複習用的牌？每次都只挑輸最多的底池看，該先修哪裡？", "review-loss"),
    ("在研究小口袋對買 set。要先看還剩多少還是看補多少？", "set-mine"),
    ("為什麼三家看翻牌時，翻前加注者應該少打一點？", "multiway-flop"),
    ("我怎麼把混頻的結果拿來練，照什麼抽？", "randomize"),
    ("河牌對手開大，我怎麼保護自己的轉牌過牌範圍？", "mix-coverage"),
    ("怎麼判斷大盲明明補很少，哪些牌跟了還是打不回來？", "realization"),
    ("兩頭順到底怎麼挑哪些手適合加注，哪些手只跟？", "semi-bluff"),
])
def test_train_a_decision_without_supplying_the_concept_name(q, key):
    assert (lesson_for_turn(q, None) or {}).get("key") == key


@pytest.mark.parametrize("q,concept", [
    ("混合很多動作時，如何按頻率分配亂數？", "依行動頻率分配隨機數區間"),
    ("錦標賽快進錢圈要如何按身後的人調整開池範圍？", "泡沫期依身後籌碼調整開池範圍"),
    ("為什麼三個人看翻牌，持續下注頻率會變低？", "三人池的翻牌持續下注與弱頂對"),
    ("怎麼挑選用來保護過牌範圍的強牌？", "哪些強牌適合過牌誘導下注"),
])
def test_learning_the_method_behind_a_frequency_is_not_a_frequency_lookup(q, concept):
    from src.post_session.study_tools import video_results

    result = video_results(q, concept=concept, limit=1)
    assert [row["concept"] for row in result["results"]] == [concept]


@pytest.mark.parametrize("q,key", [
    ("多人桌都棄到小盲，怎麼比較短碼平跟和直接推？", "sb-limp"),
    ("大盲面對小盲補齊，為什麼籌碼越淺越值得把能過牌的牌拿去推？", "bb-isolate"),
    ("IP 翻牌過回，轉牌他又過。怎麼決定哪些空氣牌適合延遲下注？", "delayed-bet"),
    ("單色翻牌大盲只有一張那門花，面對小注怎麼看花色和點數要跟還是加注？", "one-suit"),
    ("翻牌三張同花，大盲遇到超池，拿一張同花就夠跟嗎？", "one-suit-big"),
])
def test_check_the_second_question_after_a_specific_hand(q, key):
    assert (lesson_for_turn(q, None) or {}).get("key") == key


@pytest.mark.parametrize("q", [
    "這手有一張同花，對手翻牌打超池，我可以跟嗎？",
    "這手大盲面對小盲補齊有幾手可以直接全下？我要看完整範圍。",
    "只查剛才那手的過牌加注頻率，和這手混頻用哪些尺寸。",
])
def test_a_hand_remains_a_lookup_even_if_the_topic_is_supported(q):
    assert lesson_for_turn(q, {"hand": {"game_format": "mtt"}}) is None


@pytest.mark.parametrize("q,key", [
    ("還離 ITM 很遠，我在小盲 18bb。先看這手，再教我短碼補齊和全下怎麼分配。", "sb-limp"),
    ("先看剛才三張梅花我跟得對嗎？然後像這種面，只有一張梅花要怎麼判斷能不能跟？", "one-suit"),
    ("這把先對照 FT 解和純籌碼解。一般怎麼估還有其他短碼時的出局壓力？", "stage-pressure"),
    ("大盲對小盲補進的深度差異，8bb 比 15bb 可以免費過牌，為什麼反而推？我想找比較基準。", "bb-isolate"),
    ("小盲跛入後，怎麼推估從 18bb 變到 11bb 時，大盲全下範圍的變化？", "bb-isolate"),
    ("翻牌雙方過牌。大盲怎麼從兩家範圍比較 Q6s 和 Q7s 在轉牌主動打的利弊？", "probe-range"),
    ("同樣拿 TT，怎麼判斷有沒有紅心 T 對下注頻率的影響？", "two-draw-bluff"),
    ("怎麼比較 JJ 有沒有黑桃 J 對翻牌過牌和下注的影響？", "two-draw-bluff"),
    ("翻牌口袋對，怎麼分析梅花 J 擋住對手哪些組合，對下注有什麼影響？", "two-draw-value"),
    ("對面在我轉牌過回後常常猛打河牌，我要怎麼保護自己的轉牌過牌範圍？", "mix-coverage"),
    ("以後轉牌掉一張 A，我都可以像剛才那樣繼續嚇人嗎？", "overcard-turn"),
])
def test_separate_a_portable_question_from_the_hand_that_prompted_it(q, key):
    lesson = lesson_for_turn(q, {"hand": {"game_format": "mtt"}})
    assert (lesson or {}).get("key") == key


@pytest.mark.parametrize("q", [
    "我還在牌桌，先不用管這手，再教我一般怎麼判斷混頻的 EV 一不一樣？",
    "PLO 當中，怎麼區分過牌範圍保護的原因？",
    "HT 當下這手等我決定，教我怎麼在盲戰快速判斷。",
    "盲戰已經 ITM，有獎金跳級，BB 免費過牌還是全下？",
    "泡沫小盲跛入，怎麼推估大盲全下範圍隨籌碼變化？",
    "為什麼這手 KK 有紅心 K 才高頻下注？",
    "這手翻牌兩人過牌，為什麼大盲轉牌 K5s 要主動打？",
    "小盲跛入，大盲 13bb 全下範圍長怎樣？",
    "決賽桌小盲跛入後大盲全下，怎麼推估小盲跟注的範圍？",
    "翻牌上有梅花 A 擋住對手哪些組合，會影響對手下注嗎？",
])
def test_method_prompts_cannot_bypass_the_original_scope(q):
    assert lesson_for_turn(q, {}) is None


def test_preflop_squeeze_does_not_give_the_small_blind_the_big_blind_example():
    lesson = lesson_for_turn("一開一跟，在小盲想拿同花牌擠壓，怎麼挑阻擋牌？", {})
    assert lesson is None or lesson["key"] != "multi"


@pytest.mark.parametrize("q,key", [
    ("中小口袋對，怎麼估翻牌免費讓人看一張會有多傷？", "protection"),
    ("我想練估底池，常到河牌才發現後手太少，怎麼心算？", "river-plan"),
    ("想把中對給免費牌的代價和保護區分，怎麼估算過牌有多傷？", "protection"),
    ("大盲要湊翻牌過牌加注範圍，強牌已選好，還要怎麼挑半詐唬的聽牌？", "semi-bluff"),
    ("盲打盲遇到泡沫，誰蓋誰對兩個盲位的風險有什麼影響？", "bvb"),
    ("河底只贏偷雞的牌要怎麼把下注額換成跟注門檻？", "pot-odds-river"),
    ("怎麼辨別對方很黏是剛好拿到牌還是我能真的少唬？", "showdown-bias"),
    ("同一個牌有跟有加，紅綠各半，怎麼看哪個可以固定做？", "mixed-ev"),
    ("先查這手河牌的跟注，再帶我算抓雞要抓對幾成。", "pot-odds-river"),
])
def test_reasoning_about_a_group_of_hands_can_follow_a_request_for_one_hand(q, key):
    assert (lesson_for_turn(q, None) or {}).get("key") == key


def test_a_barrel_is_not_a_check_raise():
    q = "BTN 翻牌小打被跟，轉牌我第二槍要打多少？再教我如何分類各種轉牌。"
    assert (lesson_for_turn(q, {}) or {}).get("key") != "turn-xr"


@pytest.mark.parametrize("q,key,at", [
    ("翻牌有兩張同花，下注大小與整體範圍打法會有什麼影響？", "two-tone", 3300),
    ("同樣點數的翻牌，從彩虹面變成聽花面，要怎麼比較下注頻率和尺寸？", "two-tone", 3300),
    ("Does a two-tone flop always call for a larger c-bet size?", "two-tone", 3300),
    ("同一面有兩種尺寸時，怎麼分哪手價值牌要下大注、哪些詐唬拿去下小注？", "split-sizes", 1555),
    ("先看這手翻牌怎麼打，再教我怎麼把範圍拆成小注跟大注。", "split-sizes", 1555),
    ("全下被跟有攤牌權益時怎麼反推打平所需的棄牌率？", "shove-folds", 1726),
    ("翻前用小 A 同花反推，要怎麼估至少得偷到幾次才補得回被跟的損失？", "shove-folds", 1726),
    ("先查這手 A5s 推得好不好，再教我怎麼反算全下需要多少棄牌率。", "shove-folds", 1726),
    ("How much fold equity does a shove need to break even when called with a draw?", "shove-folds", 1726),
    ("我在大盲，怎麼從開池範圍和跟推範圍重算拿 A 阻擋後反推能逼走多少牌？", "reshove-folds", 623),
    ("先查這手，再教我怎麼把整場的失誤分堆挑重點。", "review-loss", 848),
])
def test_retrieve_the_decision_test_instead_of_a_similarly_named_measure(q, key, at):
    lesson = lesson_for_turn(q, {})
    assert (lesson or {}).get("key") == key
    assert lesson["at_sec"] == at


@pytest.mark.parametrize("q", [
    "這手 A5s 反推能不能讓他棄掉足夠的牌？",
    "這手兩張同花翻牌，我的 KQ 應該打多少？",
    "只查這個節點，小注和大注各用哪些詐唬？",
    "兩人後面還有一家能跟，底池是多人，單挑的全下打平棄牌率可以直接用嗎？",
    "決賽桌 ICM 壓力下全下打平需要多少棄牌率？",
])
def test_specific_actions_and_incompatible_fold_thresholds_stay_out(q):
    assert lesson_for_turn(q, {}) is None


@pytest.mark.parametrize("q,key", [
    ("混合行動何時能固定做，何時應保留隨機頻率？", "mixed-ev"),
    ("錦標賽離錢圈還遠，小盲剩十幾盲時怎麼分配補齊、開池和全下？", "sb-limp"),
    ("衛星賽，拿票機率很高時怎麼估值不值得接蓋住我的全下？", "ticket"),
    ("翻牌兩個盲都跟了，為什麼偷池和單挑不一樣？", "multiway-flop"),
    ("怎麼用一個 00 到 99 的數字同時抽過牌和兩種下注？", "randomize"),
    ("轉牌掉 A，平均牌力領先跟最強的牌多，對超池有什麼差別？", "range-or-nuts"),
    ("轉牌出第二門花，怎麼看我手上擋掉哪些對手會跟的聽花？", "two-draw-value"),
    ("四人搶三張一樣的票，拿票機率高時怎麼估接推要的勝率？", "ticket"),
    ("前面都棄牌，快進錢圈，CO 小額開池，怎麼量大盲和 CO 兩邊的風險溢價？", "blind-pressure"),
    ("三種行動的比例，要怎麼用抽一個 00 到 99 的數字分配給小注、大注和過牌？", "randomize"),
    ("前面都棄給小盲。強牌也要補齊嗎？如果我都先推，大盲能怎麼利用我？", "sb-limp"),
    ("短碼小盲如何分配補齊和直接全下的強牌，應對大盲反推？", "sb-limp"),
    ("接到一堆錯牌，常犯的小錯跟偶爾的大錯，複習時要先排哪一類？", "review-loss"),
    ("每週重看錯牌，常犯的小錯和偶爾的大錯，要先花時間修哪種？", "review-loss"),
    ("小注跟大注都能選，從哪幾步判斷哪些牌付得起大注？", "split-sizes"),
    ("賽後回看，泡沫大盲蓋住短碼，對方小開像在等我推，怎麼分辨他是不是誘推？", "induce"),
    ("大盲翻牌跟了小注，轉 7 配對。我怎麼從上一街看哪家三條更多？", "paired-turn"),
    ("拿中對怕被超車，對手哪些牌會棄才算保護到？", "protection"),
    ("雙花面怎麼挑聽花過回？例如 40bb 按鈕位 A5s 在這手各過幾成？", "two-draw-bluff"),
    ("按鈕 12bb，小盲補齊還是推各幾成？平常怎麼挑強牌放進補齊範圍？", "sb-limp"),
    ("拿 AA 我很容易在三張小牌上打光。怎麼看哪些翻牌湊在一起其實很危險？", "low-connected"),
])
def test_matching_a_mechanism_must_preserve_the_question_scope(q, key):
    assert (lesson_for_turn(q, {}) or {}).get("key") == key


@pytest.mark.parametrize("q", [
    "拿票機率很重要的衛星賽，怎麼估接推要有多少勝率？",
    "翻牌兩個盲都跟，怎麼估一槍就偷到的機會？",
    "翻牌都過到按鈕，打完被跟，轉牌大盲過牌。按鈕打超池的判準是什麼？",
])
def test_no_chip_pot_odds_or_heads_up_probe_for_an_incompatible_question(q):
    assert not {r["key"] for r in search_videos(q)} & {"pot-odds", "probe", "probe-high", "multi"}


@pytest.mark.parametrize("q,key", [
    ("大盲面對轉牌第二槍，拿頂對怎麼判斷跟注？", "second-barrel"),
    ("錦標賽，面對小盲補齊，大盲該用哪些牌反推？", "sb-limp"),
    ("請說明河牌只差花色的下注 EV 怎麼比較？", "two-draw-bluff"),
    ("多人池全下範圍變窄時的跟注門檻怎麼算？", "shove-threshold"),
    ("ICM 影響下對手全下範圍變窄時該如何調整跟注門檻？", "shove-threshold"),
    ("翻牌下注被跟，轉牌大盲過牌，我怎麼判斷打第二槍的尺寸？", "probe-high"),
    ("衛星賽發門票，接推需要的勝率怎麼估？", "pot-odds"),
    ("衛星賽，拿票機率高時跟全下需要多少勝率？", "shove-folds"),
    ("小盲翻前拿 A5s 擠壓，怎麼看擋到了哪些冷跟者的強牌？", "test-blocker"),
    ("轉牌出第二門花，我手上的 A 怎麼看擋掉的聽牌？", "test-blocker"),
    ("按鈕開池兩個盲都跟。翻牌都過到我，如何估兩家同時棄牌機率？", "probe-high"),
    ("錦標賽只剩最後兩人，小盲補齊後再推怎麼分配？", "sb-limp"),
    ("決賽桌獎金跳級明顯，前面都棄到按鈕。中碼怎麼看後面盲位的短碼來選開池牌型？", "short-blind"),
])
def test_selecting_an_exact_title_cannot_override_seat_street_or_pricing(q, key):
    from src.strategy.video_knowledge import KNOWLEDGE

    concept = KNOWLEDGE[key][0]["concept"]
    assert key not in {r["key"] for r in search_videos(q)}
    assert not search_videos(q, concept=concept)


@pytest.mark.parametrize("question,lesson", [
    ("昨天 BTN 20bb 拿 QTs，前面都棄牌。可以推嗎？有超短碼時，中碼為什麼怕被大碼反打？",
     "有超短碼時，中碼為什麼怕被大碼反打？"),
    ("昨天按钮开到 2.5bb，BB 拿 9♠8♠。我该加注吗？大盲拿顺子听牌过牌加注时，怎么挑组合？",
     "大盲拿顺子听牌过牌加注时，怎么挑组合？"),
    ("I had QQ at SPR 1. Should I have jammed? How does SPR affect commitment with overpairs?",
     "How does SPR affect commitment with overpairs?"),
    ("Yesterday I had AdJc, should I barrel? How do I pick kickers for thin value on paired turns?",
     "How do I pick kickers for thin value on paired turns?"),
    ("小盲補齊前怎麼安排接推的牌？能查昨天我拿 66 接推的 EV 嗎？",
     "小盲補齊前怎麼安排接推的牌？"),
    ("請查這手加注的 EV。頂對遇到翻牌過牌加注怎麼選踢腳？",
     "頂對遇到翻牌過牌加注怎麼選踢腳？"),
    ("先查這手轉牌對不對。河牌怎樣的局面可以等對手詐唬？順便查我跟注的 EV。",
     "河牌怎樣的局面可以等對手詐唬？"),
    ("How do I size my small blind opens at different stack depths? Was my raise a mistake in the hand I uploaded?",
     "How do I size my small blind opens at different stack depths?"),
    ("Was I wrong to fold in the last hand? Why does folding show zero if money already went in?",
     "Why does folding show zero if money already went in?"),
    ("回看這手，翻牌為什麼要加注？那河牌我該怎麼打？", None),
    ("昨天打錦標賽，翻牌兩邊都過。轉牌來 K，怎麼判斷先下注會不會比較好？", None),
    ("先算昨天那手的 EV。頂對遇翻牌反加，除了踢腳還要看什麼才好？",
     "頂對遇翻牌反加，除了踢腳還要看什麼才好？"),
    ("Can you check my call with QQ? I'm confused. Why does folding have zero EV?",
     "Why does folding have zero EV?"),
    ("昨天按鈕 25bb 拿 55 跟了，這手對嗎？小對子想跟進去等暗三，要多少後手才划算？",
     "小對子想跟進去等暗三，要多少後手才划算？"),
    ("轉牌發第三張同花，手上沒有那個花色的頂對要怎麼打？上場 35bb 我拿 AK，他又過牌，我該下注嗎？",
     "轉牌發第三張同花，手上沒有那個花色的頂對要怎麼打？"),
    ("昨晚我 21bb 在大盲拿 AK，棄給小盲全下太緊嗎？為什麼泡沫期能主動推卻不能接推？",
     "為什麼泡沫期能主動推卻不能接推？"),
    ("上週拿 KQ 被加注，我跟注錯了嗎？多人池拿超對，怕被追過就該打更大嗎？",
     "多人池拿超對，怕被追過就該打更大嗎？"),
    ("我大盲拿 AQ，按鈕開 2bb，我該跟嗎？那轉牌這張要打大嗎？", None),
    ("昨天我在按鈕剩 28bb 拿 ATo，這手小開對嗎？表裡只有 25 跟 30 兩種，複盤遇到籌碼深度卡在中間怎麼處理？",
     "複盤遇到籌碼深度卡在中間怎麼處理？"),
    ("我這把拿 88 要跟嗎？為什麼？", None),
    ("這手 KK 打半池太大嗎？翻牌什麼情況可以整個範圍都下小注？",
     "翻牌什麼情況可以整個範圍都下小注？"),
    ("Last night I faced a 12bb river bet. What price was I getting? How do I estimate pot odds in my head?",
     "How do I estimate pot odds in my head?"),
    ("幫我查最近一萬手 BTN 偷盲率。盲位很愛反打，按鈕要先砍掉哪些開池牌？",
     "盲位很愛反打，按鈕要先砍掉哪些開池牌？"),
    ("我這個月河牌被抓了幾次詐唬？河牌拿空氣下兩倍池，要讓對方蓋幾成才回本？",
     "河牌拿空氣下兩倍池，要讓對方蓋幾成才回本？"),
    ("How often did I double barrel last week? What makes a good turn overbet spot?",
     "What makes a good turn overbet spot?"),
    ("上次傳的 AA 那手，幫我確認轉牌是不是我先過牌。看回放的時候，怎麼從前兩街的動作縮小對手範圍？",
     "看回放的時候，怎麼從前兩街的動作縮小對手範圍？"),
    ("上週那手，先幫我查 AA 是不是小開。轉牌什麼情況下這手能推？", None),
    ("Can you check my last hand? What makes this turn a good barrel for me?", None),
    ("這手 AQs 要加注嗎？那這手如果加注，怎麼處理對手的全下？", None),
    ("這手用什麼頻率下注？怎麼算我這裡平跟的 EV？", None),
])
def test_only_detach_a_second_self_contained_teaching_question(question, lesson):
    from src.strategy.learning_goal import learning_goal
    from src.strategy.video_query import separate_lesson

    assert separate_lesson(question) == lesson
    if lesson:
        assert learning_goal(question) == "mixed"


@pytest.mark.parametrize("q", [
    "幫我把上週存的決賽桌牌譜照比賽分開，整理成每場一個檔。",
    "Do you still have the note I wrote about the player on my left at Friday's final table?",
    "Can you pull my last 20 online hands where I check-raised the turn and list the hand IDs?",
    "我先自己複盤，這次不要再補策略、教材或例題，只要回個收到就好。",
])
def test_personal_file_and_history_requests_do_not_receive_public_lessons(q):
    from src.post_session.study_tools import video_results

    assert not video_results(q)["results"]
    assert lesson_for_turn(q, None) is None


@pytest.mark.parametrize("question", [
    "錦標賽有人籌碼不夠，只全下多了一點，為什麼有人不能再加注？",
    "賞金賽三家全下，我只贏了邊池，如何判斷有沒有淘汰到人？",
    "固定賞金怎麼換成籌碼來估跟注門檻？",
    "全下調整後那條線也連跌，為什麼還會有運氣的成分？",
    "Why do two short-deck ranking charts disagree about flushes?",
])
def test_missing_rules_must_not_fall_back_to_similar_poker_words(question):
    assert not search_videos(question)


@pytest.mark.parametrize("question,expected", [
    ("衛星賽湊到指定籌碼就拿票離桌，等別人出局還有用嗎？", "目標籌碼"),
    ("玩四張奧馬哈，桌面四張黑桃，底牌只有黑桃 A，為什麼沒有同花？", "兩張底牌"),
    ("翻牌沒打光，可以用補牌張數乘四來跟這一注嗎？", "乘四"),
    ("大盲兩頭順過牌加注要怎麼挑花色？", "兩頭順"),
    ("同樣打一萬手，波動比較大的玩家估計勝率會有什麼差別？", "勝率"),
])
def test_use_the_relevant_rule_when_a_similar_example_would_mislead(question, expected):
    from src.post_session.study_tools import video_results

    hit, = video_results(question, limit=1)["results"]
    assert expected in hit["concept"]


@pytest.mark.parametrize("question,expected", [
    ("旋風賽我在小盲，遇到幾乎都過牌的大盲，怎麼調整補齊範圍？", "小盲先加"),
    ("剩十幾個盲，小加注再棄牌比一開始就全下有什麼好處？", "最小加注被推再棄"),
    ("泡沫期下一手要繳大盲和前注，只看現在的 ICM 會漏掉什麼？", "盲注"),
    ("格子裡 AJs 有一半下注，點開其中一種花色卻全過牌，那格數字怎麼來的？", "花色"),
    ("How does SPR affect commitment with overpairs?", "超對"),
    ("Why do suited connectors lose value as stacks get shallow at a fixed open size of 2bb?", "同花"),
    ("With 75bb left in a 50bb pot, how do I work out the same pot fraction over two streets?", "幾何"),
    ("河牌防守三分之一跟單手要贏四成才能跟，兩個數字怎麼分？", "最低防守"),
    ("兩個尺寸的使用率對調，但 EV 差很小，我該怎麼判斷要不要背？", "頻率"),
    ("河牌聽花沒中時，抓詐唬的牌拿著同花 A 有什麼影響？", "落空"),
])
def test_a_detail_about_the_choice_weighs_more_than_a_common_action(question, expected):
    from src.post_session.study_tools import video_results

    preview, = video_results(question, limit=1)["results"]
    assert expected in preview["concept"]

@pytest.mark.parametrize("q", [
    "我上週打了幾次，順便幫我查昨天在 BTN 拿 AKo 面對 BB 反推的 EV。",
    "統計我上週在 BB 防守幾次，再分析我昨天在 CO 拿 KdJh 開池到 2.3bb 大盲跟注翻牌 As7d3d 的策略。",
])
def test_record_counts_do_not_hide_a_separate_new_hand(q):
    from src.strategy.learning_goal import standalone_topic

    assert standalone_topic(q) is None

@pytest.mark.parametrize("q, expected", [
    ("這手只看 solver，不要查我的帳本。", False),
    ("昨天我這手的 EV 損失是多少？", False),
    ("我昨天那手先不查紀錄，直接解釋河牌價格", False),
    ("昨天這手我跟了，跟我上週大盲平均 EV 損失比起來怎樣？", True),
    ("請分析這手，再比較我最近 7 天 BB 防守的 EV 損失與樣本數", True),
    ("上週我這手的勝率是多少？", False),
])
def test_personal_statistics_need_an_independent_records_request(q, expected):
    from src.strategy.learning_goal import requests_records

    assert requests_records(q) is expected
