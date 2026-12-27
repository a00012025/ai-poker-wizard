"""Decide whether the learner wants one solver result or a transferable explanation."""
import re
from typing import Literal

from src.strategy.video_query import normalize_question

Goal = Literal["solver", "method", "mixed", "topic"]

# A request for the reasoning behind a particular combo is still a solver lookup.
_HAND = re.compile(
    r"(?:這|那|本|該|上|前|剛)(?:一|個)?(?:手|把|局|位置|節點|翻牌|行動線|情況|格|組合|line|flop|turn|river)|"
    r"這張牌|這裡|這題|這次|剛才|剛剛|前面那|該怎麼打|這種(?:牌面|雙花)|這個牌面|實戰(?:中)?我|"
    r"\b(?:hero|combo|exact|node|h\d{3,})\b|\b(?:this|my|that) (?:hand|spot|node|board)\b|"
    r"\b(?:[2-9tjqka]{2}[so]?|[2-9tjqka]{3,5}r?)\b(?!\s*(?:%|[.]\d|的?數字))|\b\d+(?:\.\d+)?\s*bb\b|"
    r"籌碼分布|stack sizes?|(?:第幾|哪一|幾)手牌"
)
_RESULT = re.compile(
    r"各尺寸|勝率多少|過牌還是全下|(?:哪些|哪幾)(?:手|張)?(?:牌|範圍)|幾趴|幾成|頻率|(?:下注|開池|推|跟注|防守|棄牌)率|"
    r"\b(?:open|call|fold|raise|bet|jam|push|limp|defend) range\b|"
    r"(?:範圍|range)\s*(?:如何|長怎|有|包含|是|哪些|還有|最弱|裡|應該|為什麼|要|[?？]|$)|"
    r"(?:我的|正確|整體|幾種|有什麼).{0,15}(?:策略|範圍|打法)|(?:詐唬牌|價值牌|能打).{0,6}有哪些|"
    r"(?:我應該|我該|可以).{0,8}(?:跟注|加注|開第[二2]槍|跟|棄|推)(?:詐唬|取值|打價值)?嗎"
)
_METHOD = re.compile(
    r"原理|概念|思路|框架|方法|通用|普遍|一般(?:來說|如何|怎麼|而言|要|都|情況|性)|"
    r"原則|機制|口訣|量化|指標|判準|判斷標準|舉例|(?:換|其他|不同|類似)(?:一個|個|的)?(?:場景|牌面|情境|牌局)|"
    r"分析流程|比較基準|(?:從|分)哪幾步|花色.{0,6}怎麼看|(?:怎麼|如何)(?:想|思考|看待|研究|判斷|衡量|驗證|拆解|分析|訓練|練|決定整體|分辨|測)|"
    r"教我|教學|課程|影片|教材|想學|想練|帶我練|能反覆|學會|[想在]研究|報表|反例|怎樣才算|復盤流程|(?:怎麼|如何)用\s*trainer|"
    r"怎[樣麼]自己|怎麼知道|再帶我(?:推|算|看)|再示範|怎麼從.*算|怎麼快速換|怎麼(?:分清|估|根據)|怎樣規劃|挑牌|選牌|怎麼重新評估|"
    r"(?:怎麼|如何)(?:按|依|挑選|估計|推估|從.{0,24}比較|調整|整理|分配)|以後也能用|判斷順序|"
    r"(?:怎麼|如何)比較.{0,32}(?:影響|利弊|收益)|"
    r"(?:之後|以後).{0,36}(?:如何|什麼時候|怎麼|怎樣|怎樣算|適用)|哪些條件下|什麼情況下|"
    r"(?:下次|以後|換個|一類牌|這一類|做對照|對照牌面|比較基準|另一次).{0,45}(?:怎|如何|判斷|看|試|挑|標準)|"
    r"怎麼挑(?:強牌|聽牌|聽花|詐唬)|(?:平常|通常|遇到.{1,5}時).{0,16}怎麼(?:看|從|排)|"
    r"哪些牌會棄.*保護|怎麼看哪些.{0,10}(?:危險|有利)|怎麼排複習|隨機化|保留隨機|抽出?.{0,16}(?:亂數|數字|動作|下注)|"
    r"簡化策略|過牌範圍的保護|(?:底池賠率|幾何下注).{0,5}怎麼算|"
    r"相同(?:的|底池|的底池)?比例|什麼時候.*成立|怎麼區分|如何區分|"
    r"\b(?:randomi[sz]e|framework|heuristics?|concepts?|principles?|method|generally|study|"
    r"teach me|how (?:do i|to|can i) (?:tell|think|evaluate|measure|test|check|identify|decide|analy[sz]e))\b"
)
_LOOKUP = re.compile(
    r"只(?:要|查|給|問|列)|不(?:用|要|必)(?:講|解釋|教)|(?:換成|改成|改為|改到|如果有效).{0,18}呢|"
    r"(?:範圍|range)\s*(?:要|應該)?長怎樣|(?:哪些|哪幾個)組合有(?:下注|跟注|加注|棄牌)|"
    r"(?:下注|加注|防守|開池)範圍[?？]|(?:哪些|那些)牌高頻(?:下注|跟注|加注|過牌)|"
    r"(?:(?:找|列|幫我查|查一下|請查|調出).{0,12}(?:ev|頻率|組合|範圍|紀錄))|"
    r"(?:我|自己|我的)(?:最近|過去|目前|上週|最常|哪些|哪裡).{0,22}(?:紀錄|記錄|損失|掉|錯|勝率|弱點|數據|漏)|"
    r"(?:lookup|look up|just (?:show|give))"
)
_ALSO_LOOK_UP = re.compile(
    r"(?:先|請|幫我)(?:查|調|列|核對|看).{0,25}(?:手牌|紀錄|範圍|ev|頻率|多少|幾成|幾個|組合|盈虧|差額)|"
    r"(?:根據我|依照我|照我的|查我的|幫我找|統計|調出).{0,22}(?:[紀記]錄|牌譜|牌局|失誤|錯|勝率|損失|數據)|"
    r"根據我們|我的.{0,12}(?:頻率|勝率|損失|[紀記]錄|牌譜)|my (?:history|stats)|"
    r"(?:我|我的|實際).{0,12}(?:的過牌|的下注|整體|過去|歷史).{0,8}(?:ev|頻率|勝率|紀錄)"
)
_GENERAL = re.compile(
    r"(?:放一邊|先不談|不談|撇開|不問|不是問|不用接著算).{0,8}(?:上|剛|那|這).{0,3}(?:手|把|局)|"
    r"(?:手|把|局).{0,5}(?:放一邊|蓋掉)|(?:不是|不只).{0,4}背.{0,8}答案|"
    r"(?:每次|通常|平常).{0,12}(?:剛才|剛剛|這樣)|"
    r"問一類牌|以後.{0,30}像剛才|(?:我|他|對手)剛才.{0,10}以後.{0,12}分清"
)
_NEW_CONTEXT = re.compile(
    r"(?:新|換|另)(?:的)?一(?:場|手|把|局)|換到.{0,12}(?:資格賽|衛星賽|現金桌)|"
    r"下次|以後|像這種面|別的手牌|new hand|another (?:tournament|hand)"
)
_COMPARISON = re.compile(
    r"怎麼算|怎麼分開看|幾何|賠率|打平|保留.*後門|賽後研究|回看|練習|"
    r"有意義嗎|有什麼理由|該怎麼想|兩街各|怎麼分配|差在哪|有什麼差別|"
    r"為何.*影響|為什麼.*影響|有什麼影響|會漏掉什麼|比給我看|怎麼測|對照牌面|至少要守|整體防守|"
    r"哪些卡順|後門|兩手卡順|哪手卡順|轉牌.*哪張|怎麼練|why.*(?:defend|odds)"
)


def carries_game(question: str, goal: Goal) -> bool:
    """Only carry a game's constraints into teaching about that same hand."""
    return goal != "method" and not _NEW_CONTEXT.search(normalize_question(question))


def learning_goal(question: str) -> Goal:
    """Require a separate learning goal before supplementing a hand lookup."""
    text = normalize_question(question)
    if _GENERAL.search(text):
        return "method"
    lookup = _ALSO_LOOK_UP.search(text)
    if _METHOD.search(text):
        return "mixed" if lookup or _HAND.search(text) else "method"
    if lookup or _LOOKUP.search(text):
        return "solver"
    if re.search(r"(?:這|本|那|剛才那)一?(?:手|把|局)|(?:這|那|我在?)(?:翻牌|轉牌|河牌|河底)", text) and re.search(
        r"賠率|打平|是多少|有多少|怎麼算", text
    ):
        return "solver"
    hand = _HAND.search(text)
    if not hand and re.search(
        r"為什麼|為何|怎麼|如何|怎樣|什麼時候|什麼情況|怎麼練|why |how (?:do|can|should)", text
    ) and not re.search(r"有哪些|有哪幾|哪些牌|是多少|幾趴|幾成|如何[?？]?$|我的.{0,6}(?:頻率|範圍)", text):
        return "topic"
    if (hand or _RESULT.search(text)) and not _COMPARISON.search(text):
        return "solver"
    return "topic"
