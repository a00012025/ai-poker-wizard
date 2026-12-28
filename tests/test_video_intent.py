"""The same poker words can describe different decisions. Check the lesson, not the title alone."""
import pytest

from src.post_session.study_tools import video_results


@pytest.mark.parametrize("question", [
    "帮我数数最近一千手我在河牌面对超池一共几次，跟了几次，跟完赢了几次。",
    "統計我過去半年在人頭賽拿過幾次賞金，有多少是在泡沫期？",
    "我這個月小盲先平跟、被大盲再加注，總共多少次？",
    "我這手在等對手回應，現在要不要接大盲全下？",
    "我還沒決定要不要跟推，小盲補齊後能不能跟？",
    "哈哈今天桌上三個人頭像都是同一隻橘貓，還以為我網路又卡住了。",
    "月底報表終於交出去了！我先去樓下買鹽酥雞，晚點見。",
    "Excel 比賽名單怎麼把多次報名日期合在同一格？",
    "我想把 Poker 的活動影片遮掉真名，大家移動時要怎麼追蹤馬賽克？",
    "多桌撲克賽程表我要把第二個時區顯示在同一個格子裡，Excel 能辦到嗎？",
    "昨天 TM54672 我在小盲拿 A5s，跟注跟全下各幾趴？",
    "幫我查昨天第 4281 手翻牌下注 33% 的 solver EV，直接給數字就好。",
    "手牌編號 5823，給我轉牌跟注和加注兩個動作的 EV。",
    "只幫我把 125 美元買入乘以 18 場，先不要算抽水。",
    "河牌對手下注前底池 840，他下注 420。我只想知道跟注的損益兩平勝率到小數點後兩位，免解釋。",
    "I finished my river bluff-catching drill yesterday but the completion badge is gone. Where can I report this account issue?",
    "I only want the pot odds on this river, not an explanation.",
    "決賽桌 4bb 的 UTG 拿 A8s，為何 FGS 在這手要推？給我 solver EV。",
    "12bb HJ 整體範圍哪些牌要 limp、raise 或 all in？為什麼？",
    "只要 solver 的河牌薄價值下注頻率，別講概念。",
    "我正在決賽桌打牌，4bb UTG 快升盲，為何 FGS 要我直接推？",
    "我現在在決賽桌上打牌，4bb UTG 快升盲，為何 FGS 要我直接推？",
    "我正在現金桌上打牌。河牌薄取值怎麼考慮位置？",
    "我正在 FT 打牌，4bb UTG 快升盲，為何 FGS 要開推？",
    "我正在決賽桌打 MTT，4bb UTG 快升盲，為何 FGS 要開推？",
    "Skip the video. 決賽桌 4bb UTG 快升盲，為何 FGS 要開推？",
    "決賽桌 4bb UTG 快升盲，為何 FGS 要開推？不用附 video.",
    "決賽桌 4bb UTG 快升盲，為何 FGS 要開推？What is the jam freq?",
    "決賽桌 4bb UTG 快升盲，為何 FGS 要開推？推的百分比？",
    "決賽桌 4bb UTG 快升盲，為何 FGS 要開推？推的比例？",
    "決賽桌 4bb UTG 快升盲，為何 FGS 要開推？Show the EVs for both actions.",
    "決賽桌 4bb UTG 拿 A10s，為何 FGS 建議開推？",
    "決賽桌 4bb UTG 拿 A-8 同花，為何 FGS 建議開推？",
    "決賽桌 4bb UTG 拿一對八，為何 FGS 建議開推？",
    "決賽桌 4bb UTG 拿口袋七，為何 FGS 建議開推？",
    "決賽桌 4bb UTG 拿 A♣ 與 8♣，為何 FGS 建議開推？",
    "決賽桌 4bb UTG A♣ 與 8♣，為何 FGS 建議開推？",
    "決賽桌 4bb UTG A♣ 和 10♣，為何 FGS 建議開推？",
    "決賽桌 4bb，為何 FGS 建議 UTG 用 A 8 開推？",
    "決賽桌 4bb UTG 拿 A 8，為何 FGS 建議開推？",
    "拿同花小 A（A5s），為什麼要 4bet？",
    "為什麼拿同花小 A 的 A5s 要 4-bet？",
    "我還在決賽桌上，4bb UTG 快升盲，為何 FGS 要開推？",
    "決賽桌 4bb UTG 拿 10♣10♥，為何 FGS 建議開推？",
    "決賽桌 4bb UTG 拿 紅心 A 黑桃 8，為何 FGS 建議開推？",
    "決賽桌 4bb UTG 下手是大盲，為何 FGS 要我直接推？要推幾％？",
    "決賽桌 4bb UTG 快升盲，為何 FGS 要我直接推？請給我推和棄的期望值。",
    "河牌抓詐唬，手裡有阻擋牌，跟注只要 EV 就可以。",
    "決賽桌 4bb，為何 FGS 建議 UTG 開推？給我推和棄的 EV。",
    "河牌抓詐唬，手裡有阻擋牌，跟注只要 EV 就好。",
    "河牌抓詐唬，手裡有阻擋牌，只要補上跟注 EV 就好。",
    "河牌抓詐唬，手裡有阻擋牌，只要前面兩個動作的 EV 就好。",
    "PKO 小盲面對大盲全下能淘汰就該多跟嗎？給我跟注率。",
    "PKO 小盲面對大盲全下能淘汰就該多跟嗎？給我 call range。",
    "泡沫期的累進賞金賽，面對短碼開池，能淘汰他就該多用弱牌再加注嗎？哪幾張牌？",
    "PKO 小盲面對大盲全下能淘汰就該跟嗎？跟注頻率幾趴？",
    "At 80bb with A5s on the BTN, why does this combo 4-bet? Just give the frequency.",
    "這手拿 KQ 平跟很常被支配嗎？幫我看我這手跟注的 EV。",
    "翻牌圈我選的動作很少出現，可是它跟最常用動作的期望值很接近，這手該怎麼評估錯誤大小？",
    "How much did I lose to my all-in EV line over the last thousand hands?",
])
def test_study_search_does_not_answer_a_private_metric_or_pending_action(question):
    assert not video_results(question)["results"]


@pytest.mark.parametrize("question,terms", [
    ("小口袋對跟進去拚暗三條，錦標賽怎麼算值不值得？假如對方比我短很多呢？", ["命中", "跟注額"]),
    ("比賽一開始一百多 BB，現在只剩二十幾 BB，同花連張翻前為何差很多？", ["深", "淺", "同花連張"]),
    ("In a three-way pot, how do I calculate calling odds if someone can still act behind me?", ["身後", "加注"]),
    ("河牌聽花沒到，我拿兩種頂對都只能抓詐唬，一種有那門花的 A，一種沒花。這種 blocker 怎麼看？", ["抓詐", "同花", "詐唬"]),
    ("兩邊翻牌都過，轉牌我在位置上拿空氣，怎麼評估是不是適合補打？", ["過回", "轉牌", "詐唬"]),
    ("複盤三個人看翻牌，面對前面下注要不要跟，後面一個還沒講話該怎麼算？", ["身後", "加注"]),
    ("小口袋對只要中一次三條就能賺嗎？跟進去之前還要看什麼？", ["暗三", "擠壓"]),
    ("泡沫期自己推和跟別人推，為什麼差這麼多？", ["棄牌", "跟推"]),
    ("如何在快关报名才买入跟早点打之间选择？", ["報名", "入場"]),
    ("In a node lock, does it matter which hands fold if I get the total fold % right?", ["棄牌", "組合"]),
    ("複盤別人常常打四成，Wizard 只有三成跟七成。直接選最接近的可靠嗎？", ["近似", "誤差", "實際金額"]),
    ("大盲跟完翻牌之後，轉牌怎麼知道什麼牌面可以先領打？", ["轉牌", "領打"]),
    ("How do you pick which ace highs to c-bet?", ["高牌", "攤牌價值", "踢腳"]),
    ("練題的分數越來越好，怎麼拿實戰的 EV 損失來檢查？", ["分數", "題數", "實際牌譜"]),
    ("平日只剩二十分鐘，一週怎麼安排練題跟實戰才不會忘？", ["練習", "反覆", "忘"]),
    ("我在 Wizard 練習，EV 掉很多的題和常犯小錯的題要先挑哪種？", ["損失", "決策"]),
    ("練 Wizard 同一手 60% bet 跟 40% check，怎麼練才記得住這些混合頻率？", ["混合頻率", "練習"]),
    ("三個人都還在池裡，有效籌碼到底看誰的？", ["有效", "兩盲"]),
    ("最近沒跑深，怎麼分辨是技術打壞了還是倒楣而已？", ["決策", "當下", "結果"]),
    ("錦標賽我自己有五十個大盲，後面兩位都是短碼，看起手表要用誰的籌碼？", ["有效", "大盲", "小盲"]),
    ("實戰的籌碼深度如果在兩個選項中間，復盤做近似要小心什麼？", ["深度", "籌碼"]),
    ("錦標賽有人只開兩倍，有前注時大盲是不是任何牌都能跟？和小額現金桌為什麼不一樣？", ["抽水", "前注", "門檻"]),
    ("拿 A 高聽花沒到，白板河牌要試著偷還是過回去？", ["過", "詐唬", "A 高"]),
    ("翻牌兩張同花，只有 A 高聽花，我過了再加還是過了跟要看什麼？", ["加注", "踢腳", "聽花"]),
    ("對面從翻牌一路打到底，抓詐唬前怎麼看他價值牌夠不夠？", ["河牌", "兩對", "詐唬"]),
    ("flop bet small, turn brick, why overbet the turn?", ["轉牌", "超池", "小注"]),
    ("幾百手紀錄裡只挑最後出局的牌，想重新安排複盤優先順序要從哪裡挑？", ["損失", "次數"]),
    ("拿同花連張遇上大額 3bet，要怎麼看跟完的後手夠不夠？", ["同花連張", "跟", "後手"]),
    ("我在小盲，前面一開一跟，選牌擠壓要考慮什麼？", ["小盲", "擠壓"]),
    ("我翻牌過回去，他又過給我，轉牌想開始偷怎麼挑牌？", ["延遲", "轉牌"]),
    ("對手翻牌在後面過回來，轉牌哪些牌適合我先打？", ["轉牌", "大盲"]),
    ("翻牌三人池拿超對，要為了保護下大一點嗎？", ["超對", "多人"]),
    ("剛進錢圈短碼為何能開始接全下？", ["風險溢價", "跳獎"]),
    ("平常翻前拿不同花 KQ 在中位跟前位，常常被 AK 壓著打，問題在哪？", ["KQ", "前位"]),
    ("河牌對手只點一點，拿一對要考慮薄價值加注嗎？", ["河牌", "加注", "小注"]),
    ("My hand history says the bet was 68% but I can only choose 50% or 75% in the trainer. Can I map to the closest size?", ["尺寸", "實際"]),
    ("小口袋對想等中一張才繼續，身後剩幾倍才划算？", ["暗三", "命中"]),
    ("小盲為什麼拿強牌有時也只是補半顆給大盲看牌？", ["補", "大盲"]),
    ("大盲防守，前面有人加又有人跟，多一個人怎麼影響我的價格？", ["大盲", "跟注", "多人"]),
    ("我在大盲，對手在後面翻牌過回來，轉牌什麼時候可以偷一槍？", ["大盲", "轉牌"]),
    ("I defend my BB and the button checks back the flop. How do I choose turns to stab?", ["大盲", "轉牌"]),
    ("我在按鈕翻牌過回去，大盲轉牌再過給我，什麼時候適合補打一槍？", ["轉牌", "延遲"]),
    ("翻牌有三四個人看，我完全沒中，還能像兩人時一樣試著偷嗎？", ["多人", "詐唬"]),
    ("公牌是對子，為什麼翻牌可以全打小小的？", ["成對", "翻牌", "小注"]),
    ("轉牌抽花對手直接推滿池，我用九張乘四抓跟注賠率有哪裡錯？", ["九", "河牌", "一張"]),
    ("河牌我先下注，平常很被動的人卻突然加我，一對要怎麼考慮？", ["河牌", "加注", "棄"]),
    ("河牌沒中花，拿到這個花色反而比較不該抓他嗎？", ["花", "詐唬", "擋"]),
    ("推得出去卻不見得接得回來，錢圈泡沫為什麼更明顯？", ["棄牌", "推"]),
    ("人頭賽，他籌碼比我多一點點，拼贏可以把賞金算進去嗎？", ["淘汰", "賞金"]),
    ("衛星賽每個人都拿一張票，連 AA 都有可能要丟，為什麼？", ["門票", "棄牌"]),
    ("軟體說他面對再加注棄牌率高，總共才兩百手，怎麼知道能不能信？", ["樣本", "機會"]),
    ("同一手牌我在大盲，再補一個就可以跟，想換前面開池的人練練看差別。", ["位置", "防守"]),
    ("深碼拿小對子平跟等暗三，除了夠深還要看什麼？", ["暗三", "擠壓"]),
    ("河牌没中花我常拿来偷。复盘时怎么看哪些应该放弃？", ["詐唬", "轉牌", "同花"]),
    ("复盘怎么从记录里挑出原本可以挤压却跟注的牌？", ["篩選", "擠壓"]),
    ("赏金赛要接短码的推，后面还没说话的人有什么影响？", ["賞金", "後"]),
    ("小盲平進來我就點過，想從大盲玩主動點，哪些牌拿去打回去？", ["大盲", "隔離"]),
    ("小盲補那半顆，還沒補前怎麼挑能接大盲推的牌？", ["補", "推"]),
    ("前面都沒人入池，小盲跟按鈕位為什麼跛入成本不一樣？", ["按鈕", "小盲", "成本"]),
    ("Why not just jam or fold on the button with 14 bigs? How do I choose hands for a small open?", ["小", "推"]),
    ("How do I size my small blind open as stacks get deeper?", ["小盲", "深", "開"]),
    ("PKO 淘汰人有一半掛自己頭上，在判斷要不要跟推的時候也能算嗎？", ["掛", "立即"]),
    ("快進錢了，偷盲要看身後誰比我多嗎？", ["開池", "身後"]),
    ("快進錢圈，主動推和接別人推，為什麼標準不同？", ["棄牌", "跟推"]),
    ("決賽桌跳獎變大時怎樣判斷哪個對手能對我施壓？", ["溢價", "對手"]),
    ("頂對都拿去保護過牌範圍，會不會讓人免費看牌太吃虧？", ["頂對", "保護"]),
    ("決賽桌我籌碼排第二，第一名坐我左邊，我該怎麼調整開池？", ["第二", "領先"]),
    ("賞金很誘人但後面還沒說話的大碼會怎樣改變我的跟注？", ["賞金", "後"]),
    ("同花小 A 反加，較大的同花 A 反而先跟。踢腳比較小有什麼好處？", ["支配", "跟"]),
    ("大盲跟注後在 K72 彩虹面反加，幾乎沒聽牌要去哪裡找詐唬？", ["後門", "加注"]),
    ("轉牌又來了翻牌最小那張，為啥大盲跟完翻牌會搶先打？", ["三條", "轉牌"]),
    ("How do I choose my flop sizing out of position in a 3bet pot?", ["下注", "三注"]),
    ("When they check twice after I check back, which turns are bad for a delayed bet?", ["過牌", "轉牌"]),
    ("河牌已經走到最後，拿中等對想等他唬爛和自己主動收價值，怎麼估哪個好？", ["詐唬", "下注"]),
    ("河牌一對想偷打薄薄的，只有一個爛對會付錢就值得嗎？", ["弱", "跟注"]),
    ("翻牌拿頂對碰到過牌加注，要怎麼挑能扛得住的踢腳？", ["頂對", "加注"]),
    ("翻牌三張同花，我手上已經是順子，還能收幾街價值？", ["順子", "同花"]),
    ("錦標賽 CO 跟按鈕再加注，三注池的單色翻牌拿順子，為什麼可以領打？", ["順子", "領打", "按鈕"]),
    ("轉牌第三張同花色，我剛好成順，分兩條街收錢有什麼好處？", ["順子", "轉牌", "後手"]),
    ("神秘賞金大包陸續抽走後，跟短碼推的誘因怎麼變？", ["平均", "獎包", "短碼"]),
    ("小盲補齊大盲過牌的池，雙方翻牌都過，怎麼評估轉牌大牌來了幫誰？", ["補齊", "翻牌", "轉牌"]),
    ("在河牌沒聽到花，反正都沒攤牌價值就要偷嗎？", ["落空", "同花", "轉牌"]),
    ("河牌面對滿池要守一半，直接把牌力排前半的通通跟可以嗎？", ["防守", "詐唬"]),
    ("解裡加注跟過牌 EV 一樣，顯示 40% 跟 60%，那固定做一個有什麼問題？", ["頻率", "對手"]),
    ("前面幾乎都加注，到了後面 AA 還有整格，怎麼知道其實還剩多少？", ["組合", "權重"]),
    ("看回放的時候要先在哪裡停下來想，才不會每次只覺得教練講得有道理？", ["決策", "答案"]),
    ("我只存有猶豫過的牌，怎麼找秒按就錯過的那些？", ["挑", "牌"]),
    ("三百手資料裡他打回來只有百分之三，實際要看他有幾次機會？", ["機會", "樣本"]),
    ("兩個動作只差零點零幾個盲，值得花時間改嗎？", ["損失", "次數"]),
    ("Why is fold EV zero if I have put money in the pot already?", ["棄牌", "零"]),
])
def test_a_learning_question_keeps_the_action_and_its_mechanism(question, terms):
    choice, = video_results(question, limit=1)["results"]
    lesson, = video_results(question, concept=choice["id"], include_example=True)["results"]
    teaching = " ".join(lesson[k] for k in ("concept", "takeaway", "example", "application", "boundary"))
    assert all(term in teaching for term in terms), lesson["concept"]


@pytest.mark.parametrize("q,terms", [
    ("翻前大盲繳過大盲前注，要跟全下時能用前注抵一部分嗎？", {"前注", "補", "1.3"}),
    ("對手先下注時還算我有持續下注機會嗎？報表應該怎麼算分母？", {"過牌", "分母", "領打"}),
    ("三家看翻牌，兩名防守者都得各自守到最低防守頻率嗎？", {"棄牌率", "共同"}),
    ("決賽桌中碼被大碼全下，還有短碼時跟注門檻怎麼變？", {"中碼", "風險", "短碼"}),
    ("同樣開到 2bb，加前注會讓純偷盲要多少棄牌率才回本？", {"前注", "全棄"}),
    ("推牌表跟接推表差在哪？主動全下和跟全下有哪些不同？", {"主動推", "棄牌"}),
    ("How does an ace blocker matter when calling a shove?", {"AA", "跟注"}),
    ("小盲補齊，碰上很少隔離的大盲，怎麼多帶些弱牌去看翻牌？", {"小盲", "隔離", "弱牌"}),
    ("前位開池，我在中位平跟小口袋對和在按鈕跟的成本差在哪？", {"小對", "擠壓"}),
    ("Do both players defend the full MDF against a half-pot flop bet in a three-way pot?", {"多人", "棄牌率"}),
    ("單色翻牌上裸 A 為什麼能當半詐唬？", {"半詐唬", "同花"}),
    ("再加注池裡沒位置，大口袋對遇到 A 高面怎麼規劃轉牌防守？", {"過牌", "KK", "轉牌"}),
    ("翻牌後剩下的籌碼和底池的比例會如何影響頂對打光？", {"頂對", "SPR"}),
    ("決賽桌全桌都是等碼，ICM 的風險溢價就沒有了嗎？", {"等碼", "風險溢價"}),
    ("桌上還有一個極短碼，為什麼中碼特別怕大籌碼？", {"中碼", "短碼"}),
    ("決賽桌我已經棄牌，另兩位玩家互撞打光，為何我的獎金權益會增加？", {"棄牌", "獎金"}),
    ("PKO 對手蓋過我半個大盲，跟贏他全下能領他的賞金嗎？", {"淘汰", "賞金"}),
    ("PKO 掛到自己頭上的一半賞金要算進這手收入嗎？", {"即", "賞金"}),
    ("How do I estimate my cutoff steal rate if the button plays back but the blinds overfold?", {"偷盲", "棄牌率"}),
    ("在翻前開池很緊的對手身上，3bet 詐唬能拿到很多棄牌嗎？", {"開池", "緊"}),
    ("如果平跟者拿強牌埋伏，這對 squeeze 有什麼影響？", {"擠壓", "強牌"}),
    ("大盲面對小注要反加，成對翻牌的對子大小怎麼影響選擇？", {"成對", "加注"}),
    ("低連張翻牌大盲先打的範圍理由是什麼？", {"領打", "大盲"}),
    ("轉牌有位置拿強聽牌，免費看河牌和繼續下注要怎麼比較？", {"聽牌", "轉牌"}),
    ("河牌為什麼有些弱牌的下注率比中等牌高？", {"詐唬", "過牌"}),
    ("What if a solver line has zero reach on the previous street? Can I trust the strategy?", {"範圍", "組合"}),
    ("把翻牌棄牌率鎖到固定比例，為什麼還要管丟掉哪些牌？", {"鎖", "組合"}),
    ("解裡只有兩個尺寸，實戰打在中間，只選最近的那個合理嗎？", {"尺寸", "實際"}),
    ("三人決賽桌的獎金結構改成冠軍獨拿大頭，爭第二的誘因怎麼變？", {"冠軍", "亞軍"}),
    ("復盤前已經知道對方的底牌，怎麼減少後見之明影響？", {"攤牌", "當時"}),
    ("錯題隔兩周就不會了，如何安排復習間隔？", {"間隔", "複習"}),
    ("How does SPR change my commitment with overpairs?", {"超對", "籌碼", "底池"}),
    ("轉牌不想被過牌全下，組合聽牌有什麼理由免費看河牌？", {"轉牌", "推", "聽牌"}),
])
def test_distinguish_the_decision_from_its_setting(q, terms):
    preview, = video_results(q, limit=1)["results"]
    point, = video_results(q, concept=preview["id"], include_example=True)["results"]
    evidence = "".join(point[name] for name in ("concept", "takeaway", "example", "application"))
    assert all(t in evidence for t in terms)


@pytest.mark.parametrize("q", [
    "錢圈泡沫翻牌聽花面對非全下，手裡還剩多少會影響跟注門檻嗎？",
    "神秘賞金第二天才抽，第一天淘汰能預先領平均賞金嗎？",
    "What does a low-stakes short deck straight beat?",
    "現金桌我拿 A 阻擋牌跟全下，能算進對手的棄牌率嗎？",
])
def test_unsupported_rules_do_not_receive_an_unrelated_method(q):
    assert not video_results(q)["results"]


@pytest.mark.parametrize("question", [
    "A72 彩虹面，前位開池被大盲跟，我拿小對能否小注？這類牌面為什麼可以打得很寬？",
    "How do I pick kickers for thin value on paired turns?",
])
def test_do_not_teach_turn_check_raises_for_a_first_bet_or_a_different_street(question):
    for hit in video_results(question)["results"]:
        detail, = video_results(question, concept=hit["id"])["results"]
        if "kickers" in question:
            assert "轉牌" in detail["context"] and "踢腳" in detail["takeaway"]
        else:
            assert "翻牌" in detail["context"] and "轉牌" not in detail["context"]


@pytest.mark.parametrize("question, terms", [
    ("我翻牌在後面選擇過牌，轉牌對方又敲一次。哪些轉牌適合補打一槍？", ("轉牌", "延遲")),
    ("小口袋對想跟進去中暗三條，MTT 打到多淺就不太划算了？", ("暗三條", "跟注")),
    ("In $22 MTTs I see tiny river bets. When should I raise for thin value instead of calling?", ("加注", "跟")),
    ("Why does the solver check back top set on dry flops so much?", ("頂暗三條", "慢打")),
    ("河牌想偷鸡时，是挡住顶对重要，还是别挡住他没中的听牌重要？", ("棄牌", "聽牌")),
    ("翻牌三張都紅心，我有一張紅心 A，這種牌要急著打很大嗎？", ("單色", "A")),
    ("我在 BB 遇到小對子面都會想偷加注，像 772 跟 QQ2 能照同一套打嗎？", ("成對", "加注")),
    ("盲位很愛反打的話，按鈕要先砍掉哪些開池牌？", ("開池", "高張")),
    ("How do I tell if a small river bet is going too thin?", ("薄價值", "跟注")),
    ("想用汇总报告研究大盲防守，怎么看出哪些翻牌适合主动领打？", ("領打", "翻牌")),
    ("我常把阻擋牌想反，河牌抓雞手上有沒中的那門花，這張牌算加分還扣分？", ("同花", "抓詐")),
    ("河牌拿空氣下兩倍池，要讓對方蓋幾成才回本？", ("棄牌率", "下注額")),
    ("When I review a hand, how can I tell if two bet sizes are close enough in EV to practice just one?", ("尺寸", "簡化")),
    ("我每次都先偷看標準答案。下次複盤，翻答案前先問自己什麼？", ("先", "決策")),
    ("看训练器回放，换个花色答案就不一样，怎么练才能看出花色什么时候重要？", ("花色", "混合")),
    ("我看视频时总觉得自己跟得上，一关掉就讲不出来。示例牌的笔记要怎么记下来复习？", ("決策", "解釋")),
    ("I keep busting in flips. How can I review without letting the result mess with my judgment?", ("決策", "結果")),
])
def test_teach_the_requested_decision_without_needing_the_worked_example(question, terms):
    choice, = video_results(question, limit=1)["results"]
    lesson, = video_results(question, concept=choice["id"])["results"]
    claim = "".join(lesson[k] for k in ("concept", "takeaway", "application"))
    assert all(t in claim for t in terms), claim


@pytest.mark.parametrize("question, wrong_scope", [
    ("我從 CO 換到 BTN，可以多開一些，怎麼挑多出來的牌？", "泡沫"),
    ("Which suited aces should the SB call vs 3-bet against a BTN open?", "4bet"),
    ("How do I choose between calling and 3-betting suited aces in the SB vs a BTN open?", "同花連張"),
    ("河牌聽花沒到，我兩種頂對都只能抓詐唬，一種有這門花的 A，我要怎麼看 blocker？", "按實際下注尺寸"),
    ("河牌有對子只能抓詐唬，手裡有落空聽花的 A，這個 blocker 怎麼看？", "對手抓詐"),
    ("翻牌雙方都過，轉牌我有位置拿空氣，想補打時該考慮什麼？", "第二槍"),
    ("大盲有前注，按鈕開兩倍，該補多少？不同花的爛牌也能入池嗎？", "領打"),
    ("翻牌大盲跟完，轉牌有時候大盲反而先打。這是看出什麼？", "小盲漏掉領打"),
    ("How do you pick which ace highs to c-bet?", "A 高面"),
    ("有位置拿兩張高牌，連個後門花都沒有，跟一槍要看哪些條件？", "過牌加注"),
    ("一般來說，冷跟 3bet 跟自己開池再跟 3bet 差在哪？", "前位開池，中位平跟"),
    ("盲位很愛反打的話，按鈕要先砍掉哪些開池牌？", "盲位互打"),
    ("Why does the solver check back top set on dry flops so much?", "試探下注"),
])
def test_do_not_change_the_action_to_fit_another_lesson(question, wrong_scope):
    for item in video_results(question)["results"]:
        assert wrong_scope not in item["scope"] + item["concept"]


@pytest.mark.parametrize("q,decision,limit", [
    ("累進賞金賽有兩個人全下，我的籌碼只蓋得過其中一個，跟注時這兩筆賞金怎麼算？", "淘汰", "多人"),
    ("我以前只存輸得最大的幾手牌，靠這些牌譜怎麼排複盤優先順序，又有哪些結論下不了？", "最佳行動", "失誤率"),
    ("我看到的牌全是一路打到攤牌才亮的，複盤時還能怎麼估這個人翻前開池有多鬆？", "攤牌", "提前棄掉"),
])
def test_the_requested_limit_is_in_the_core_explanation(q, decision, limit):
    preview, = video_results(q, limit=1)["results"]
    point, = video_results(q, concept=preview["id"])["results"]
    assert decision in point["takeaway"]
    assert limit in point["boundary"]


@pytest.mark.parametrize("q, mechanic", [
    ("翻前加注的人在後位，翻牌雙方都過牌，轉牌又被過到時怎麼挑延遲下注的牌？", ("有位置", "延遲")),
    ("後位加注方在翻牌也會跟著過一些強牌，雙方過牌到轉牌後，他該怎麼安排延遲下注的範圍？", ("有位置", "延遲")),
    ("如果衛星賽的規則是累積到指定籌碼就拿票離桌，後段跟全下的風險和收益要怎麼衡量？", ("目標籌碼", "達標")),
    ("从九人桌换到六人桌后，两边都叫枪口位，怎么判断原来那套开池范围还能不能用？", ("九人", "身後")),
    ("How would you build a small blind limping range if the big blind raises most limps?", ("隔離", "小盲", "反加")),
    ("練短碼反推時，碰到同一手牌有時推有時棄的混合策略，怎麼設計練習跟評分才合理？", ("混合", "隨機數", "評分")),
    ("如果一個很少出現的動作與常用打法期望值很接近，一般怎麼評估錯誤大小？", ("低頻", "期望值")),
    ("I keep getting the same flops in practice. How can I tell if the skill carries over to new boards?", ("翻牌", "練習", "驗收")),
    ("我平跟開池後，後面常有人 squeeze。怎麼判斷小對是不是真的適合跟？", ("擠壓", "跟注費")),
    ("三個人看翻牌，小對子下一槍保護的想法還能用嗎？", ("小對", "保護", "兩家")),
    ("賽後要怎麼檢查自己是不是一急就開始追輸？", ("追損", "停損")),
    ("常常剩二十幾個盲，前面有人開池，直接推還是小 3bet，兩條線各適合什麼牌？", ("再加注", "全下")),
    ("我有中等籌碼，快進錢圈左邊有幾個大籌碼，偷盲要怎麼調？", ("開池", "身後")),
    ("小盲平跟到底虧在哪？有些表跟中口袋對，有些只打 3bet。", ("小盲", "平跟")),
    ("一般來說，冷跟 3bet 跟自己開池再跟 3bet 差在哪？", ("冷跟", "開池者")),
    ("前面開池又有人跟，我在 BTN 拿同花連張，有位置還需要擠壓嗎？", ("同花連張", "擠壓")),
    ("Do I need a flop raising range in position in 3bet pots?", ("加注", "翻牌")),
    ("小盲打大盲，翻牌过牌后靠什么牌跟住一枪？", ("跟注", "大盲")),
    ("我想把很多種翻牌整理成少數幾類來學。除了乾濕，還有哪些特徵真的影響持續下注？", ("翻牌", "分組")),
    ("平常複盤短碼牌，怎麼判斷哪些局面還值得練小加注？", ("小開", "推")),
    ("河牌被推常覺得前兩街丟了半組，現在太便宜不能蓋，怎麼算才對？", ("底池", "跟注")),
])
def test_distinguish_the_responding_player_and_decision_street(q, mechanic):
    preview, = video_results(q, limit=1)["results"]
    lesson, = video_results(q, concept=preview["id"])["results"]
    material = "".join(lesson[k] for k in ("concept", "context", "takeaway", "application"))
    assert all(word in material for word in mechanic), material


@pytest.mark.parametrize("q, signals", [
    ("都弃到我小盲，大盲特别喜欢跟，哪些手适合补齐，哪些手适合加注？", ("小盲", "加注")),
    ("三张同花的河牌怎么挑诈唬用的阻断牌？", ("河牌", "同花", "詐唬")),
    ("大盲對 CO 開 2bb 跟 3bb，防守範圍差的都是那些不同花的牌嗎？", ("大盲", "尺寸")),
    ("我翻牌打小注被跟，轉牌掉 A 就想再打一槍。哪些時候這張 A 其實幫到對手？", ("A 高", "轉牌")),
    ("翻牌大盲过牌跟了，转牌把底张配对了，这时主动领打想靠哪些牌赚钱？", ("領打", "底張")),
    ("为啥拿 A5s 有时能打 4bet，换成 A9s 反而不打了？", ("4bet", "平跟")),
    ("看到短碼推大家搶著跟，那顆賞金要怎麼算進去才知道值不值得追？", ("賞金", "底池")),
])
def test_generic_comparison_leaves_the_hand_out_of_the_teaching_rule(q, signals):
    choice, = video_results(q, limit=1)["results"]
    point, = video_results(q, concept=choice["id"])["results"]
    material = "".join(point[k] for k in ("concept", "takeaway", "application", "context"))
    assert all(word in material for word in signals), material


@pytest.mark.parametrize("q", [
    "查我這手 A5s 有沒有 4bet，換成 A9s 的 EV 差多少？",
    "這手我在大盲對 CO 開 2bb，查 3bb 跟 2bb 的防守頻率。",
    "這手翻牌打小注被跟，轉牌這張 A 我該下多少？",
    "Should I raise for thin value? I have ten seconds left.",
    "I am still playing. When should I raise these tiny river bets?",
])
def test_a_comparison_does_not_override_live_or_specific_hand_intent(q):
    assert not video_results(q)["results"]
