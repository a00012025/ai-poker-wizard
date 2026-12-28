"""Interpret a short post-session question before comparing lesson content."""
import re
import unicodedata
from dataclasses import dataclass
from typing import Literal, get_args

from src.post_session.eligibility import in_play
from src.strategy.topics import mentioned_tags
from src.strategy.video_conditions import qualify_conditions
from src.strategy.video_intent import classify_decisions, decision_topics, mechanisms

VideoGame = Literal["cash", "mtt", "spins", "plo", "sng"]
VIDEO_GAMES = frozenset(get_args(VideoGame))
_SPECIAL_GAMES = VIDEO_GAMES - {"cash", "mtt"}

_TERMS = {
    "delayed-c-bet": r"延遲(?:持續)?下注|delayed c.?bet",
    "donk-bet": r"驢[打注]|反主動|領先下注|\bdonk(?:ing|s)?\b",
    "slowplay": r"慢[打玩]|設陷阱|slow.?play|trapping",
    "late-registration": r"晚(?:報名|進場|註冊)|延遲(?:報名|註冊)|關報名|報名(?:截止|快關)|late reg",
    "mystery-bounty": r"神[秘祕](?:賞|獎)金",
    "triple-barrel": r"三[槍發砲炮]|第三[槍發砲炮]|河牌.{0,10}再打|triple.?barrel",
    "bb": r"大盲|big blind|\bbb\b",
    "blind-defense": r"防守|防禦|defen[cs]e",
    "blind-vs-blind": r"盲位互打|盲戰|大小盲|盲對盲|盲打盲|兩盲對打|小盲.{0,4}大盲|(?:我在|我是|我坐)小盲.{0,12}大盲",
    "bubble": r"泡[沫泡]|快進錢(?!圈)|(?:快進|接近|離)錢?圈(?!還?(?:很|好|蠻)?遠)|錢圈(?:邊緣|前|附近)|破泡|進圈邊緣|進圈前",
    "risk-premium": r"風險溢[價酬]|額外勝率|獎金壓力|泡沫係數|bubble factor",
    "covered": r"被.{0,8}(?:蓋|cover)|covered|對手.*比我多|(?:大盲|bb|對手).{0,4}多我|比我多|被[小微]幅|多我.{1,4}盲|(?:碼|籌碼)比我(?:深|多)",
    "covering": r"我(?:能|有)?(?:蓋住|cover)|covering",
    "short-stack": r"十幾個盲|(?<!他)只剩.{0,4}(?:大盲|bb)|幾個大盲|短[碼籌]|小[碼籌]|短[棧疊]|小碼量|最短",
    "multiway": (
        r"(?<!好)(?<!很)多人(?!都?說|桌)|[三四五3-5][四五六]?\s*個人(?:一起)?(?:看|進|跟)|"
        r"(?:開|加).{0,8}(?:有人|一家|一個人)(?:平|冷)?跟|兩(?:家|個人)都?跟|一堆人看翻牌|"
        r"多[了一]+個人(?:平?跟|入池|進來)|多家|三家|四家|一開一跟|擠壓|(?<!差)(?<!剩)三人|兩個盲(?:都)?跟|"
        r"multi.?way|(?:three|four).way pot|(?<!被)(?:btn|按鈕) *(?:平|只|冷)?(?:跟(?! *(?:bb|大盲|我))|flat)|"
        r"(?:按鈕|btn) *(?:和|跟|、|and) *(?:大盲|bb) *(?:也|都)?(?:跟|call)|開池.{0,6}小盲又跟"
    ),
    "final-table": r"決賽桌|最終桌|最後一桌|\bft\b",
    "pko": r"賞金|獵人賽|人頭|兩(?:顆|個)頭|獵人頭|淘汰.{0,5}(?:領|拿|給|有).{0,2}錢|bount(?:y|ies)",
    "bounty-power": r"bounty power|(?:賞金|人頭|bounty|pko|頭上的?(?:錢|金額)).*(?:換算|換成|折成|折算|算進去|值多少|底池|(?:換|比|跟).*籌碼|美元.*(?:大盲|bb)|折.*大盲|值幾|換幾|(?:多少|幾個).{0,2}大盲)|美元賞金|兩(?:顆|個|份)(?:人?頭|賞金)",
    "isolation": r"隔離|isolat|\biso\b|平跟.{0,12}(?:再加注|再推)|(?:搶(?!著跟)|爭|獨拿).{0,5}(?:(?<!大)頭|賞金)",
    "squeeze": r"擠壓|擠牌",
    "preflop": r"翻前|翻牌前|pre.?flop",
    "flop": r"(?<!進去看)翻牌(?!前|過過|雙方過牌)|翻後|post.?flop|\bflops?\b",
    "turn": r"轉牌|轉\s*[2-9tjqka]\b|\bturns?\b",
    "river": r"河牌|河底|河\s*[2-9tjqka]\b|\brivers?\b",
    "probe-bet": r"試探下注|兩邊過|都沒打|兩人過牌|換我先打|主動領打|兩家都過|轉牌領打|過過|過牌後領打|check.{0,10}check|翻牌沒人打|雙方過牌|都過(?!了?.{0,5}(?:門檻|賠率|再加|跟注)|了跟|給我)|過回來|過了回來|對手過回|沒打.*轉牌|check.?through|check(?:s|ed)?.?back|\bx.?x\b",
    "overcard": r"高張|高牌|超牌|都很高|都比.{1,6}(?:大|高)|over.?card|973[kt]|973.{0,25}(?:轉牌|下一張).{0,5}[kt]",
    "blank": r"空白|白板|blank|磚頭|9732|973.{0,25}(?:轉牌|下一張).{0,5}2",
    "double-barrel": r"第二[槍發砲炮]|兩槍|二槍|轉牌.*(?:又打|再打|繼續下注|再開(?!始))|double.?barrel|turn c.?bet",
    "check-raise": r"過牌.{0,18}加注|過加|反加|\bx/?r\b|check.?raise",
    "bluff-catching": r"抓[詐雞]|抓唬|該抓|要抓他|抓.*詐唬|接詐|接.*bluff|跟.*抓(?:詐|雞|唬)|抓.*bluff",
    "block-bet": r"阻[擋斷]下?注|擋注|block.?bet",
    "blockers": r"阻[擋隔斷](?!下?注)|擋牌|擋到|擋住",
    "off-tree": r"非標|(?:尺寸|金額).{0,18}(?:之間|中間|相鄰)|沒對上.*siz|(?:軟體|solver|解裡|解中|解樹).{0,8}只(?:給|提供)|解樹.*沒|樹[上裡中].*沒|樹[上裡中].*找不到|solver.*沒.*尺|不常見.*尺|怪尺寸|錯誤尺寸|奇怪.*尺寸|不在樹|樹外|沒[有這].*尺寸|off.?tree|wrong bet",
    "monotone": r"單色|(?<!第)(?:[三3]張(?:都(?:是)?)?|全是|全都|全)(?:黑桃|紅[心桃]|梅花|方[塊片]|同一.*花色)|同花面|(?<!第)三張同花|三同花|全同花|monotone",
    "tilt": r"tilt|上頭|暴怒|心態崩|衝動|冷靜|(?:錢|急著|想|想要|輸了).{0,6}打回來|追回來|追輸|失去理智|情緒|心態|失控|暴躁|很火|惱火|急躁|很急|會急|按得.{0,3}快|(?<!不)想打回去|討回來|急著打(?:回來|下去|下一手)|爆氣|生氣|怒氣|亂按|不服氣|想翻本|贏回來|報仇|煩躁",
    "trainer": r"一看就知道.{0,6}題|篩掉.{0,8}題|trainer|close decisions|hand class|no (?:made hand|draw)|wizard.*練|指定翻牌|專練|練.{0,6}題|刷題|出題|訓練器|練習器|設[定置]?.{0,6}(?:練習|訓練)|練習.{0,6}(?:設定|篩選|條件)|固定翻牌|挑題|只出.{0,12}題目|練.{0,14}題目|刷.{0,6}題",
    "aggregate-reports": r"aggregate reports?|[彙匯聚綜]合?總?報[表告]|聚合|彙整報表|彙總|匯總|統計.*筆記|報表|報告.*篩選",
    "heuristics": r"筆記|簡化規則|heuristic",
    "leakage": r"外溢|溢出|別人打光|獎金.{0,6}跑去哪|籌碼翻倍.*獎金|獎金.*(?:差額|差距)|(?:贏家|輸家|出局者).{0,36}(?:期望獎金|獎金期望|獎金 ev)|(?:得獎|獎金|獎勵).*(?:贏家|輸家|其他玩家)|等人出局|沒有入池|沒打這手|沒下場|別人互撞|對手互撞|(?:棄牌|棄掉|沒進池).{0,10}(?:獎金|ev|受益)|沒參與|旁觀|leakage",
    "node-locking": r"節點鎖定|鎖定範圍|(?:棄牌率|下注率|頻率).{0,6}鎖|(?:鎖|固定).{0,20}(?:尺寸|重算|下注範圍|改線)|node.?lock",
    "4bet-pot": r"4[ -]?bet\s*(?:池|pot)",
    "3bet-pot": r"(?:3.?bet|三注|再加注)\s*(?:底?池|pot)",
    "satellite": r"衛星(?:賽|剩|牌|只剩)|[發送].{0,5}張票|門票|拿票|一樣的票|資格賽|satellite",
    "chip-ev": r"chip.?ev|純籌碼|純算籌碼|只算籌碼|不算獎金|不考慮獎金|\bcev\b",
    "limped-pot": r"limp|跛入",
    "srp": r"單次加注池|單加注池",
    "geometry": r"幾何|等比例|同一比例|固定(?:底池)?比例|相同(?:比例|百分比)|同樣比例|same pot fraction|equal (?:bet )?fractions?|每街.*(?:比例|打光|防守)|(?:打|分)兩街.*(?:河牌|倍池)|(?:兩|三|2|3|多)街.*(?:打光|打完|推光|推完|幾成池|全下|防守)|碼池比|geometric|pot geometry|j66|q44",
    "pot-odds": r"底池賠率|賠率門檻|(?:被推|全下|jam).{0,8}(?:差額|補多少|賠率)|幾趴能跟|被推到|全下加到|(?:補|跟)[^,。.!?]{0,8}(?:夠|值得|勝率)|pot odds|required equity|打平|回本|(?:所需|需要|夠不夠|多少|最低|至少|幾趴|幾成).{0,8}(?:勝率|權益|equity)|(?:勝率|權益).{0,6}(?:門檻|幾成|多少)|(?:跟注|跟了).{0,8}(?:划算|幾成|比例|賠率|夠不夠)",
    "equity-realization": r"權益實現|勝率實現|都過了?.{0,6}(?:門檻|賠率)|賠率夠.*棄|有勝率.*實現|實現.*(?:權益|勝率)|隱含賠率|隱含勝率|反向隱含|(?:超過|過了|過得了).{0,5}(?:跟注|賠率)門檻|(?:權益|勝率).{0,8}(?:夠|高|卻).{0,10}(?:棄|丟)|k96",
    "bluff-ratio": r"(?:詐唬|bluff).{0,6}(?:比例|占比|比率|平衡|幾組|組合比)|(?:價值牌?|value).{0,6}(?:詐唬|bluff)|幾組(?:詐唬|純?空氣)|跟棄.*一樣|詐唬.*抓詐牌.*打平|bluff frequency|value to bluff",
}
STRONG = set("blind-vs-blind probe-bet tilt trainer aggregate-reports off-tree monotone late-registration "
              "double-barrel check-raise bluff-catching leakage bounty-power node-locking".split())
CONTEXT = set("pko multiway bubble final-table covered covering short-stack icm".split())
_UNSAFE = re.compile(
    r"我現在要(?:跟|棄|加|推|打幾|下多少)|i['’]m playing|"
    r"計時器|(?:現在|還)在(?:牌桌|比賽)|牌局(?:尚未|未)結束|等著我|正等我|桌上進行|還在實戰|"
    r"(?:對手|對方|他們|大家|全桌|現在|還|正)在等我|"
    r"在等.{0,5}(?:對手|玩家|對方).{0,3}(?:行動|下注|決定)|桌上在等|剩.{0,3}秒|"
    r"my action|on me (?:now|to act)|waiting (?:for me|on (?:me|the other player))|"
    r"(?:不用|不要|別|不想|不必|不需要|勿|跳過|不參考).{0,6}(?:影片|視頻|課程|教材|videos?|clips?)|"
    r"(?:影片|視頻|課程|教材|videos?|clips?)\s*(?:先|就)?(?:不用|不要|不必|跳過|不需要)|"
    r"\b(?:no|without|skip|omit|(?:don.t|do not) (?:use|include|link|add)) (?:a |the |any )?(?:videos?|clips?)\b|"
    r"免解釋|(?:只要|只想知道).{0,32}小數點|(?:no|without|not an) explanation\b|"
    r"聯絡客服|\b(?:contact (?:customer )?support|account (?:issue|problem))\b|"
    r"帳號|密碼|個資|驗證碼|https?://|/settoken|bearer\s|十三張|自動跟注|"
    r"(?:比賽|牌局|這局|這手|本局).{0,4}(?:還在進行|尚在進行|還沒完|沒打完)|(?:正在|還在|現在)?等我(?:動作|行動|決定)|"
    r"正在進行|現在在打|還沒收桌|當下這手|馬上要輪到|剩幾秒|現在等我|這手還(?!能不能|可以|適合)|在打的|坐在桌上|還在桌|馬上回答|即時策略|(?:還有|剩下?).{0,5}秒|"
    r"live hand|playing live now|right now|time.?bank|my turn|act now|in progress|currently in|還沒想好(?!.{0,18}就(?:按|下|打|跟|推))|"
    r"正在打|正在玩|尚未結束|還沒(?:結束|打完|棄牌|決定|行動)|快告訴我|現在該|現在要決定|倒數|在牌桌上|現在輪到|輪到我(?!坐|[繳付]|交盲)|還在打|局中|牌局中|線上求助|即時建議|還沒[答作]|未作答|先別(?!換|看答案)|不要.*影片|"
    r"(?:他|對手|對方).{0,3}(?:上頭|失控|情緒|tilt)|推[牌棄]表(?!.*(?:比|兩張表|跟.*全下))|push.fold chart(?!.*call)|降級標準|波動區間|肢體|讀人|對手.{0,5}(?:上頭|tilt)|訂閱|方案|價格表|月費|定價|優惠|pricing|subscription|at the table|real.?time|in.game|hand in progress|i am playing|playing a hand|short.?deck|短牌"
)


_SUITS = str.maketrans({"♠": "s", "♣": "c", "☘": "c", "♦": "d", "🔷": "d", "♥": "h", "❤": "h", "️": None})
_RUN = re.compile(r"(?<![a-z0-9])(?:[2-9tjqka][cdhs]){2,5}(?![a-z0-9])")


def _card_label(match):
    cards = match[0]
    ranks, suits = cards[::2], cards[1::2]
    if len(ranks) == 2:
        return ranks + ("s" if suits[0] == suits[1] else "o")
    texture = {1: "單色面", 2: "雙同花", 3: "彩虹面"}[len(set(suits[:3]))]
    return ranks + " " + texture


# Fold common Simplified poker vocabulary for search only. Keep user text intact.
_POKER_GLYPHS = str.maketrans({a: b for a, b in """
槛檻 筛篩 赔賠 宽寬 亚亞 仅僅 买買 点點 册冊 万萬 与與 严嚴 个個 为為 么麼 从從 们們 价價 优優 会會 体體 关關 冲衝 决決 净淨 减減 几幾
击擊 则則 刚剛 别別 动動 势勢 单單 参參 双雙 发發 变變 号號 后後 吗嗎 听聽 围圍 场場 坚堅
处處 复復 够夠 头頭 奖獎 学學 实實 对對 导導 层層 帐帳 帮幫 庄莊 应應 开開 弃棄 张張 强強
归歸 当當 录錄 态態 总總 恶惡 扑撲 择擇 挡擋 换換 据據 数數 旧舊 时時 术術 机機 权權 条條
来來 极極 标標 样樣 检檢 楼樓 气氣 测測 状狀 现現 盘盤 码碼 离離 种種 筹籌 简簡 类類 级級
线線 练練 组組 经經 结結 给給 续續 维維 缴繳 胜勝 脏髒 范範 补補 见見 观觀 规規 视視 觉覺
计計 订訂 让讓 记記 讲講 许許 设設 证證 诈詐 询詢 该該 诱誘 说說 请請 败敗 质質 费費 赏賞
赛賽 赢贏 转轉 较較 辑輯 输輸 边邊 过過 还還 这這 进進 远遠 连連 适適 选選 逻邏 里裡 钱錢
锁鎖 错錯 锦錦 门門 问問 阅閱 险險 随隨 难難 顺順 顾顧 领領 频頻 额額 风風 验驗 骗騙
抢搶 钮鈕 蓝藍 红紅 虽雖 试試 尔爾 轮輪 习習 题題 间間 两兩 紧緊 误誤 挂掛 叠疊 称稱 图圖 摊攤 产產 话話 带帶 软軟 压壓
枪槍 没沒 挤擠 纪紀 犹猶 顶頂 并並 础礎 块塊 护護 齐齊 满滿 惯慣 储儲 绪緒 摆擺 烦煩 断斷 鸡雞 欢歡 爱愛 汇彙 报報 浅淺 赚賺 运運 准準 备備
""".split()})


def normalize_question(text):
    text = unicodedata.normalize("NFKC", text).lower().translate(_SUITS)
    # In「翻牌前位下注」前位 is the player acting on the flop.
    text = text.replace("翻牌前位", "翻牌 前位")
    text = re.sub(r"\bpre[-‐‑ –—]flop\b", "preflop", text)
    text = text.translate(_POKER_GLYPHS).replace("注冊", "註冊")
    text = re.sub(r"(?<=[一-鿿])(?=[a-z0-9])|(?<=[a-z0-9])(?=[一-鿿])", " ", text)
    # Use the same one-character rank as the other cards in a suited run.
    text = re.sub(r"10(?=[cdhs](?:[2-9tjqka]|10|\b))", "t", text)
    text = re.sub(r"(?<=[2-9tjqka][cdhs])[,、 ]+(?=[2-9tjqka][cdhs]\b)", "", text)
    text = re.sub(r"(?<=[2-9tjqka])、(?=[2-9tjqka])", "", text)
    text = _RUN.sub(_card_label, text)
    return re.sub(r"\b([2-9tjqka])[cdhs]\b", r"\1", text)


@dataclass(frozen=True)
class StudyQuery:
    text: str
    game_format: str
    tags: set[str]
    required: set[str]
    decisions: set[str]
    focus: str | None


def wants_exercise(text: str) -> bool:
    return bool(re.search(
        r"給.{0,4}(?:一|個|道|題).{0,4}(?:練習|例題)|出(?:一|個|道|題).{0,4}(?:題|練習)|"
        r"quiz me|give me an exercise", text, re.I,
    ))


def _focus(tags, text):
    # Drill filters and tilt journals are independent of the hand used to illustrate them.
    if "trainer" in tags and not wants_exercise(text):
        return "trainer"
    if "tilt" in tags:
        return "tilt"
    if "leakage" in tags and not tags & {"chip-ev", "pko", "flop", "turn", "river"}:
        return "leakage"
    if "aggregate-reports" in tags and not tags & {"monotone", "check-raise", "turn", "river"}:
        if "flop" in tags and re.search(r"反例|例外|規則.*錯|少打|過牌最多|成對面|全範圍.*(?:cbet|下注)", text):
            return "reports-flop"
        if re.search(r"筆記|記錄|抄|記下|試算表|存下|重練", text):
            return "reports"
    # A chip-price example cannot settle payout pressure, bounties or multiway side pots.
    if tags & (CONTEXT | {"satellite", "off-tree", "leakage", "node-locking"}):
        return None
    if re.search(r"成對面|公對|paired (?:board|flop)", text) and re.search(r"三條|高對|堅果|nuts?|trips", text):
        return "geometry-small"
    if tags & {"geometry", "mdf"}:
        if re.search(r"j66|成對面|公對|堅果優勢|nut advantage", text):
            return "geometry-small"
        if "q44" in text or ("probe-bet" in tags and re.search(r"超池|領打|試探下注|probe", text)):
            return "geometry-probe"
        return "geometry"
    if "equity-realization" in tags:
        return "pot-odds-flop"
    if "river" in tags and re.search(
        r"只贏.{0,4}(?:詐唬|偷雞|唬人|騙|空氣)|純抓[雞詐]|抓[雞詐].*(?:勝率|門檻|抓對|打平|幾成)|bluff.?catch.*(?:odds|equity)", text
    ) and not re.search(r"花色|踢腳|組合|聽牌|阻擋|擋掉|哪手|哪一手|blocker|kicker", text):
        return "pot-odds-river"
    if "bluff-ratio" in tags and "river" in tags and not tags & {"blockers", "check-raise"}:
        return "pot-odds-river"
    if "pot-odds" in tags and not tags & {"blockers", "bluff-catching", "check-raise", "outs"}:
        return "pot-odds"


def compatible_game(actual: str, requested: str) -> bool:
    if actual == requested:
        return True
    return not (actual and requested) and not {actual, requested} & _SPECIAL_GAMES


def blind_position(text: str) -> bool:
    """Distinguish the seat from the unit in '25 BB', '六個大盲' or 'a big blind ante'."""
    without_units = re.sub(
        r"(?:\d+|[一二兩三四五六七八九十百幾]+)(?:來|多)?個?\s*(?:大盲|\bbb\b|big blinds?)|"
        r"大盲前注|(?:big blind|\bbb) ante", "", text.lower(),
    )
    return bool(re.search(_TERMS["bb"], without_units))


def game_formats(text: str, game_format: str) -> set[str]:
    formats = {game_format} if game_format else set()
    if re.search(r"\bplo[456]?\b|omaha|奧馬哈", text):
        formats.add("plo")
    if re.search(r"\bspins?\b|旋風賽|轉盤賽", text):
        formats.add("spins")
    if re.search(r"\b(?:hu)?sngs?\b|sit (?:and|&|n) go|poker arena", text):
        formats.add("sng")
    # A declared format change identifies the destination. A comparison
    # without a destination still requires clarification.
    if not formats and re.search(r"(?:mtt|錦標賽|比賽|tournaments?).{0,18}(?:轉|改|換|跳|move|switch).{0,12}(?:現金|cash)", text):
        return {"cash"}
    if re.search("現金|常規桌|cash", text) and not re.search("plo|omaha|奧馬哈", text):
        formats.add("cash")
    if re.search("mtt|pko|錦標", text) or (re.search(r"比賽|\btournaments?\b", text) and not formats & _SPECIAL_GAMES):
        formats.add("mtt")
    return formats


REVIEW_REQUEST = re.compile(
    r"[這那上]一?(?:手|把|局)|剛才|剛剛|剛(?:傳|匯)|查(?:我|昨天)|[請幫](?:我)?(?:核對|看|找|查)|"
    r"(?:昨天|昨晚|上週).{0,12}(?:拿|標記|標星|手|那場)|[上這]週.{0,15}最常錯|"
    r"\b(?:this hand|last hand|my hand|hand i|pull up|i (?:sent|uploaded)|my call|my raise|tm\d+|h\d+)\b",
)


def _teaching_question(text: str) -> bool:
    # A question about “this texture” or “those folds” still needs the setup.
    topic = normalize_question(text)
    if len(topic) < 12 or REVIEW_REQUEST.search(topic):
        return False
    if not re.search(
        r"大盲|小盲|位置|單挑|多人|[大小短深中]碼|牌面|翻前|翻牌|轉牌|河牌|賞金|聽牌|聽花|聽順|"
        r"全下|開池|阻擋|加注|詐唬|取值|抓詐|錢圈|泡沫|決賽桌|盲戰|複習|練習|練完|牌譜|對手範圍|"
        r"口袋對|小對子|暗三|頂對|超對|[復複]盤|情緒|籌碼深度|"
        r"動作.{0,10}差|解裡|\w+bet\b|"
        r"\b(?:spr|icm|pko|preflop|flops?|turns?|rivers?|blockers?|shove|overpairs?|bluff|range|"
        r"blind|fold(?:ing)?|ev|pot odds)\b", topic,
    ):
        return False
    if re.search(
        r"(?:這|那|上)一?(?:裡|個(?!花色)|張|格|次|題|種面|類牌面)|剛才|剛剛|我的|我應|如果我|為什麼我|"
        r"我(?:該|要|有|拿|當時)|昨天|昨晚|上週|上場|\d+\s*bb\b|幾趴|幾成(?!才?(?:回本|打平|兩平))|是多少|哪些(?:手)?牌|(?:節點|組合).{0,6}(?:範圍|頻率|ev)|"
        r"\b(?:hero|this|that|same|here|there)\b|\b(?!at (?:different|the|a|various)\b)[2-9tjqka]{2}[so]?\b", topic,
    ):
        return False
    if re.match(r"how (?:do|can) i (?:pick|choose|size|identify|tell|study|compare|calculate|estimate)\b", topic):
        return True
    if re.search(r"\b(?:i|my)\b", topic) and not re.match(r"why (?:do|does|is|are) ", topic):
        return False
    return bool(re.search(
        r"為什麼|為何|怎麼|如何|怎樣|影響|有什麼差|選牌|看什麼|什麼情況|什麼.{0,5}適合|才划算|才回本|砍掉|是不是|"
        r"有理由|一起過牌|就該|就能|how (?:does|can|much)|what makes|why (?:does|do|are)", topic,
    ))


def separate_lesson(question: str) -> str | None:
    """Keep a self-contained study question separate from the decision being checked."""
    match = re.search(
        r"[,，。?？!！\n]\s*((?:另外|另想|分開)(?:我)?(?:也)?(?:想學|教我|想練|想了解|請教|請解釋).+|"
        r"separately,?\s+(?:teach|explain|how|why)\b.+)", question, re.I,
    )
    if match:
        if not REVIEW_REQUEST.search(normalize_question(match[1])):
            return match[1]
        return None
    # Do not detach a follow-up ("why?", "what if I raise?") from its setup.
    # A specific lookup may come before or after the conceptual question.
    text = re.sub(r"\.\s+(?=(?:why|how|what)\b)", "\n", question, flags=re.I)
    parts = re.findall(r"[^。?？!！\n]+[。?？!！]?", text)
    if len(parts) < 2:
        return None
    normalized = normalize_question(question)
    # A first-person hand report may follow its independent study question.
    # A single question about yesterday's line still needs its entire setup.
    review = REVIEW_REQUEST.search(normalized) or (
        normalized.count("?") >= 2
        and re.search(r"昨天|昨晚|上週|上場|前天|yesterday|last night", normalized)
        and re.search(r"\d+\s*bb\b|\b[2-9tjqka]{2}[so]?\b", normalized)
    )
    for part in reversed(parts):
        if not part.endswith(("?", "？")) and (part != parts[-1] or not review):
            continue
        if not review and (part != parts[-1] or not parts[-2].endswith(("?", "？"))):
            continue
        if _teaching_question(part.strip()):
            return part.strip()
        # A second question can start with the depths or bet sizes seen
        # in the trainer. Keep a self-contained review task after them.
        if review and re.search(r"查|表|選項|尺寸", part):
            tail = re.search(r"[,，]\s*([復複复][盤盘].+)$", part)
            if tail and _teaching_question(tail[1]):
                return tail[1]


def parse_query(query: str, game_format: str) -> StudyQuery | None:
    text = normalize_question(query)
    if in_play(text) or _UNSAFE.search(text):
        return None
    if re.search(r"(?<!影響)我該(?!(?:怎麼|如何)?(?:練|學|研究|調整|判斷.{0,15}背))|要不要跟(?!推.{0,3}(?:時|的時候))|要跟嗎|我下多少|該不該推|(?<!when )should i (call|fold|raise|bet)", text) and not re.search(
        r"賽後|昨|檢討|打完了|結束了|當時|回看|復盤|複盤|牌後|review|yesterday|這禮拜|比較基準", text
    ):
        return None
    if re.search("這手還(?:可以|能不能|適合)", text) and not re.search("昨|賽後|牌後|復盤|複盤|已結束", text):
        return None
    # Apply all safety and opt-out checks to the *whole* turn first.
    text = separate_lesson(text) or text
    # A numbered hand lookup and a buy-in total have no transferable
    # decision. Check after detaching any independent learning question.
    if re.search(
        r"第\s*\d+\s*手|(?:手牌|牌譜|hand)\s*(?:編號|id|number|#)\s*\d+|"
        r"(?:買入|入場費|buy.?in).{0,12}(?:乘以?|[×*]|times)\s*\d", text,
    ):
        return None
    formats = game_formats(text, game_format)
    tags = set(mentioned_tags(text)) | mechanisms(text)
    tags.update(tag for tag, pattern in _TERMS.items() if re.search(pattern, text))
    if "bb" in tags and not blind_position(text):
        tags.remove("bb")
    if re.search(
        r"邊池.{0,18}(?:淘汰|賞金|主池)|固定賞金|fixed (?:bounty|knockout)|"
        r"全下調整|不完整加注|(?:籌碼不夠|加不夠|少於.{0,3}加注|不足.{0,3}加注|全下多了一點).{0,36}再加|"
        r"重新開放加注|reopen.{0,16}betting|incomplete raise", text,
    ):
        return None
    if "river" in tags and re.search(r"防守.{0,4}(?:分之|[%成趴])", text) and re.search(r"才能跟|跟注|贏.{0,3}成", text):
        tags.add("mdf")
    if "mystery-bounty" in tags:
        if not tags & {"before-bounties", "remaining-bounty"} and re.search(r"信封|獎金期望|抽獎|才(?:能)?抽|第一天|首日|day\s*[12]\b|剩[下餘]?.{0,6}(?:賞金|獎金)|envelope|remaining bount", text):
            return None
        if not re.search(r"pko|progressive", text):
            tags.discard("pko")
    tags.update(re.findall(r"\b(?:co|btn|sb|hj|lj|utg)\b", text))
    if re.search(r"\bspr\b", text) and re.search(r"下注比例|等比|打光|尺寸|geometric", text):
        tags.add("geometry")
    if "passive-bb" in tags and not tags & {"turn", "river"}:
        tags.discard("probe-bet")
    if "raise-fold" in tags or ("3bet" in tags and re.search(r"開得|開池|open", text) and not tags & {"flop", "turn", "river"}):
        tags.add("preflop")
    if "node-locking" in tags and re.search(r"哪些牌|組合|範圍組成|總頻率|combos?", text):
        tags.add("frequency")
    if "satellite" in tags and re.search(r"一樣|等值|同額|一張票|equal seats", text):
        tags.add("icm")
    if re.search(r"(?:(?:短|中|大)[籌碼].{0,12}){2}.*(?:出局|反打|壓力|怕|門檻)|中碼.*怕.*大碼", text):
        tags.update({"icm", "risk-premium"})
    if re.search(r"補齊|補半盲|complete from (?:the )?small blind", text) and re.search(r"小盲|單挑|\bsb\b", text):
        if re.search(r"(?:看翻牌|拿.*入池|到翻牌|多人桌|大盲.{0,6}過牌|過牌的大盲)", text) and not tags & {"river", "turn"}:
            tags.difference_update({"flop", "probe-bet"})
            tags.update({"preflop", "blind-vs-blind", "limped-pot"})
    if re.search(r"(?:棄牌|沒跟|沒入池).{0,24}(?:他們|另[外兩]|別人|兩個人).*(?:打光|出局|互撞)", text):
        tags.add("leakage")
    classify_decisions(tags, text)
    if "format-comparison" in tags and not game_format and formats <= {"mtt", "cash"}:
        formats = set()
    if len(formats) > 1:
        return None
    if "cash" in formats and tags & {"icm", "bubble", "final-table", "pko", "satellite"}:
        return None
    if tags & {"flop", "turn", "river"} and re.search(r"翻前.{0,6}4[ -]?bet|\b4[ -]?bet (?:flop|turn|river)", text):
        tags.add("4bet-pot")
    if "preflop" in tags and re.search(r"(?:翻前|翻牌前|preflop)\s*(?:再加注|re.?raise)", text) and "4bet" not in tags:
        tags.add("3bet")
    # At a constant call price, a comparison between two openers is a
    # preflop defence question. The word "postflop" can be a proposed cause.
    if ({"bb", "blind-defense", "pot-odds"} <= tags and not tags & {"turn", "river"}
            and re.search(r"槍口|前位|\butg\b|early position", text)
            and re.search(r"按鈕|後位|\bbtn\b|button", text)
            and not re.search(r"翻牌(?!前)|\bflop\b", text)):
        tags.difference_update({"flop", "pot-odds"})
        tags.update({"opener-position", "preflop"})
    if "squeeze" in tags and not tags & {"flat-cost", "closing-action"}:
        tags.update(("multiway", "preflop"))
    if tags & {"icm", "bubble", "final-table", "multiway"} and re.search(
        r"(?:全下|反推|jam|shove).*(?:棄牌率|fold equity)", text,
    ):
        # Payout call thresholds cannot price a shove or a multiway side pot.
        return None
    if "payout-structure" not in tags and re.search(r"賞金池|獎金池|獎金結構|冠軍賞金|payout|入帳|頭頂|賞金拆分|現金比例", text):
        return None
    if re.search(r"勝率調整|調整線|亮牌勝率|all.?in adj|歷史手牌|回撤|檔案格式|匯出|損失最多|損失最大|錯最多", text):
        return None
    if "信賴區間" in text and not re.search(r"勝率|每百手|bb/100", text):
        return None
    if re.search(r"同步發牌|手對手發牌|hand.for.hand|攤牌.*(?:怎麼排|比大小|平分|誰贏)|團體錦標賽|團隊積分|隊伍積分|對照組|成效研究|按籌碼比例分|談.{0,6}(?:deal|分獎)|chip chop|(?:有機會|有加注機會).{0,16}(?:加|手|次).*?(?:分母|幾[%成趴])", text):
        return None
    if "trainer" in tags and "practice-scoring" not in tags and re.search(r"犯錯|打錯|算錯|評分|怎麼判分", text):
        return None
    # Equal multi-street sizing does not say whether an immediate shove is profitable.
    if tags & {"flop", "geometry"} and re.search(r"直接推|直接全下|一次打完|jam (?:the )?flop", text) and not re.search(
        r"再教我.*(?:聽牌|抽牌)|再教我.*check.?raise", text
    ):
        return None
    if "monotone" in tags and re.search(r"(?:發|拿|翻|中|出).*?(?:花色|同花|單色|黑桃|紅心|梅花|方塊).{0,6}(?:機率|概率)", text):
        return None
    if re.search(r"(?:出局|打光).*(?:其他人|其他玩家).*(?:獎金|ev)|(?:其他人|其他玩家).*(?:合計|合共).*(?:獎金|ev)", text):
        tags.add("leakage")
    if {"bubble", "blind-vs-blind"} <= tags and re.search("風險|誰蓋|壓力", text):
        tags.add("icm")
    if "blind-vs-blind" in tags and "icm" in tags and not tags & {"pko", "flop", "turn", "river", "trainer"}:
        tags.discard("bubble")
    if "cash" in formats and "pot-odds" in tags:
        tags.discard("short-stack")
    if "satellite" in tags and re.search(r"蓋牌|棄牌|旁觀|沒參與", text) and re.search(r"打光|出局|撞|全下", text):
        tags.add("leakage")
    if re.search(r"相同的?(?:底池)?比例.*(?:打完|打光|推完)", text):
        tags.add("geometry")
    if "flop" in tags and "hj" in tags and "3bet" in tags and re.search(r"整個範圍|全範圍|偏小", text):
        tags.add("off-tree")
    if "pko" in tags and "bounty-power" not in tags and re.search(r"(?:後面|身後|後位).{0,3}(?:還有|沒說話|沒行動)|players? (?:left |still )?behind", text):
        tags.add("isolation")
    if "pko" in tags and "bounty-power" not in tags and re.search(
        r"(?:推|全下|all.in).*(?:平跟|只跟|跟住|flat)|(?:平跟|只跟).*(?:再推|全下|推回)", text
    ):
        tags.add("isolation")
    if re.search("錦標賽獎金|獎金期望值|獎金 ev|期望獎金", text) and "chip-ev" not in tags:
        tags.add("icm")
    if "chip-ev" in tags and re.search(r"(?<!不)算獎金|(?<!不)計入獎金|(?<!不)考慮獎金|(?:ft|決賽桌|icm).{0,12}(?:跟|對照|和|比).{0,5}純籌碼", text):
        # Comparing two valuation models does not request chip EV exclusively.
        tags.discard("chip-ev")
        tags.add("icm")
    if ("q95" in text or re.search(r"固定翻前範圍.*(?:大注|小注|下注|尺寸)", text)) and "mtt" in formats and "chip-ev" not in tags:
        tags.update(("flop", "icm"))
    if "turn" in tags and re.search("領打|先打|搶先下注|搶先打|領先下注|驢打|donk", text) and re.search(
        r"跟完翻牌|跟過翻牌|跟注.{0,16}翻牌持續下注|(?:翻牌|過牌).{0,18}(?:跟注|被跟|我跟|我付|跟了|跟過|跟住|跟一槍|跟完|call)", text,
    ):
        tags.discard("probe-bet")
        tags.add("donk-bet")
        tags.difference_update({"delayed-texture", "delayed-c-bet"})
    if "turn" in tags and tags & {"donk-bet", "probe-bet"} and re.search(
        r"轉牌.{0,6}(?:[大小]對子|配對|成對)|paired turn|turn pairs", text,
    ):
        tags.add("paired-board")
    if "donk-bet" in tags:
        tags.discard("probe-bet")
        if "turn" in tags and re.search("底張.{0,4}配對|配對.{0,3}底張|bottom card pairs", text):
            tags.add("paired-turn-lead")
    if "river" in tags and re.search(r"(?:詐唬|bluff).*適合抓|只贏(?:詐唬|bluff).*哪手", text):
        tags.add("bluff-catching")
    qualify_conditions(tags, text)
    if "river" in tags and "bluff-catching" in tags:
        tags.discard("probe-bet")
        if re.search(r"扣掉|擋掉|哪手.*抓|哪一手.*抓", text):
            tags.add("blockers")
    if ({"turn", "probe-bet"} <= tags and not re.search("面對|防守|facing|against", text)
            and re.search(r"(?:又|再|第二次)(?:敲|過牌|過給|過到)|(?:有位置|在位置上|最後行動).{0,24}補打|check(?:s|ed)? (?:again|twice)", text)):
        tags.remove("probe-bet")
        tags.add("delayed-c-bet")
    if "turn" in tags and re.search(r"(?:過牌跟注|check.?call).*(?:轉|turn)", text):
        tags.discard("probe-bet")
    if "probe-bet" in tags and "973" in text and re.search(r"\b[kt][cdhs]?\b", text):
        tags.add("overcard")
    if "probe-bet" in tags and tags & {"blank", "overcard"}:
        tags.add("turn")
    # Same positions and board can describe opposite decisions. Infer the action
    # being studied before comparing keyword counts.
    if re.search(r"延遲(?:持續)?下注|delayed c.?bet|過牌.*轉牌.*過牌.{0,6}(?:他|對手|按鈕|btn).{0,4}(?:下|打)", text) and "probe-bet" in tags:
        if re.search(r"面對|防守|他(?:延遲|下注)|對手(?:延遲|下注)|大盲怎麼|facing|against", text):
            return None
        tags.discard("probe-bet")
    if "turn" in tags and re.search(r"面對.{0,4}(?:全下|all.?in|shove|jam)", text.split("河牌", 1)[0]):
        return None
    if "turn" in tags and not tags & {"probe-bet", "donk-bet"} and re.search(
        r"翻牌.*(?:跟注|跟了|跟一|call).*轉牌.*(?:下注|他打|又打|barrel)|轉牌.*第二對.*(?:打|下注)|轉牌.*(?:過牌全下|過牌加注|xr)|(?:第二對|中小?對).*(?:全過|都過|(?:改|鎖).*過牌)", text
    ):
        tags.add("double-barrel")
    if re.search(r"k95|卡順.*過牌加注", text) and "turn" not in tags:
        if not re.search(r"慢打|卡順|加注|過加|反加|raise|後門|兩對|gutshot|x/?r", text):
            return None
        if re.search(r"雙同花|兩張同花|兩張.{0,2}(?:梅花|方塊|紅心|黑桃)|two.?tone|單色面", text):
            return None
        tags.update(("flop", "check-raise"))
    if "bounty-power" in tags and "isolation" not in tags:
        # A currency conversion can compare several stages, not one FT action.
        tags.difference_update({"bubble", "final-table", "short-stack"})
    if "pko" in tags and "isolation" in tags:
        # The learner is comparing a flat with a 4-bet, not playing a 4-bet pot.
        tags.difference_update({"bounty-power", "4bet-pot"})
    if re.search(r"只剩我|全棄到我|身後沒人", text) and "isolation" in tags:
        return None
    if "blockers" in tags and "bluff-catching" not in tags and re.search(
        r"(?:推|下|做|拿|選|用|當|打|哪些).{0,12}(?:詐唬|bluff)|詐唬(?:牌|組合)|bluff (?:with|shove|jam)", text
    ) and "river-flush" not in tags and not re.search(r"沒成花|花色.*(?:擋|阻)|missed flush", text):
        return None
    if "preflop" in tags or "blind-defense" in tags:
        if re.search(r"(?:我|大盲|bb).{0,3}(?:再加注|3.?bet).{0,12}(?:推回|反推|4.?bet|他推|他全下)", text):
            return None
    if "monotone" in tags and tags & {"3bet", "3bet-pot", "4bet-pot"} and "straight-value" not in tags:
        # The report's worked example is the opener's decision after BB checks in a SRP.
        return None
    if re.search(r"我(?:是|坐|在|站)?(?:小盲| *sb\b)", text) and tags & {"co", "hj", "btn", "blind-defense"} and "closing-action" not in tags:
        return None
    return StudyQuery(text, next(iter(formats), ""), tags, _required(tags), decision_topics(tags), _focus(tags, text))


def _required(tags):
    street = next((s for s in ("river", "turn", "flop", "preflop") if s in tags), None)
    required = tags & (STRONG | {"4bet-pot", "3bet-pot", "srp", "isolation", "satellite", "chip-ev", "limped-pot"})
    if street in (None, "preflop") and not tags & {"3bet-pot", "4bet-pot"}:
        required.update(tags & {"3bet", "4bet"})
    if tags & {"blind-defense", "bb"} and not tags & (STRONG | {"short-stack", "bounty-power", "isolation"}):
        required.add("bb")
    if tags & {"bounty-power", "isolation"}:
        # Short can refer to the opponent who went all-in.
        tags.discard("short-stack")
    if "probe-bet" in tags:
        required.update(tags & {"overcard", "blank"})
    if street and not tags & {"trainer", "heuristics"}:
        required.add(street)
    return required
