"""Decide whether the learner wants one solver result or a transferable explanation."""
import re
from typing import Literal

from src.strategy.video_intent import mechanisms
from src.strategy.video_query import REVIEW_REQUEST, normalize_question, separate_lesson

Goal = Literal["solver", "method", "mixed", "topic"]

# A request for the reasoning behind a particular combo is still a solver lookup.
_HAND = re.compile(
    r"(?:這|那|本|該|上|前|剛)(?:一|個)?(?:手|把|局|位置|節點|翻牌|行動線|情況|格|組合|line|flop|turn|river)|"
    r"這張(?:牌|\s*[2-9tjqka]\b)|這裡|這題|這次|剛才|剛剛|前面那(?!個人)|該怎麼打|這種(?:牌面|雙花)|這個牌面|實戰(?:中)?我|"
    r"\b(?:hero|combo(?! draw)|exact|node(?![ -]?lock)|(?:tm|h)\d+)\b|\b(?:this|my|that) (?:hand|spot|node|board)\b|"
    r"(?<!\$)\b(?!at(?: (?:\d+|the|a|higher|lower|different|these|all|this|least)\b|[?.,!]|$))(?:[2-9tjqka]{2}[so]?|[2-9tjqka]{3,5}r?)\b"
    r"(?!\s*(?:%|[.]\d|的?數字|天|週|個月|days?\b|weeks?\b|months?\b))|\b\d+(?:\.\d+)?\s*bb\b|"
    r"籌碼分布|stack sizes?|(?:第幾|哪一|幾)手牌"
)
_RANK = r"(?:10|[2-9tjqka])"
_DEPTH = re.compile(r"(?:^at )?\b\d+(?:\.\d+)?\s*bb\b")
# A depth may accompany a specific holding, including alternate ways of
# writing tens, pairs and ranks separated by suit glyphs or a conjunction.
_SPELLED_HAND = re.compile(
    rf"\b{_RANK}\s*[-‐‑–—/]\s*{_RANK}[so]?\b|"
    r"(?:拿|用|持有|底牌|我有|[大小]盲|按鈕|\b(?:with|holding|utg(?:\+\d)?|lj|hj|co|btn|sb|bb)\b)"
    rf"\s*{_RANK}(?:\s+|\s*(?:[、,和與跟]|and)\s*){_RANK}[so]?\b(?![- ]?bet)|"
    rf"\b(?:10{_RANK}|{_RANK}10)[so]?\b|(?:(?:黑桃|紅心|方塊|梅花)\s*{_RANK}\b[\s、,和與跟]*){{2}}|"
    rf"(?:一對|口袋對?|手對|對子)\s*(?:[二兩三四五六七八九十]|{_RANK}\b)|"
    r"\bpocket (?:twos|deuces|threes|fours|fives|sixes|sevens|eights|nines|tens|jacks|queens|kings|aces)\b"
)
_RESULT = re.compile(
    r"我(?:拿|有).{0,18}(?:夠|值得|適合|能不能)(?:跟注|加注|棄牌|全下)|"
    r"各尺寸|勝率多少|過牌還是全下|(?:哪些|哪幾)(?:手|張)?(?:牌|範圍)|幾趴|幾成|頻率|(?:下注|開池|推|跟注|防守|棄牌)率|"
    r"\b(?:open|call|fold|raise|bet|jam|push|limp|defend) range\b|"
    r"(?:範圍|range)\s*(?:如何|長怎|有|包含|是|哪些|還有|最弱|裡|應該|為什麼|要|[?？]|$)|"
    r"(?:我的|正確|整體|幾種|有什麼).{0,15}(?:策略|範圍|打法)|(?:詐唬牌|價值牌|能打).{0,6}有哪些|"
    r"(?:應?該|可以).{0,8}(?:跟注|加注|開第[二2]槍|跟|棄|推)(?:詐唬|取值|打價值)?嗎"
)
_METHOD = re.compile(
    r"原理|概念|思路|框架|方法|通用|普遍|一般(?:來說|如何|怎麼|而言|要|都|情況|性)|"
    r"原則|機制|口訣|量化|指標|判準|判斷標準|舉例|(?:換|其他|不同|類似)(?:一個|個|的)?(?:場景|牌面|情境|牌局)|"
    r"分析流程|比較基準|(?:從|分)哪幾步|花色.{0,6}怎麼看|(?:怎麼|如何)(?:想|思考|看待|研究|判斷|衡量|驗證|拆解|分析|訓練|練|決定整體|分辨|測)|"
    r"教我|教學|課程|影片|教材|想學|想練|帶我練|能反覆|學會|[想在]研究|報表|反例|怎樣才算|復盤流程|(?:怎麼|如何)安?排[複復]盤(?:優先)?順序|(?:怎麼|如何)用\s*trainer|"
    r"怎[樣麼]自己|怎麼知道|再帶我(?:推|算|看)|再示範|怎麼從.*算|怎麼快速換|怎麼(?:分清|估|根據)|怎樣規劃|挑牌|選牌|怎麼重新評估|怎麼重估|怎麼安排重練|怎麼安排複習|(?:出|給我).{0,5}練習|分不清楚|怎麼改著用|怎麼算這|"
    r"(?:怎麼|如何)(?:按|依|挑選|估計|推估|從.{0,24}比較|調整|整理|分配)|以後也能用|判斷順序|"
    r"(?:怎麼|如何)比較.{0,32}(?:影響|利弊|收益)|"
    r"(?:之後|以後).{0,36}(?:如何|什麼時候|怎麼|怎樣|怎樣算|適用)|哪些條件下|什麼情況下|"
    r"(?:下次|以後|換個|一類牌|這一類|做對照|對照牌面|比較基準|另一次).{0,45}(?:怎|如何|判斷|看|試|挑|標準)|"
    r"怎麼挑(?:強牌|聽牌|聽花|詐唬)|(?:平常|通常|遇到.{1,5}時).{0,16}怎麼(?:看|從|排)|"
    r"哪些牌會棄.*保護|怎麼看哪些.{0,10}(?:危險|有利)|怎麼排複習|隨機化|保留隨機|抽出?.{0,16}(?:亂數|數字|動作|下注)|"
    r"簡化策略|過牌範圍的保護|(?:底池賠率|幾何下注).{0,5}怎麼算|"
    r"相同(?:的|底池|的底池)?比例|什麼時候.*成立|怎麼區分|如何區分|"
    r"\b(?:randomi[sz]e|framework|heuristics?|concepts?|principles?|method|generally|study|"
    r"teach me|how (?:do i|to|can i) (?:tell|work out|think|evaluate|measure|test|check|identify|decide|analy[sz]e))\b"
)
_LOOKUP = re.compile(
    r"(?:哪些|哪幾)(?:手)?牌(?:可以|該|應該|能|要)(?:跟注|棄牌|推|全下|加注|開池)|"
    r"(?:我|如果|假設).{0,28}(?:下注|加注|raise|bet).{0,18}(?:下|打|加到|下注)多少|"
    r"(?:範圍|range).{0,4}哪些(?:要|應該|可以)?(?:下注|加注|跟注|過牌|棄牌)|"
    r"(?:梅花|方塊|黑桃|紅心)\s*[2-9tjqka].{0,10}擋.{0,6}哪些組合|"
    r"^(?:那|所以)?(?:如果|假如|若)(?:改)?是.{1,24}呢[?？。]?$|"
    r"只(?:要(?![我他她對先每有想比再中]|(?:補半盲|成花|前面有人開)就)|查|給|問|列)|不(?:用|要|必)(?:講|解釋|教)|(?:換成|改成|改為|改到|如果有效).{0,18}呢|"
    r"(?:範圍|range)\s*(?:要|應該)?長怎樣|(?:哪些|哪幾個)組合有(?:下注|跟注|加注|棄牌)|"
    r"(?:下注|加注|防守|開池)範圍[圖表?？]|(?:哪些|那些)牌高頻(?:下注|跟注|加注|過牌)|"
    r"(?:(?:找|列|幫我查|查一下|請查|調出).{0,12}(?:ev|頻率|組合|範圍|紀錄))|"
    r"(?:我|自己|我的)(?:最近|過去|目前|上週|最常|哪些|哪裡).{0,22}(?:紀錄|記錄|損失|掉|錯|勝率|弱點|數據|漏)|"
    r"(?:lookup|look up|just (?:show|give))"
)
_COUNTS = re.compile(
    r"(?:統計我|幫我數|[我你]的?(?:這|上|本)個?(?:月|週|季度)|我(?:過去|最近)).{0,65}"
    r"(?:幾次|多少次|一共|總共|贏多少|多少手|掉多少|勝率多少|次數|幾手牌)|"
    r"(?:最近|過去).{0,9}手.{0,36}(?:一共|幾次|多少次|偷盲率|再加注率|棄牌率)|"
    r"\b(?:how much did i|how often did i|count my|how many times did i)\b",
)
_RECORDS = re.compile(
    r"(?:查|看|列|調出|找|讀|根據|用).{0,9}(?:我|本週|這週|上週|最近).{0,8}(?:週報|訓練計畫|進步|帳本|弱點|記分卡)|"
    r"(?:查|列|調出|找).{0,6}(?:最近|本週|這週|上週|過去).{0,6}(?:手牌|牌譜|對局)|"
    r"(?:我|上週|最近|帳本).{0,28}(?:帳本|統計|錯最多|記錄|紀錄|弱點|漏.{0,4}ev)|"
    r"(?:上週|最近|前天|昨天|本週|(?:近|過去) ?\d+|歷史|帳本).{0,15}(?:勝率|損失|輸掉多少|樣本數)|"
    r"\bmy\b.{0,25}\b(?:win ?rate|stats|losses|history(?! (?:says|shows))|results|ledger|training plan|progress|scorecard|weaknesses|weekly report)\b",
)
_ALSO_LOOK_UP = re.compile(
    _RECORDS.pattern + "|" +
    r"(?:先|請|幫我)(?:查|調|列|核對|看).{0,25}(?:手牌|紀錄|範圍|ev|頻率|多少|幾成|幾個(?:組合|盲|頻率)|組合|盈虧|差額)|"
    r"(?:根據我|依照我|照我的|查我的|幫我找|統計|調出).{0,22}(?:帳本|[紀記]錄|牌譜|牌局|失誤|錯|勝率|損失|數據)|"
    r"根據我們|我的.{0,12}(?:頻率|勝率|損失|[紀記]錄|牌譜)|my (?:history|stats)|"
    r"(?:我|我的|實際).{0,12}(?:的過牌|的下注|整體(?!勝率比)|過去|歷史).{0,8}(?:ev|頻率|勝率|紀錄)"
)
_GENERAL = re.compile(
    r"(?:放一邊|先不談|不談|撇開|不問|不是問|不用接著算).{0,8}(?:上|剛|那|這).{0,3}(?:手|把|局)|"
    r"(?:手|把|局).{0,5}(?:放一邊|蓋掉)|(?:不是|不只).{0,4}背(?:下)?(?:這|那|上)一?(?:手|把|局|題)的?答案|"
    r"(?:每次|通常|平常).{0,12}(?:剛才|剛剛|這樣)|"
    r"問一類牌|以後.{0,30}像剛才|(?:我|他|對手)剛才.{0,10}以後.{0,12}分清"
)
_NEW_CONTEXT = re.compile(
    r"(?:新|換|另)(?:的)?一(?:場|手|把|局)|換到.{0,12}(?:資格賽|衛星賽|現金桌)|"
    r"下次|以後|像這種面|別的手牌|new hand|another (?:tournament|hand)"
)
_COMPARISON = re.compile(
    r"(?:衛星賽|satellite).*(?:怎麼|為什麼|why)|(?:推[或棄]|push.?fold).*(?:還在|為何|怎樣|why)|"
    r"(?:翻牌|flop).{0,20}(?:高頻|頻繁|range.?bet).{0,24}\b[2-9tjqka]{3}\b.{1,16}\b[2-9tjqka]{3}\b|"
    r"(?:同一格|整格|格子|花色).{0,25}(?:數字|平均|占比|頻率|怎麼來)|為什麼.{0,16}還得管|"
    r"(?:盲注|前注).{0,36}差多少|兩張表.{0,16}(?:差|不同)|何時能.{0,4}(?:賞金|獎金)|"
    r"(?:多[了]?[一兩]個人|多一[家位]).{0,36}(?:範圍|照樣)|(?:詐唬|聽牌).{0,18}哪裡|哪.{0,5}(?:找|生|挑).{0,6}詐唬|"
    r"整格|牌格|及格線|最低防守頻率|最小防守頻率|(?:偷盲|steal).{0,25}(?:回本|門檻|打平|break.?even)|(?:鎖|固定).{0,30}(?:組合|哪些牌)|"
    r"(?:自己頭|自己的頭|own bounty).{0,25}(?:收入|賞金|一半|價值|half)|"
    r"why do .{0,99}(?:stack|shallow|deeper|depth)|can .{0,25}ever .{0,36}satellite|"
    r"怎麼算|怎麼分開看|幾何|賠率|打平|保留.*後門|賽後研究|回看|練習|"
    r"有意義嗎|有什麼理由|該怎麼想|兩街各|怎麼分配|差在哪|有什麼差別|"
    r"為何.*影響|為什麼.*影響|有什麼影響|會漏掉什麼|比給我看|怎麼測|對照牌面|至少要守|整體防守|"
    r"(?:玩主動|找詐唬|打回去|免費看).{0,9}哪些牌|哪些卡順|後門|兩手卡順|哪手卡順|轉牌.*哪張|怎麼練|why.*(?:defend|odds)"
)


_ID = re.compile(r"(?<![$a-z0-9])(?:(?:tm|h)\d+|\d{4,})(?![a-z0-9])")


LocalSource = Literal["lookup", "records", "chat", "history", "current_hand"]


def _standalone_math(text):
    if re.search(r"這手|上一手|剛才|\b(?:[2-9tjqka]{2}[so]?|this hand|my hand|solver)\b", text):
        return False
    return bool(re.search(
        r"(?:空氣|詐唬|偷雞).{0,18}(?:蓋|棄).{0,8}(?:打平|回本|兩平)|"
        r"(?:底池|池裡).{0,32}補.{0,18}(?:打平|勝率|賠率)|最低防守頻率公式|"
        r"(?:same|equal) pot fraction.{0,25}streets?", text,
    ))


def requests_records(question: str) -> bool:
    """Identify personal results that a solver tree alone cannot supply."""
    text = normalize_question(question)
    if re.search(
        r"(?:不(?:用|必|要|需)?|別|勿).{0,4}(?:查|看|讀|調|用).{0,7}(?:帳本|個人|[紀記]錄|數據|統計)|"
        r"\b(?:without|don't|do not|skip).{0,16}(?:my stats|history|ledger)\b", text,
    ):
        return False
    # A time expression can describe one decision rather than a sample.
    scoped = re.sub(r"(?:昨天|前天|[這上本]週).{0,4}[這那]一?(?:手|把|局)", "", text)
    return bool(_COUNTS.search(text) or _RECORDS.search(scoped))


def video_followup(question: str) -> bool:
    """A request for a source that names no new poker topic."""
    return bool(re.fullmatch(
        r"(?:(?:那|這個|剛才|前面|剛剛|上面)(?:講)?的?)?(?:可以|能不能|能|請|有沒有)?(?:再|也)?"
        r"(?:給我|幫我)?(?:附上?|推薦|找|給|看|補|來|有)?(?:一[個段支部下])?(?:相關的?)?(?:教學)?"
        r"(?:原片|片段|影片|視頻)(?:連結|來源)?(?:嗎|呢|好嗎)?[!?.。]*|"
        r"(?:any |can you (?:share|show|link) (?:a |the )?)?(?:video|clip)(?: for (?:this|that))?[?.!]*",
        normalize_question(question).strip(),
    ))


def session_only(question: str) -> LocalSource | None:
    """Confident standalone requests that neither a solver nor a lesson can answer."""
    text = normalize_question(question).strip()
    if re.fullmatch(r"(?:你好|多謝|謝謝你?|感謝|哈囉|thanks?|thank you|hi|hello)[!.? ]*", text):
        return "chat"
    if video_followup(question):
        return "history"
    if re.search(r"天氣|氣溫|天[會要]下雨|\bweather\b", text) and not re.search(r"牌|poker", text):
        return "chat"
    if re.search(r"頭像|月底報表|財務報表|業績報表|avatar|financial report", text) and not re.search(
        r"錦標|籌碼|策略|開池|翻牌|河牌|轉牌|撲克|賽後|復盤|複盤|poker|flop|solver", text,
    ):
        return "chat"
    if re.search(r"電商|購物車|網頁按鈕|轉換率|shopping cart|conversion rate|(?:[馬马][賽赛]克|[遮打]碼).{0,15}(?:追蹤|跟著|移動)", text):
        return "chat"
    if re.search(r"\b(?:excel|google sheets?)\b|試算表", text) and re.search(
        r"時區|日期|名單|報名|通訊錄|行事曆|郵件|calendar|dates|email", text,
    ):
        return "chat"
    if _COUNTS.search(text):
        # Personal statistics can be one part of a hand review or lesson.
        if re.search(
            r"這手|那手|剛才|上一手|solver|求解|分析這|\b(?:tm|h)\d+\b|"
            r"(?:再分析|查|核對|複盤).{0,14}(?:我拿|[昨前]天|昨晚|剛打完)", text,
        ):
            return None
        if separate_lesson(question) or (_METHOD.search(text) and re.search(
            r"再教|想學|另[外想]|順便|也想|再查|[然之]後|separately|then explain", text,
        )):
            return None
        return "records"
    if _GENERAL.search(text):
        if _ID.search(text):
            return "lookup"
        if re.search(r"帳本|我的(?:數據|統計|紀錄)|my (?:stats|ledger)", text):
            return "records"
        if re.search(r"用.{0,5}(?:solver|求解)|(?:查|列出|顯示|給我).{0,30}(?:策略|範圍|頻率|ev)", text):
            return "lookup"
        # Dropping the previous hand does not turn a new decision into a lesson.
        # A percentage alone can also be the answer to a pot-odds calculation.
        target = _GENERAL.sub(" ", text).strip(" ,。!.")
        if re.search(r"(?:分析|複盤|復盤|回顧).{0,6}這一?(?:手|局|把)|(?:analy[sz]e|review) this hand", target):
            return "lookup"
        if (_LOOKUP.search(target) or _RESULT.search(target)) and not (
            _COMPARISON.search(target) or _METHOD.search(target) or _standalone_math(target)
        ):
            return "lookup"
    if re.search(r"(?<![a-z0-9])(?:tm|h)\d+(?![a-z0-9])", text) or (
        _ID.search(text) and re.search(r"手牌|牌譜|牌局|hand\b", text)
    ):
        return None
    if re.search(r"翻[譯译成作]|譯成|[潤润]稿|改寫成|\b(?:translate|proofread|rephrase)\b", text):
        if re.search(r"[這那上前]一?(?:手|把|局)|this hand|last hand", text):
            return "current_hand"
        if re.search(r"剛才|剛剛|上[一個段則]|你的|你說|前文|前面那[段句則]|(?:last|previous|your) (?:answer|reply|message)", text):
            return "history"
        return "chat"
    if re.search(
        r"(?:牌[譜谱]|手牌|紀錄).{0,22}(?:分檔|拆檔|一個檔|每場一份)|"
        r"\b(?:(?<!for )(?<!in )(?<!to )my (?:personal )?notes?|(?:notes?|memo) i (?:wrote|saved)|my original wording)\b", text,
    ):
        return "chat"
    if re.search(r"\b(?:my last|pull my|export my|list my)\b.{0,30}\b(?:hands|sessions|hand ids)\b", text):
        return "records"
    if _HAND.search(text) or _METHOD.search(text) or re.search(r"solver|求解|分析這", text):
        return None
    if _RECORDS.search(text):
        return "records"


def standalone_topic(question: str) -> LocalSource | Literal["study"] | None:
    """Only detach explicit new topics. An implicit follow-up can still need the last hand."""
    if local := session_only(question):
        return local
    text = normalize_question(question)
    if _GENERAL.search(text):
        return "study"
    if (re.search(r"教材|影片|想學|一般原理|教學|通用原理|\b(?:tutorial|video)\b", text)
            and not (_HAND.search(text) or _LOOKUP.search(text) or _ALSO_LOOK_UP.search(text))
            and learning_goal(question) == "method"):
        return "study"


def carries_game(question: str, goal: Goal) -> bool:
    """Only carry a game's constraints into teaching about that same hand."""
    return goal != "method" and not separate_lesson(question) and not _NEW_CONTEXT.search(normalize_question(question))


def learning_goal(question: str) -> Goal:
    """Require a separate learning goal before supplementing a hand lookup."""
    text = normalize_question(question)
    local = session_only(question)
    if local in {"lookup", "chat", "history", "current_hand"} or (local == "records" and _GENERAL.search(text)):
        return "solver"
    if _GENERAL.search(text):
        return "method"
    lookup = _ALSO_LOOK_UP.search(text) or _COUNTS.search(text)
    if separate_lesson(question) and (lookup or _HAND.search(text) or _LOOKUP.search(text) or REVIEW_REQUEST.search(text)):
        return "mixed"
    if _LOOKUP.search(text) and re.search(r"(?:不用|不要|別|不必)(?:講|談|說|解釋)(?:任何)?(?:原理|方法|概念)", text):
        return "solver"
    if not lookup and re.search(
        r"(?:翻前|人桌).{0,18}補.{0,6}棄牌|(?:走到|點進|沿著|切到|往下).{0,14}(?:選項|節點|分支|尺寸)", text,
    ):
        return "solver"
    if not (lookup or _LOOKUP.search(text)) and re.search(
        r"(?=.*(?:打完|[復複]盤|賽後))(?=.*(?:挑|篩|選).{0,15}(?:牌|複習|看))|"
        r"\bhand history (?:says|shows).{0,80}(?:trainer|solver|map|siz)", text,
    ) and not re.search(r"幫我|上週|最近|\b(?:pull|fetch)\b", text):
        return "method"
    # A player describing a recurring pattern may use a hand as an example.
    # Never detach an explicit request for the combo, action or EV.
    if not (lookup or _LOOKUP.search(text) or REVIEW_REQUEST.search(text)) and re.search(
        r"平常|一開始就猜|常常|很常|每次都|一[直再]輸|看人家|都會|這種牌面|這種也|"
        r"衛星賽.{0,40}連.{1,12}(?:丟|棄)|\bmy hand history says|\bi (?:usually|always|often)\b", text,
    ) and not re.search(r"\b(?:hero|combo|my (?:hand|spot))\b(?! history)|幾[趴成]|頻率|多少\s*ev|能[跟推]嗎", text):
        return "topic"
    if not lookup and re.search(r"^(?:那|所以)|這裡|剛才", text) and re.search(
        r"(?:打平|賠率).{0,8}(?:多少|幾成)|怎麼算.{0,6}(?:打平|賠率)", text,
    ):
        return "solver"
    if not lookup and _standalone_math(text):
        return "method"
    if _METHOD.search(text):
        return "mixed" if lookup or _HAND.search(text) or _LOOKUP.search(text) else "method"
    if lookup or _LOOKUP.search(text) or local:
        return "solver"
    if re.search(r"(?:這|本|那|剛才那)一?(?:手|把|局)|(?:這|那|我在?)(?:翻牌|轉牌|河牌|河底)", text) and re.search(
        r"賠率|打平|是多少|有多少|怎麼算", text
    ):
        return "solver"
    hand = _HAND.search(text)
    if hand and _DEPTH.search(text) and _SPELLED_HAND.search(text):
        return "solver"
    specific = re.search(
        r"幾成|幾趴|幾\s*%|多少|幾個(?:組合|大盲)|哪幾[張手]?牌|[幫給]我|我該|我應該|要我|"
        r"頻率|期望值|百分比|比例|(?:跟注|棄牌|開池|推|加注)率|範圍|"
        r"\b(?:evs?|freq(?:uenc(?:y|ies))?|range|how often|expected values?|percent(?:age)?|should i)\b", text,
    )
    if hand and not (specific or REVIEW_REQUEST.search(text) or _RESULT.search(text)) and re.search(
        r"為什麼|為何|如何用|怎麼驗證|優先順序|相比|如何改變|"
        r"\b(?:why|tradeoff|what (?:do i )?risks?|how does|compared to)\b", text,
    ):
        # A depth comparison need not identify a hand. Keep every other
        # anchor, including specific combos, boards and references to prior hands.
        rest = _DEPTH.sub("", text)
        if not _HAND.search(rest):
            return "topic"
    if not hand and not specific and re.search(r"(?:能淘汰|有賞金|蓋住).{0,6}就該.{0,6}[多少]", text):
        return "topic"
    if hand and not REVIEW_REQUEST.search(text) and re.search(
        r"換成|防守範圍差|哪些時候|什麼情況|為啥|為什麼|why|differ", text,
    ) and not re.search(
        r"(?:這|那|本|上|剛才)一?(?:手|把|局)|幾[成趴]|多少|頻率|ev\b|(?:my|this) (?:hand|spot)", text,
    ):
        # A comparison can name two open sizes or kickers while asking for
        # the mechanism. Another hand identifier still requires a solver.
        rest = re.sub(r"這張 a\b", "", _DEPTH.sub("", text))
        if len(set(re.findall(r"\ba[2-9]s\b", rest))) > 1:
            rest = re.sub(r"\ba[2-9]s\b", "", rest)
        if not _HAND.search(rest) and mechanisms(text) & {"suited-ace-4bet", "defend-sizing", "turn-ace"}:
            return "topic"
    if hand and hand[0] == "這張牌" and re.search(r"(?:阻擋|擋住|擋到).*(?:加分|扣分|想反)|門花", text):
        # The referent may be a blocker, without any identified hand.
        other = text[:hand.start()] + text[hand.end():]
        if not (_HAND.search(other) or _RESULT.search(other) or REVIEW_REQUEST.search(other)):
            return "topic"
    if not hand and re.search(r"(?:領打|donk).{0,10}靠哪些牌", text):
        return "topic"
    if not hand and re.search(r"(?:何時|什麼時候|哪些牌).{0,8}適合", text) and not re.search("範圍|頻率", text):
        return "topic"
    if not hand and re.search(
        r"為什麼|為何|怎麼|如何|怎樣|什麼時候|什麼情況|怎麼練|why |how (?:do|can|should)", text
    ) and not re.search(r"有哪些|有哪幾|哪些牌|是多少|幾趴|幾成|如何[?？]?$|我的.{0,6}(?:頻率|範圍)", text):
        return "topic"
    if (hand or _RESULT.search(text)) and not _COMPARISON.search(text):
        return "solver"
    return "topic"
