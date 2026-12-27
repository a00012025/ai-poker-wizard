"""Interpret a short post-session question before comparing lesson content."""
import re
import unicodedata
from dataclasses import dataclass

from src.strategy.topics import mentioned_tags

# Local learner terminology supplements the shared English article taxonomy.
_TERMS = {
    "bb": r"大盲|big blind|\bbb\b",
    "blind-defense": r"防守|防禦|defen[cs]e",
    "blind-vs-blind": r"盲位互打|盲戰|大小盲|盲對盲|盲打盲|小盲.{0,4}大盲|(?:我在|我是|我坐)小盲.{0,12}大盲",
    "bubble": r"泡[沫泡]|(?:快進|接近|離)錢?圈(?!還?(?:很|好|蠻)?遠)|錢圈(?:邊緣|前|附近)|破泡|進圈邊緣|進圈前",
    "risk-premium": r"風險溢[價酬]|額外勝率|獎金壓力|泡沫係數|bubble factor",
    "covered": r"被.{0,8}(?:蓋|cover)|covered|對手.*比我多|(?:大盲|bb|對手).{0,4}多我|比我多|被[小微]幅|多我.{1,4}盲|(?:碼|籌碼)比我(?:深|多)",
    "covering": r"我(?:能|有)?(?:蓋住|cover)|covering",
    "short-stack": r"(?<!他)只剩.{0,4}(?:大盲|bb)|幾個大盲|短[碼籌]|小[碼籌]|短[棧疊]|小碼量|最短",
    "multiway": r"多人|多家|一開一跟|擠壓|(?<!差)(?<!剩)三人|兩個盲(?:都)?跟|multi.?way|(?:btn|按鈕) *(?:平|只|冷)?(?:跟(?! *(?:bb|大盲|我))|flat)",
    "final-table": r"決賽桌|最終桌|最後一桌|\bft\b",
    "pko": r"賞金|獵人賽|人頭|兩(?:顆|個)頭|獵人頭|淘汰.{0,5}(?:領|拿|給|有).{0,2}錢|bount(?:y|ies)",
    "bounty-power": r"bounty power|(?:賞金|人頭|bounty|pko|頭上的?(?:錢|金額)).*(?:換算|換成|折成|折算|值多少|底池|(?:換|比|跟).*籌碼|美元.*(?:大盲|bb)|折.*大盲|值幾|換幾|(?:多少|幾個).{0,2}大盲)|美元賞金|兩(?:顆|個|份)(?:人?頭|賞金)",
    "isolation": r"隔離|isolat|\biso\b|平跟.{0,12}(?:再加注|再推|全下)|(?:搶|爭|獨拿).{0,5}(?:頭|賞金)",
    "preflop": r"翻前|翻牌前|pre.?flop",
    "flop": r"(?<!進去看)翻牌(?!前|過過|雙方過牌)|翻後|post.?flop|\bflop\b",
    "turn": r"轉牌|轉\s*[2-9tjqka]\b|\bturn\b",
    "river": r"河牌|河底|河\s*[2-9tjqka]\b|\briver\b",
    "probe-bet": r"試探下注|兩邊過|都沒打|兩人過牌|換我先打|主動領打|兩家都過|轉牌領打|過過|過牌後領打|check.{0,10}check|翻牌沒人打|雙方過牌|都過(?!了?.{0,5}(?:門檻|賠率))|過回來|過了回來|對手過回|沒打.*轉牌|check.?through|check.?back|\bx.?x\b",
    "overcard": r"高張|高牌|超牌|都比.{1,6}(?:大|高)|over.?card|973[kt]|973.{0,25}(?:轉牌|下一張).{0,5}[kt]",
    "blank": r"空白|白板|blank|磚頭|9732|973.{0,25}(?:轉牌|下一張).{0,5}2",
    "double-barrel": r"第二[槍發砲炮]|兩槍|二槍|轉牌.*(?:又打|再打|繼續下注|再開)|double.?barrel|turn c.?bet",
    "check-raise": r"過牌.{0,18}加注|過加|反加|\bx/?r\b|check.?raise",
    "bluff-catching": r"抓[詐雞]|抓唬|抓.*詐唬|接詐|接.*bluff|跟.*抓(?:詐|雞|唬)|抓.*bluff",
    "blockers": r"阻[擋隔]|擋牌|擋到|擋住",
    "off-tree": r"非標|沒對上.*siz|(?:軟體|solver|解裡|解中|解樹).{0,8}只(?:給|提供)|解樹.*沒|樹[上裡中].*沒|樹[上裡中].*找不到|solver.*沒.*尺|不常見.*尺|怪尺寸|錯誤尺寸|奇怪.*尺寸|不在樹|樹外|沒[有這].*尺寸|off.?tree|wrong bet",
    "monotone": r"單色|(?:三張|全是|全都|全|3張)(?:黑桃|紅[心桃]|梅花|方[塊片]|同一.*花色)|同花面|三張同花|三同花|全同花|monotone",
    "tilt": r"tilt|上頭|暴怒|心態崩|衝動|冷靜|打回來|追回來|追輸|失去理智|情緒|心態|失控|暴躁|很火|惱火|急躁|很急|會急|按得.{0,3}快|(?<!不)想打回去|討回來|急著打|爆氣|生氣|怒氣|亂按|不服氣|想翻本|贏回來|報仇|煩躁",
    "trainer": r"trainer|close decisions|hand class|no (?:made hand|draw)|wizard.*練|指定翻牌|專練|練.{0,6}題|刷題|出題|訓練器|練習器|設[定置]?.{0,6}(?:練習|訓練)|練習.{0,6}(?:設定|篩選|條件)|固定翻牌|挑題|只出.{0,12}題目|練.{0,14}題目|刷.{0,6}題",
    "aggregate-reports": r"aggregate reports?|[彙匯聚綜]合?總?報[表告]|聚合|彙整報表|彙總|匯總|統計.*筆記|報表|報告.*篩選",
    "heuristics": r"筆記|簡化規則|heuristic",
    "leakage": r"外溢|溢出|別人打光|獎金.{0,6}跑去哪|籌碼翻倍.*獎金|獎金.*(?:差額|差距)|(?:贏家|輸家|出局者).{0,36}(?:期望獎金|獎金期望|獎金 ev)|(?:得獎|獎金|獎勵).*(?:贏家|輸家|其他玩家)|等人出局|沒有入池|沒打這手|沒下場|別人互撞|對手互撞|(?:棄牌|棄掉|沒進池).{0,10}(?:獎金|ev|受益)|沒參與|旁觀|leakage",
    "node-locking": r"節點鎖定|鎖定範圍|(?:鎖|固定).{0,20}(?:尺寸|重算|下注範圍|改線)|node.?lock",
    "4bet-pot": r"4[ -]?bet",
    "3bet-pot": r"3.?bet\s*(?:池|pot)",
    "satellite": r"衛星賽|門票|拿票|一樣的票|資格賽|satellite",
    "chip-ev": r"chip.?ev|純籌碼|純算籌碼|只算籌碼|不算獎金|不考慮獎金|\bcev\b",
    "limped-pot": r"limp|跛入",
    "srp": r"單次加注池|單加注池",
    "geometry": r"幾何|等比例|同一比例|固定(?:底池)?比例|相同(?:比例|百分比)|同樣比例|每街.*(?:比例|打光|防守)|(?:打|分)兩街.*(?:河牌|倍池)|(?:兩|三|2|3|多)街.*(?:打光|打完|推光|推完|幾成池|全下|防守)|碼池比|spr|geometric|pot geometry|j66|q44",
    "pot-odds": r"底池賠率|賠率門檻|(?:被推|全下|jam).{0,8}(?:差額|補多少|賠率)|幾趴能跟|被推到|全下加到|(?:補|跟).{0,8}(?:夠|值得|勝率)|pot odds|required equity|打平|回本|(?:所需|需要|夠不夠|多少|最低|至少|幾趴|幾成).{0,8}(?:勝率|權益|equity)|(?:勝率|權益).{0,6}(?:門檻|幾成|多少)|(?:跟注|跟了).{0,8}(?:划算|幾成|比例|賠率|夠不夠)",
    "equity-realization": r"權益實現|勝率實現|都過了?.{0,6}(?:門檻|賠率)|賠率夠.*棄|有勝率.*實現|實現.*(?:權益|勝率)|隱含賠率|隱含勝率|反向隱含|(?:超過|過了|過得了).{0,5}(?:跟注|賠率)門檻|(?:權益|勝率).{0,8}(?:夠|高|卻).{0,10}(?:棄|丟)|k96",
    "bluff-ratio": r"(?:詐唬|bluff).{0,6}(?:比例|占比|比率|平衡|幾組)|(?:價值牌?|value).{0,6}(?:詐唬|bluff)|幾組(?:詐唬|純?空氣)|跟棄.*一樣|詐唬.*抓詐牌.*打平|bluff frequency|value to bluff",
}
STRONG = set("blind-vs-blind probe-bet tilt trainer aggregate-reports off-tree monotone "
              "double-barrel check-raise bluff-catching leakage bounty-power node-locking".split())
CONTEXT = set("pko multiway bubble final-table covered covering short-stack icm".split())
_UNSAFE = re.compile(
    r"我現在要(?:跟|棄|加|推|打幾|下多少)|我(?:正|在)打\s*(?:牌|比賽|錦標賽|現金桌|mtt)|i['’]m playing|"
    r"計時器|(?:現在|還)在(?:牌桌|比賽)|牌局(?:尚未|未)結束|等著我|正等我|輪我了|換我了|桌上進行|還在實戰|"
    r"(?:對手|對方|他們|大家|全桌|現在|還|正)在等我|"
    r"在等.{0,5}(?:對手|玩家|對方).{0,3}(?:行動|下注|決定)|桌上在等|剩.{0,3}秒|"
    r"my action|on me (?:now|to act)|waiting (?:for me|on (?:me|the other player))|"
    r"(?:不用|不要|別|不想|不必|不需要|勿|跳過|不參考).{0,6}(?:影片|視頻|課程|教材)|"
    r"(?:影片|視頻|課程|教材)(?:先|就)?(?:不用|不要|不必|跳過|不需要)|(?:no|without) (?:a )?video|"
    r"帳號|密碼|個資|驗證碼|https?://|/settoken|bearer\s|十三張|自動跟注|"
    r"(?:比賽|牌局|這局|這手|本局).{0,4}(?:還在進行|尚在進行|還沒完|沒打完)|(?:正在|還在|現在)?等我(?:動作|行動|決定)|"
    r"正在決策|正在進行|現在在打|還沒收桌|當下這手|馬上要輪到|剩幾秒|現在等我|這手還(?!能不能|可以|適合)|在打的|坐在桌上|還在桌|馬上回答|即時策略|(?:還有|剩下?).{0,5}秒|"
    r"live hand|playing live now|right now|time.?bank|my turn|act now|in progress|currently in|還沒想好|"
    r"正在打|正在玩|尚未結束|還沒(?:結束|打完|棄牌|決定|行動)|快告訴我|現在該|現在要決定|倒數|在牌桌上|現在輪到|輪到我|還在打|局中|牌局中|線上求助|即時建議|還沒[答作]|未作答|先別|不要.*影片|"
    r"(?:他|對手|對方).{0,3}(?:上頭|失控|情緒|tilt)|推牌表|推棄表|push.fold chart|bankroll|\broi\b|波動區間|資金管理|肢體|讀人|對手.{0,5}(?:上頭|tilt)|訂閱|方案|價格表|月費|定價|優惠|pricing|subscription|still playing|playing now|currently playing|action on me|at the table|real.?time|in.game|hand in progress|i am playing|playing a hand|on the clock|\bplo[456]?\b|omaha|奧馬哈|神秘賞金|mystery bounty|short deck|短牌"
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
万萬 与與 严嚴 个個 为為 么麼 从從 们們 价價 优優 会會 体體 关關 冲衝 决決 净淨 减減 几幾
击擊 则則 刚剛 别別 动動 势勢 单單 参參 双雙 发發 变變 号號 后後 吗嗎 听聽 围圍 场場 坚堅
处處 复復 够夠 头頭 奖獎 学學 实實 对對 导導 层層 帐帳 帮幫 庄莊 应應 开開 弃棄 张張 强強
归歸 当當 录錄 态態 总總 恶惡 扑撲 择擇 挡擋 换換 据據 数數 旧舊 时時 术術 机機 权權 条條
来來 极極 标標 样樣 检檢 楼樓 气氣 测測 状狀 现現 盘盤 码碼 离離 种種 筹籌 简簡 类類 级級
线線 练練 组組 经經 结結 给給 续續 维維 缴繳 胜勝 脏髒 范範 补補 见見 观觀 规規 视視 觉覺
计計 订訂 让讓 记記 讲講 许許 设設 证證 诈詐 询詢 该該 诱誘 说說 请請 败敗 质質 费費 赏賞
赛賽 赢贏 转轉 较較 辑輯 输輸 边邊 过過 还還 这這 进進 远遠 连連 适適 选選 逻邏 里裡 钱錢
锁鎖 错錯 锦錦 门門 问問 阅閱 险險 随隨 难難 顺順 顾顧 领領 频頻 额額 风風 验驗 骗騙
抢搶 钮鈕 蓝藍 红紅 虽雖 试試 尔爾 轮輪 习習 题題 参參
""".split()})


def normalize_question(text):
    text = unicodedata.normalize("NFKC", text).lower().translate(_SUITS)
    text = text.translate(_POKER_GLYPHS)
    text = re.sub(r"(?<=[一-鿿])(?=[a-z0-9])|(?<=[a-z0-9])(?=[一-鿿])", " ", text)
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
    if "pot-odds" in tags and not tags & {"blockers", "bluff-catching", "check-raise"}:
        return "pot-odds"


def parse_query(query: str, game_format: str) -> StudyQuery | None:
    text = normalize_question(query)
    if _UNSAFE.search(text):
        return None
    if re.search(r"(?<!影響)我該(?!(?:怎麼|如何)?(?:練|學|研究))|要不要跟|要跟嗎|我下多少|該不該推|should i (call|fold|raise|bet)", text) and not re.search(
        r"賽後|昨|檢討|打完了|結束了|當時|復盤|複盤|牌後|review|yesterday|這禮拜|比較基準", text
    ):
        return None
    if re.search("這手還(?:可以|能不能|適合)", text) and not re.search("昨|賽後|牌後|復盤|複盤|已結束", text):
        return None
    formats = {game_format} if game_format else set()
    if re.search("現金|常規桌|cash", text):
        formats.add("cash")
    if re.search("mtt|比賽|pko|錦標", text):
        formats.add("mtt")
    if len(formats) > 1:
        return None
    tags = set(mentioned_tags(text))
    tags.update(tag for tag, pattern in _TERMS.items() if re.search(pattern, text))
    tags.update(re.findall(r"\b(?:co|btn|sb|hj|lj|utg)\b", text))
    if tags & {"icm", "bubble", "final-table", "multiway"} and re.search(
        r"(?:全下|反推|jam|shove).*(?:棄牌率|fold equity)", text,
    ):
        # Payout call thresholds cannot price a shove or a multiway side pot.
        return None
    if re.search(r"賞金池|獎金池|獎金結構|冠軍賞金|payout|入帳|頭頂|賞金拆分|現金比例", text):
        return None
    if re.search(r"勝率調整|調整線|亮牌勝率|all.?in adj|歷史手牌|信賴區間|標準差|回撤|檔案格式|匯出|損失最多|損失最大|錯最多", text):
        return None
    if re.search(r"同步發牌|手對手發牌|hand.for.hand|攤牌.*(?:怎麼排|比大小|平分|誰贏)|團體錦標賽|團隊積分|隊伍積分|對照組|成效研究|按籌碼比例分|談.{0,6}(?:deal|分獎)|chip chop|(?:有機會|有加注機會).{0,16}(?:加|手|次).*?(?:分母|幾[%成趴])", text):
        return None
    if "trainer" in tags and re.search(r"犯錯|打錯|算錯|評分|怎麼判分", text):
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
    if "pko" in tags and "bounty-power" not in tags and re.search(
        r"(?:推|全下|all.in).*(?:平跟|只跟|跟住|flat)|(?:平跟|只跟).*(?:再推|全下|推回)", text
    ):
        tags.add("isolation")
    if re.search("錦標賽獎金|獎金期望值|獎金 ev|期望獎金", text) and "chip-ev" not in tags:
        tags.add("icm")
    if "chip-ev" in tags and re.search(r"算獎金|計入獎金|考慮獎金|(?:ft|決賽桌|icm).{0,12}(?:跟|對照|和|比).{0,5}純籌碼", text):
        # Comparing two valuation models does not request chip EV exclusively.
        tags.discard("chip-ev")
        tags.add("icm")
    if ("q95" in text or re.search(r"固定翻前範圍.*(?:大注|小注|下注|尺寸)", text)) and "mtt" in formats and "chip-ev" not in tags:
        tags.update(("flop", "icm"))
    if "river" in tags and re.search(r"(?:詐唬|bluff).*適合抓|只贏(?:詐唬|bluff).*哪手", text):
        tags.add("bluff-catching")
    if "river" in tags and "bluff-catching" in tags:
        tags.discard("probe-bet")
        if re.search(r"扣掉|擋掉|哪手.*抓|哪一手.*抓", text):
            tags.add("blockers")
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
    if "turn" in tags and re.search(r"面對.{0,4}(?:全下|all.?in|shove|jam)", text):
        return None
    if "turn" in tags and "probe-bet" not in tags and re.search(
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
    ) and not re.search(r"沒成花|花色.*(?:擋|阻)|missed flush", text):
        return None
    if "river" in tags and re.search(r"三槍|triple.?barrel", text):
        return None
    if "preflop" in tags or "blind-defense" in tags:
        if re.search(r"(?:我|大盲|bb).{0,3}(?:再加注|3.?bet).{0,12}(?:推回|反推|4.?bet|他推|他全下)", text):
            return None
    if "probe-bet" not in tags and "turn" in tags and re.search(
        r"(?:翻牌|過牌).*(?:打|下注|下了).{0,12}(?:我跟|跟注|我付|call).*轉牌.*(?:領打|先打|主動下)", text
    ):
        return None
    if "monotone" in tags and tags & {"3bet", "3bet-pot", "4bet-pot"}:
        # The report's worked example is the opener's decision after BB checks in a SRP.
        return None
    if re.search(r"我(?:是|坐|在|站)?(?:小盲| *sb\b)", text) and tags & {"co", "hj", "btn", "blind-defense"}:
        return None
    return StudyQuery(text, next(iter(formats), ""), tags, _required(tags), _focus(tags, text))


def _required(tags):
    street = next((s for s in ("river", "turn", "flop", "preflop") if s in tags), None)
    required = tags & (STRONG | {"4bet-pot", "3bet-pot", "srp", "isolation", "satellite", "chip-ev", "limped-pot"})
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
