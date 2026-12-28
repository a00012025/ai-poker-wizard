"""High-confidence signals that a decision is pending, shared with the HTTP worker."""
import re

FINISH_HAND = "請先完成牌局。"
POST_SESSION_ONLY = "Post-session study only. Finish the hand before requesting a review."

# The catalog publishes this same expression to ECMAScript. Keep lookbehinds
# fixed-width and scope past-tense exceptions to the cue they qualify.
_PAST = r"(?:昨[天晚夜]|前天|上[週周]|[當当][時时]|那天|[剛刚]才)"
_NOT_PAST = rf"(?<!{_PAST})(?<!{_PAST}[，, ])"
_TABLE = r"(?:[決决][賽赛]桌|[現现]金桌|牌桌|ft)(?:\s*上)?"
_GAME = r"(?:[這这]一?[手把局場场]|手牌|牌|(?:德州)?[撲扑]克|德[撲扑]|[決决][賽赛]桌|比[賽赛]|[錦锦][標标][賽赛]|[現现]金桌|mtt|pko|cash|spin|plo)"
_PLAYING = (
    rf"{_NOT_PAST}我(?:[現现]在)?[還还]在(?:打|比[賽赛]|牌桌|牌局|[對对]局)|"
    rf"{_NOT_PAST}我(?:[現现]在)?(?:正|仍)?在(?:牌局|[對对]局|比[賽赛])中|"
    r"[還还]坐在桌上|我在打的[這这](?:手|把|局)|[這这本](?:場|场|手|局)[還还]在打|"
    r"[還还]在打[這这](?:手|把|局)|我[現现]在在牌桌|"
    rf"{_NOT_PAST}我(?:[現现]在)?正在比[賽赛]|"
    rf"{_NOT_PAST}我(?:[現现]在(?:正|[還还]|仍)?|正|[還还]|仍)在\s*{_TABLE}(?=$|[\s，,。.：:！？!?0-9]|剩|快升盲)|"
    rf"{_NOT_PAST}我(?:[現现]在)?(?:正|[還还]|仍)?在\s*{_TABLE}\s*[打玩]\s*"
    rf"(?:{_GAME}(?!牌?的?[時时]候)|(?=$|[，,。.：:！？!?]))|"
    rf"{_NOT_PAST}(?:我(?:[現现]在)?(?:正在|正|[還还]在|在)|"
    r"(?<![他她我不沒没])(?<!不是)(?<![沒没]有)(?<![對对選选]手)(?<!玩家)(?:正在|[現现]在在))[打玩]\s*"
    rf"{_GAME}(?!牌?的?[時时]候)|"
    r"(?:[還还]在[這这][場场]|比[賽赛]|[錦锦][標标][賽赛]).{0,6}休息(?:中|[時时][間间].{0,20}(?:回去|回桌|下一手))|"
    r"(?:牌局|手牌|比[賽赛]|[這这本]一?[局手把場场]).{0,4}(?:[還还尚正]在[進进]行|[進进]行中|[還还][沒没]完|[沒没]打完|(?:[還还][沒没]|尚未)[結结]束)"
)
_COUNTDOWN = r"(?:只?剩下?|[還还]有|倒[數数])(?:最[後后])?\s*[0-9０-９一二兩两三四五六七八九十幾几]+\s*秒"
_PLAYED = (
    r"(?:(?:[選选][擇择]了|最[後后])(?:跟注|加注|[棄弃]牌|全下|推了)|我已[經经](?:跟|加|[棄弃]|推)|"
    r"我(?:(?:拿|用)[^。!?？]{1,15})?(?:跟注|加注|[棄弃]牌|全下|推)了?[，,。.\s]+"
    r"[^。!?？]{0,12}(?:昨天|昨晚|今天|[賽赛][後后]|[復复複][盤盘]|[檢检][討讨]))"
)
_ACTION_QUESTION = (
    r"[，,。:：\s]+(?:我(?:拿|有)?\s*)?(?:(?:[2-9tjqka]{2}[so]?|(?:[2-9tjqka][cdhs]){2})\s*)?"
    r"(?:要(?:不要)?|[應应]?[該该](?:不[該该])?)?(?:跟注?|[棄弃]牌?|加注?|推|全下|下注)"
    r"(?:[嗎吗呢]|[還还]是|[？?])"
)
_DECISION = (
    r"[現现]在我?(?:要(?:不要)?|[應应]?[該该](?:不[該该])?)?"
    r"(?:跟注?|[棄弃]牌?|加注?|推|全下|下注)(?:[嗎吗呢]|[還还]是|$|[\s，,。！？!?])|"
    r"(?:全桌|大家|[對对]手|他[們们]|桌上)都?在等我|"
    r"(?:正在|[現现]在|[還还]在)等我(?:[動动]作|行[動动]|[決决]定|下注|[選选])|[現现]在[輪轮]到我|"
    rf"{_NOT_PAST}(?:[輪轮]到?我|[換换]我)(?:了|行[動动]|(?=.{{0,12}}{_COUNTDOWN})|{_ACTION_QUESTION})"
    rf"(?![^。!?？]{{0,36}}{_PLAYED})|"
    rf"{_NOT_PAST}我[還还][沒没](?:[決决]定|想好).{{0,10}}(?:[跟接推棄弃]|加注|下注|全下)|"
    rf"(?:[這这]一?[手把局]|[現现]在|正在|[還还]在|{_NOT_PAST}我在)在?等(?:[對对]手|玩家|[對对]方)(?:回[應应]|行[動动]|下注|[決决]定)|"
    r"[現现]在(?:我)?(?:要不要|[該该]不[該该])接(?:推|.{0,8}全下)|"
    r"正在[決决]策|我[現现]在要(?:跟|[棄弃]|加|推|打幾|下多少)|"
    rf"{_NOT_PAST}(?<![我只])我?{_COUNTDOWN}(?![^。!?？]{{0,30}}{_PLAYED}).{{0,18}}"
    r"(?:[決决]|要不要|[輪轮]到|提醒我|怎[麼么](?:打|[辦办])|[該该]不[該该]|[跟推加棄弃](?:[嗎吗]|[還还]是))"
)
_SECONDS = r"(?:[0-9０-９]+|one|two|three|four|five|six|seven|eight|nine|ten)\s*(?:sec(?:ond)?s?|s)"
_TURN = r"my (?:turn|action)(?! (?:to act )?in (?:this |the |a )?replay)"
_ENGLISH = (
    r"i(?: am|['’]m) waiting for (?:my |the )?(?:opponent|player) to (?:act|bet|decide|respond)|"
    r"hand (?:is )?in progress|my turn (?:to act )?now|"
    rf"(?<!when )(?<!if )it(?: is|['’]s) {_TURN}|"
    r"(?<!when )(?<!if )(?:i am|i['’]m|we are|we['’]re)\s+"
    r"(?:(?:currently|still) (?:playing|at (?:the |a )?final table)|(?:(?:currently|still)\s+)?"
    r"(?:on (?:a )?break in (?:an? |this |the )?tournament|in\s+(?:the middle of )?(?:an?|this|the)\s+(?:(?:live )?hand|mtt|tournament|cash game)|"
    r"playing (?:(?:a|this|the) hand(?! (?:back|in (?:this |the |a )?(?:replay|trainer)))|"
    r"live (?:right )?now|poker|(?:an? |this |the )?(?:tournament|mtt|cash game|final table))|on the clock))|"
    rf"(?<!had )(?<!were ){_SECONDS}\s+(?:left to (?:act|decide)|(?:in|on) (?:my |the )?time.?bank)|"
    rf"i(?:(?: only)? have|['’]ve (?:only )?got) (?:only )?{_SECONDS} (?:left|remaining)|"
    r"live hand right now|clock is on me|my action now|action on me|time.?bank (?:is )?(?:running|ticking)|"
    r"(?<!was )(?<!were )waiting (?:for me to act|on me)"
)
# A fragment like "still playing" at the start of a clause can stand for
# the player, unlike "my opponent was still playing" in a hand history.
_FRAGMENT = (
    rf"(?:^|[.,!?，。！？])\s*(?:{_TURN}(?: to act|[.,!?:\s]+(?:should|do|can) i (?:call|fold|raise|bet|check|jam|shove))|"
    r"(?:still|currently) playing|playing (?:live |(?:a|this|the) hand )?(?:right )?now|on the clock|"
    rf"{_SECONDS} (?:left|remaining)[.,!?\s]+(?:should i|do i|call|fold|raise|jam|shove))"
)
# Python's Unicode word boundaries differ from JavaScript's for mixed
# Chinese/English text, e.g. "5 seconds left to act請給我建議".
IN_PLAY = rf"{_PLAYING}|{_DECISION}|(?:(?<![a-z0-9_])(?:{_ENGLISH})|{_FRAGMENT})(?![a-z0-9_])"
_active = re.compile(IN_PLAY, re.I)


def in_play(text) -> bool:
    return isinstance(text, str) and bool(_active.search(text))
