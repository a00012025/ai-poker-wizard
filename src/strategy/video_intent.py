"""Recognize the decision or mechanism a learner wants to understand."""
import re

# Local learner terminology supplements the shared English article taxonomy.
# These explicitly requested mechanisms must survive the match. A table
# size, tournament stage or example hand on its own cannot replace them.
_MECHANISMS = {
    "redline": r"紅線|藍線|非攤牌|red ?line|non.?showdown",
    "future-game-simulation": r"\bfgs\b|future game|升盲|漲盲|(?:下一輪|下一手|接下來|馬上|即將|快要).{0,9}(?:盲注|[付交繳]大?盲|輪到大盲)",
    "multi-tabling": r"多桌(?!賽|錦標)|桌數|開.{0,4}桌(?!賽|錦標)|自動駕駛|multi.?tabl(?:e(?! tour)|ing)|autopilot|table count",
    "sample-size": r"樣本(?!權重|加權)|sample size|(?:萬|千|一樣多|同樣多|相同)手.{0,25}勝率",
    "milestone": r"達標賽|(?:達到|湊到|湊滿|集滿).{0,8}籌碼.{0,9}(?:門票|拿票|席位|離桌)|(?:landmark|milestone) satellite",
    "omaha-rules": r"(?=.*(?:奧馬哈|omaha|\bplo\b))(?:[一兩二四]張(?:底牌|[黑紅][桃心]|[梅方][花塊])|攤牌.*同花|hole cards?|four.flush)",
    "spaced-practice": r"(?:重練|[複復]習|錯題).{0,20}(?:間隔|隔[一週天]|又忘)|(?:一週|每週|平日).{0,25}(?:練題|安排練習|重練)|遺忘曲線|spaced (?:repetition|practice)|forgetting curve",
    "training-score": (r"練習|刷題|練題|訓練|trainer|drill", r"分數|成績|score"),
    "practice-mix": (r"混合頻率|混頻|%.*%|mixed strateg", r"記得住|好記|背|簡化|怎麼練|memorize|simplify"),
    "raise-fold": r"(?:小開|小加注|最小加注|小額開池).{0,8}(?:再棄|棄牌|棄掉)|(?:min.?raise|open).?fold\b",
    "rule-of-four": r"(?:補牌|聽牌|聽花|兩頭順|同花).{0,18}乘[四4]|rule of (?:two and )?four|outs? times (?:4|four)",
    "draw-suits": (r"兩頭順|順子聽牌|聽順|open.ender", r"(?<!三個)花色|後續機會|suits?"),
    "passive-bb": (r"跛入|補齊|limp", r"大盲|\bbb\b|big blind", r"很少加|少隔離|都過牌|不加注|passive|rarely raise"),
    "suit-frequency": r"換(?:了|個)?花色(?=.*(?:答案|推薦|重要|選|練))|(?=.*(?:花色|同花))(?=.*(?:那格|格子|整格|牌格|點開))|(?:combo|suit).specific frequenc",
    "steal-frequency": r"偷盲(?:成功)?率|偷盲.*(?:各家|連乘|相乘)|steal (?:success |frequency|rate)|steal.*overfold",
    "ante-credit": (r"前注|\bante\b", r"抵|補多少|還要補|credit|count toward"),
    "steal-threshold": (r"偷盲|steal", r"打平|保本|回本|前注|ante|break.?even"),
    "chasing-losses": r"追[損輸]|chasing losses",
    "multiway-protection": (r"保護|protect", r"小對(子)?|小口袋|small (?:pocket )?pairs?", r"三[人家]|三個人|多人|multiway|three.?way"),
    "flat-cost": (r"平跟|冷跟|flat call|cold call", r"小口袋|小對|small pairs?", r"位置|中位|後家|按鈕|position|behind"),
    "flat-traps": (r"擠壓|squeeze", r"埋伏|陷阱|藏.{0,4}強牌|trap"),
    "tight-open": (r"開(?:得|池|局).{0,4}緊|緊.{0,3}開池|tight open", r"3.?bet|反打|再加注"),
    "equal-stacks": (r"決賽桌|final table|\bft\b", r"全桌|每[人位家]|大家|所有人|全員|all", r"等碼|一樣多|相同|equal stacks"),
    "bounty-split": (r"賞金|pko|bounty", r"掛|加到|一半|half", r"我頭上|自己頭|自己的頭|my head|own bounty"),
    "bounty-eligibility": (r"賞金|人頭|pko|bounty", r"比我多|多我|多半|蓋過|蓋住|覆蓋|covers? me", r"領|跟贏|能拿|能算|算進|collect"),
    "payout-structure": (r"獎金|payout", r"亞軍|(?<!籌碼)第二(?:名|的|[?，。]|$)|second place", r"冠軍|第三名|季軍|first|third"),
    "bare-ace": r"裸\s*a\b|bare ace|naked ace|一張(?:黑桃|紅[心桃]|梅花|方[塊片]|同花色)\s*a\b",
    "free-card": (r"聽牌|聽花|聽順|draw", r"免費看河|河牌.{0,3}免費|free river|free card on the turn"),
    "lock-composition": (r"鎖|node.?lock", r"棄牌率|總頻率|總量|fold (?:frequency|%)|total fold", r"哪些牌|哪幾手|組合|組成|combos?|composition|which hands"),
    "size-mapping": r"(?:最近|接近)的?(?:那一?個|下注|尺寸)|(?:solver|wizard|解樹|解裡).{0,25}最(?:近|接近)|(?:nearest|closer|closest) (?:bet|size)",
    "hindsight-bias": r"後見之明|事後諸葛|(?:亮什麼牌|攤牌後|知道結果).{0,32}(?:結局|偏誤|影響|偏差)|hindsight bias",
    "ev-convergence": r"(?=.*(?:尺寸|選項|動作|解算|求解|solver))(?=.*(?:頻率|使用率))(?=.*ev.{0,6}(?:差|接近|幾乎一樣))",
    # A comparison needs both alternatives. A shove, a limp, or a seat in
    # isolation would also match hands where somebody else made the decision.
    "payout-pressure": (
        r"決賽桌|final table|\bft\b", r"跳獎|加薪|獎金跳|pay ?jump",
        r"誰|對手|換.{0,3}條件|施壓|who|which (?:seat|opponent|player)",
    ),
    "shove-incentive": (
        r"泡沫|錢圈|進圈|bubble", r"(?:主動|自己)(?:全下|推)|推得?出去|開推|shoving|open.?jam",
        r"(?:接|跟).{0,4}(?:推|全下)|接得?回|不能接|calling|call off",
    ),
    "check-protection": (
        r"頂對|兩對|強牌|top pair|two pair", r"過牌範圍|過回|checking range|check back",
        r"免費看|送牌|白看|免費牌|free cards?",
    ),
    "icm-exposure": (
        r"錢圈|泡沫|決賽桌|獎金|跳獎|icm|bubble|final table|payout",
        r"非全下|沒打光|跟輸.{0,6}剩.{0,10}(?:後手|籌碼|盲|bb)|(?:not|non).?all.?in|stack at risk",
    ),
    "limp-position": (r"按鈕|\bbtn\b|button", r"小盲|\bsb\b|small blind", r"跛入|補半|補那半|limp|complete"),
    "jam-vs-open": (
        r"直接推|開推|推棄|推或棄|全下|jam|shove|push.fold",
        r"小開|小加注|開小|開兩倍|(?:open|raise) small|small (?:open|raise)|min.?raise",
    ),
    "open-size": (r"小盲|\bsb\b|small blind", r"開池|開到|開幾|open", r"幾倍|尺寸|大小|金額|siz(?:e|ing)"),
    "high-card-cbet": (
        r"拿.{0,4}[ak]\s*高(?![牌乾濕]?面)|哪[些種].{0,4}高牌|(?:ace|king)[ -]highs\b",
        r"持續下注|翻牌.{0,6}過回|c.?bet|check back",
    ),
    "connector-depth": (
        r"同花連[張牌]|suited connectors?",
        r"(?:深|淺)(?:碼|籌碼)?.{0,12}(?:淺|深|短)|(?:\d|十|百).{0,5}\bbb\b.*(?:\d|十|百).{0,5}\bbb\b|stack depths?",
    ),
    "ace-kicker": (
        r"同花小?\s*a\b|小\s*a\s*同花|suited aces?",
        r"反加|再加注|3.?bet|three.?bet|re.?raise", r"小|大|踢腳|low|kicker|wheel",
    ),
    "top-set": r"頂暗三條|最大暗三條|\btop set\b",
    "cold-call-3bet": r"(?:冷跟|冷平跟|cold.?call(?:ing)?)\s*(?:一個|a )?(?:3.?bet|three.?bet|三注|再加注)",
    "open-vs-resteal": (
        r"開池|開哪些|open(?:ing)?|\bsteal", r"反打|常.{0,4}再加注|反偷|resteal|aggressive blinds",
    ),
    "bet-breakeven": (
        r"空氣|詐唬|偷雞|純偷(?!盲)|pure bluff", r"棄|蓋|fold", r"回本|打平|兩平|break.?even",
    ),
    "precommit-review": (
        r"答案|解答|解法|求解器|solver", r"偷看|先問|先想|看.{0,5}前|before (?:i )?(?:check|look)",
    ),
    "active-recall": (
        r"看懂|講不出|說不出|跟得上|看教學|看影片|看視頻|watch", r"複習|復習|筆記|記下|記不住|recall|notes",
    ),
    "reshove-choice": (
        r"小\s*(?:3.?bet|三注|再加注)|非全下再加|non.?all.?in 3.?bet|small (?:three|3).?bet",
        r"直接推|推滿|反推|全下|shove|jam",
    ),
    "facing-big-stack": (
        r"被.{0,6}(?:大碼|大籌碼|大[棧疊])|covered by", r"3.?bet|反加|再加注|three.bet",
    ),
    "short-opening": (r"短[籌碼]|short stack", r"小開|小加注|最小加注|min.?raise", r"練|學|study|practice"),
    "shove-price": (r"河牌|river", r"被推|面對全下|facing a shove", r"便宜|已經投|丟了|sunk|committed"),
    "board-grouping": (
        r"翻牌(?!前)|flops?", r"分[組類]|歸類|幾類|整理成|group|categor|bucket", r"持續下注|過牌率|c.?bet",
    ),
    "no-backdoor": (
        r"(?:連|沒).{0,4}後門|後門.{0,5}沒有|(?:without|no) backdoor",
        r"高牌|高張|overcards?", r"跟[注一]|跟住|call|float",
    ),
    "ip-raise": (
        r"有位置|in position|\bip\b", r"3.?bet (?:pot|池)|三注(?:底)?池", r"翻牌|flop",
        r"加注範圍|要不要加注|raising range|raise the flop",
    ),
    "barrel-draw": (r"轉牌|turn", r"多了聽牌|補出聽牌|picked up a draw", r"開槍|第二槍|續打|barrel"),
    "suited-ace-4bet": (r"\ba[2-9]s\b.*\ba[2-9]s\b", r"4.?bet|四注"),
    "defend-sizing": (
        r"大盲|\bbb\b|big blind", r"防守|defen[dc]", r"\d(?:\.\d+)?\s?bb.{0,10}\d(?:\.\d+)?\s?bb",
    ),
    "turn-ace": (r"轉牌.{0,6}\ba\b|ace (?:on the )?turn", r"再打|第二槍|續打|barrel"),
    "remaining-bounty": (r"神[秘祕]賞金|mystery", r"被抽|抽走|大包|頭獎|already drawn|biggest .*gone"),
    "squeeze-review": (r"擠壓|擠牌|要不要擠|squeeze", r"挑幾手|[紀記]錄|篩選|篩查|牌譜|filter|database"),
    "delayed-texture": (
        r"延遲|過回|check.?back|delayed", r"哪[一種些張](?:種|張|類|些|一)?(?:轉牌|牌面|高張|牌比較)|牌面|成花|which turns?|what (?:turn|card|runout)",
    ),
    "resist-check-raise": (
        r"過牌加注|反加|過加|check.?raise|\bx/?r\b",
        r"頂對|top pair|\btp\b", r"遇|碰|被|遭|面對|扛|facing|against|got raised",
    ),
    "three-bet-sizing": (
        r"3.?bet|三注池|再加注池", r"沒位置|位置外|不利位置|out of position|\boop\b",
        r"翻牌(?!前)|flop", r"大小|尺寸|怎麼下|注碼|siz(?:e|ing)",
    ),
    "induce-bluff": (
        r"河牌|河底|river",
        r"(?:等|誘|讓).{0,8}(?:詐唬|唬爛|偷雞|開槍|偷)|induce (?:a )?bluff|let .{0,12}bluff",
    ),
    "missed-flush-bluff": (
        r"河牌|河底|river", r"沒中花|沒聽到花|聽花.{0,6}沒|花.{0,4}落空|落空.{0,4}花|missed flush",
        r"來偷|要偷|拿.{0,8}(?:唬|偷)|當.{0,5}詐唬|turn .*into (?:a )?bluff",
    ),
    "straight-value": (
        r"(?<!聽)順子(?!聽)|成順|flopped straight|made straight|with a straight",
        r"同花|成花|單色|monotone|three.flush", r"幾街|街|取值|價值|收|領打|value|lead|slow.?play",
    ),
    "limp-texture": (
        r"小盲|\bsb\b|small blind", r"大盲|\bbb\b|big blind",
        r"補齊|平跟|補半|跛入|limp", r"轉牌|turn", r"高[張牌]|大牌|高點|overcard|high card",
    ),
    "sunk-cost": (r"棄牌|蓋牌|\bfold(?:ing)?\b", r"零|為\s*0|已經投|沉沒|sunk cost|zero|ev (?:is )?0"),
    "range-weights": (
        r"整格|每格|那格|牌格|整塊|full (?:cell|square)",
        r"剩多少|前面|前幾街|走到|一路|多少組合|到達|權重|reach|weight",
    ),
    "replay": (r"看.{0,6}講牌|重播|回放|replay|rewatch", r"預測|先想|停下|暫停|猜|pause|predict"),
    "result-bias": (
        r"倒楣|運氣|手氣|輸牌|沒跑深|逆轉|被結果|unlucky|bad luck|variance|bust(?:ing|ed)? in flips",
        r"打壞|打差|打錯|決策失誤|打太鬆|技術|實力|自責|bad play|mistake|skill|judg(?:e)?ment",
    ),
    "review-bias": (r"秒按|沒標|只標|只存|只記(?!得)|only (?:save|tag)", r"牌|決策|手|抽查|hands"),
    "opportunity-count": (
        r"打回來|反偷|3.?bet|再加注|three.bet", r"樣本|資料|數據|百手|千手|\d+\s*手|hands|sample",
        r"百分|%|次|機會|分母|棄牌率|公平|opportunit|denominator",
    ),
    "leak-cost": (
        r"差一點|差零|差.{0,5}個盲|小錯|大錯|常犯|每次.{0,5}(?:輸|少|差)|small mistakes|costly mistakes",
        r"值得|花時間|先練|先後|天天|優先|prioriti[sz]|worth",
    ),
    "depth-mapping": (
        r"深度|碼量|籌碼|stack", r"中間|卡在|介於|近似|對不上|不一樣|in between|approximate|closest",
        r"表|預解|選項|查|復盤|複盤|solver|lookup|solution|chart",
    ),
    "effective-depth": (
        r"籌碼|碼量|深度|stack", r"身後|後面|兩盲|兩個盲|兩位|三個?人|多人池|behind|both blinds|multi.?way|three.?way",
        r"看誰|誰的|哪個|看我|按誰|查表|effective|whose",
    ),
    "opening-position": (
        r"[四五六七八九4-9]\s*人|幾人桌|人數|短桌|shorthanded|[4-9].?handed",
        r"第一[家個]|第一位|率先|開池|首位|槍口|rfi|first to act|utg", r"對照|位置|按鈕|算哪|position|equivalent",
    ),
    "weak-kicker": (
        r"頂對|最大那對|top pair", r"弱踢腳|小踢腳|踢腳.{0,5}[小弱差]|另一張.{0,5}小|weak kicker",
        r"免費|怕|追|保護|過回|偶爾.{0,4}過|free card|protect|check back",
    ),
    "overpair-depth": (r"深籌碼|深碼|兩百|200|deep", r"超對|最大的一對|overpair", r"打光|全下|commit|stack off"),
    "steal-position": (
        r"莊家|按鈕|btn|button", r"偷|steal", r"後面|身後|兩盲|兩個盲|抵抗|both blinds|behind",
    ),
    "reshove-selection": (
        r"反推|開了.{0,8}推回|反打全下|re.?shove|(?:want to|if i) jam",
        r"先開|率先|先加|opens? first|vs open|open range",
    ),
    "bubble-opener": (
        r"泡沫|錢圈|離領錢|bubble", r"他們出局|等.{0,4}出局|有人很短|比我短|短碼.{0,8}出局|shorter stacks",
        r"開池|每手|都蓋|都棄|偷盲|open|fold everything",
    ),
    "turn-overbet": (
        r"小注|一點點|小小|打很小|打小|small", r"轉牌|turn",
        r"超池|比.{0,4}(?:底池|整池).{0,4}(?:多|大)|超過.{0,3}底池|overbet",
    ),
    "vs-check-raise": (
        r"翻牌|flop", r"打|下注|續押|續注|c.?bet", r"加回來|被反加|被過牌加注|facing a check.raise",
    ),
    "facing-3bet": (
        r"(?:遇|碰|面對|對上|跟|接|被|facing|call|against).{0,10}(?:再加注|反加|3.?bet|three.bet)",
        r"同花連[張牌]|suited connector",
    ),
    "side-pot": (r"一起過|過到底|過到攤牌|check .*down|空邊池|dry side", r"淘汰|全下|短碼|跳獎|出局|做掉|knock out|all.in|bust"),
    "before-bounties": (r"神[秘祕]賞金|mystery", r"還沒|開抽前|早期|before|early"),
    "post-bubble": r"泡沫.{0,4}剛破|剛(?:進|過)錢圈|剛進圈|bubble (?:just )?(?:bursts?|pops?|broke)|after the bubble",
    "bb-benchmark": (r"大盲|big blind|\bbb\b", r"每百手|一百手|bb/100|per 100", r"及格|合理|參考|基準|benchmark|normal"),
}

# Compile once. Search each short expression independently rather than
# retrying a sequence of lookaheads at every character of a long question.
_MATCHERS = {
    topic: tuple(re.compile(s) for s in ((rules,) if isinstance(rules, str) else rules))
    for topic, rules in _MECHANISMS.items()
}


def mechanisms(text: str):
    return {tag for tag, rules in _MATCHERS.items() if all(rule.search(text) for rule in rules)}


# Many words name a setting rather than the decision. Qualify a mechanism
# only when the question includes both the actor and the relevant choice.
_DECISIONS = {
    "joint-folds", "barrel-composition", "format-comparison", "draw-choice", "facing-block-bet", "facing-raise", "outs", "call-off", "shared-defense", "stack-commitment", "medium-stack",
    "satellite-equity", "sb-completion", "bvb-flop-call", "heads-up-limp", "river-flush", "paired-turn-lead",
    "nut-draw", "underpair", "river-polarization", "bet-opportunity", "zero-reach", "pair-height",
}


def classify_decisions(tags: set[str], text: str) -> None:
    if re.search(r"(?<!不)同花|suited", text) and re.search(r"\ba[2-9][so]?\b", text) and re.search(
        r"再加回|反加|3.?bet|bluff", text,
    ) and re.search(r"不同花|阻擋|擋著|off.?suit|blocker", text):
        tags.add("ace-kicker")
    if "flop" in tags and "top-set" in tags and re.search("乾燥|乾面|dry", text):
        tags.add("dry-board")
    if "satellite" in tags and re.search("一路棄|翻倍|平均籌碼|fold into|double up", text):
        tags.add("satellite-equity")
    if "blind-vs-blind" in tags:
        if "flop" in tags and not tags & {"turn", "river"} and re.search("跟住|跟一槍|過牌跟|check.?call", text):
            tags.add("bvb-flop-call")
        if re.search("補齊|補半盲|complete", text) and re.search("主動加注|取值|很愛跟|喜歡跟|calls a lot", text):
            tags.add("sb-completion")
    if re.search(r"單挑|最後兩人|heads?.?up|\bhu\b", text) and re.search("推棄|推或棄|push.?fold", text):
        tags.add("heads-up-limp")
    if "turn" in tags and "probe-bet" in tags:
        tags.discard("turn-overbet")
    if "bb" in tags and re.search(r"[現常]金|cash", text) and re.search(r"比賽|錦標|mtt|tournament", text):
        if re.search(r"防守|跟|守|開|棄|defend|call|fold|open|minraise", text):
            tags.add("format-comparison")
    if re.search(r"(?:連打|打滿).{0,3}三[條路]?街|從?翻牌.{0,12}一路.{0,4}(?:到底|河牌)|all three streets", text):
        tags.update({"river", "triple-barrel"})
        if re.search("抓|跟|撐|接|call|catch", text):
            tags.add("bluff-catching")
    if re.search(r"過了?再加|過了?加注", text):
        tags.add("check-raise")
    if "check-raise" in tags and re.search(r"聽花|同花聽牌|flush draw", text):
        if re.search(r"聽花.{0,5}怎|過了跟|挑|踢腳|過了再|kicker", text):
            tags.add("draw-choice")
    if "triple-barrel" in tags and "bluff-catching" in tags and re.search(r"價值|取值|value", text):
        tags.add("barrel-composition")
    if ("multiway" in tags and re.search(r"單挑|兩人|heads.up|two players", text)
            and re.search(r"偷一槍|試著偷|沒中|詐唬|bluff|stab", text)):
        tags.add("joint-folds")
    if "facing-3bet" in tags:
        tags.update({"3bet", "implied-odds"})
        tags.discard("pot-odds")
    if "size-mapping" in tags:
        tags.discard("trainer")
        tags.add("off-tree")
    if "bubble-opener" in tags:
        tags.update({"bubble", "icm"})
    if "side-pot" in tags:
        tags.add("multiway")
    if re.search(r"聽花|等花|抽花|同花|補牌|flush draw|\bouts\b", text) and re.search(
        r"九張|9 張|乘[二四24]|(兩|一)張牌|張能中|\bouts\b|rule of", text,
    ):
        tags.add("outs")
    if "river" in tags and re.search(r"對手|對面|人家|他|面對|facing|villain|i (?:keep )?see", text):
        if re.search(r"只點|點一點|下很小|超小|小阻擋|block.?bet|tiny (?:river )?bet", text) and re.search(r"加|反打|raise", text):
            tags.add("facing-block-bet")
    if "river" in tags and re.search(
        r"被.{0,6}加注|遇到?加注|(?:被動|只會跟|先下|先打).{0,18}加|facing (?:a )?raise", text,
    ) and "facing-block-bet" not in tags:
        tags.add("facing-raise")
    if re.search(
        r"(?:中位|中間|middle position).{0,30}(?:跟|平跟|call)|(?:跟|平跟|call).{0,6}(?:前位|第一家|utg)", text,
    ) and re.search(r"不同花|踢腳|[akq][qjt]o|offsuit|dominat", text):
        tags.update({"domination", "preflop", "cold-call"})
    if "raise-fold" in tags:
        tags.discard("jam-vs-open")
    if "ace-kicker" in tags and not tags & {"flop", "turn", "river"}:
        tags.discard("check-raise")
        tags.add("preflop")
        if re.search(r"平跟|只跟|先跟|會跟|flat|call", text):
            tags.add("domination")
    if "river" in tags and "monotone" in tags and "flop" not in tags and re.search("詐唬|偷雞|bluff", text):
        tags.discard("monotone")
        tags.add("river-flush")
    if "open-size" in tags and (tags & {"flop", "turn", "river", "3bet", "4bet"} or re.search(
        r"面對|跟注|防守|facing|defend|call", text,
    )):
        tags.remove("open-size")
    if "limp-texture" in tags:
        tags.difference_update({"probe-bet", "delayed-texture"})
        tags.add("limped-pot")
    if ("straight-value" in tags and tags & {"river", "turn"}
            and not re.search(r"單色翻牌|翻牌.{0,4}三張同花|monotone flop", text)):
        tags.discard("monotone")
    if "turn" in tags and "flop" in tags and re.search(r"過回|check(?:s|ed)?.? back", text):
        tags.discard("double-barrel")
        if re.search(r"過回來|他過回|對手.{0,8}過回|(?:they|he|opponent|villain|button) check|我先打|stab", text):
            # If the opponent checked back, we act first on the turn.
            tags.discard("delayed-texture")
            tags.add("probe-bet")
        elif re.search(r"過回去|我.{0,10}過回|i check|checked back in position|check(?:s|ed)? again", text):
            tags.discard("probe-bet")
            tags.add("delayed-c-bet")
    if "delayed-texture" in tags:
        tags.add("delayed-c-bet")
    if "squeeze-review" in tags:
        tags.add("squeeze")
    if "check-raise" in tags and re.search(r"乾[面燥]|彩虹|三個花色|rainbow|dry (?:flop|board)", text):
        if re.search(r"哪|什麼|怎|如何|how|select|which", text) and re.search(r"詐唬|偷雞|bluff", text):
            tags.add("dry-board")
    if "river" in tags and re.search(r"前一?半.{0,6}跟|守一半|defend half", text):
        tags.add("mdf")
    if "payout-structure" in tags:
        tags.discard("multiway")
    if "steal-threshold" in tags:
        tags.difference_update({"bb", "blind-defense", "pot-odds", "steal-frequency"})
    if "squeeze" in tags and not tags & {"bubble", "icm", "final-table", "squeeze-review"} and re.search(
        r"平跟|跟注|flat|call", text,
    ) and re.search(r"(?:身後|後面|後家|被).{0,10}(?:擠壓|squeeze)|squeez(?:ed|e) behind", text):
        tags.add("flat-cost")
    if "flat-cost" in tags:
        # Comparing seats is distinct from facing a caller already on the button.
        tags.discard("multiway")
    if "multiway" in tags and re.search(r"mdf|最低防守|最小防守|各自.{0,6}守|both.{0,32}defend", text):
        tags.add("shared-defense")
    if re.search(r"接推|跟.{0,5}(?:全下|推牌)|call(?:ing)? (?:off |a |the )?(?:shove|jam|all.?in)", text):
        if re.search(r"推[牌棄]表|接推表|主動推|阻擋|blocker|push chart", text):
            if "shove-incentive" not in tags:
                tags.add("call-off")
    if re.search(r"(?:短|小)[籌碼]|short stack", text) and re.search(r"中碼|中籌|medium stack", text):
        if "risk-premium" in tags or re.search("大籌碼|大碼|chip leader", text):
            tags.add("medium-stack")
    if re.search(r"大口袋對|大對子|big pairs?", text) and re.search(r"\ba (?:高|壓)|ace.high", text):
        tags.add("underpair")
        if re.search(r"跨街|後續|multiple streets", text):
            tags.add("turn")
    if "free-card" in tags:
        tags.discard("river")
        tags.add("turn")
    if re.search(r"堅果同花聽牌|最大同花聽牌|nut flush draw", text) and "multiway" in tags:
        tags.add("nut-draw")
    if re.search(r"\bspr\b|籌碼.{0,8}底池.{0,5}比例|籌碼底池比", text) and re.search(
        r"頂對|超對|overpair|top pair", text,
    ):
        tags.add("stack-commitment")
    if "river" in tags and re.search(r"弱牌|很弱|weak hands?", text) and re.search(r"下注率|下注.{0,4}高|bet.{0,12}often", text):
        tags.update({"river-polarization", "polarization"})
    if re.search(r"(?:頻率|比例|分母|報表).{0,42}(?:有機會|下注機會)|持續下注機會|c.?bet opportunities", text):
        tags.add("bet-opportunity")
    if re.search(r"zero reach|line (?:that )?(?:nobody|no one) takes|unreachable (?:node|line)|走不到.{0,6}線", text):
        tags.add("zero-reach")
    if "flop" in tags and not tags & {"turn", "river"} and re.search(r"check(?:s|ed)?.?back", text):
        # The player checking back has position. A probe is the other player's later bet.
        tags.discard("probe-bet")
    if re.search(r"(?:小|大)對子面|成對翻牌|paired flop", text) and re.search(r"加注|raise", text):
        tags.update({"paired-board", "flop", "check-raise"})
        pairs = re.findall(r"\b([2-9tjqka])\1[2-9tjqka]\b", text)
        if len(set(pairs)) > 1:
            tags.add("pair-height")
    if "flop" in tags and "turn" not in tags and re.search(r"(?:大盲|bb).{0,6}(?:先打|領打)|(?:領打|donk).{0,6}翻牌|翻牌.{0,6}領打", text):
        tags.add("donk-bet")
    if "flop" in tags and "check-raise" in tags and re.search(r"對子.{0,10}(?:低張|高張|大小)|成對翻牌|paired flop", text):
        tags.add("paired-board")
        if re.search(r"對子.{0,10}(?:低張|高張|大小)|成對.{0,8}(?:高低|點數)", text):
            tags.add("pair-height")


REQUIRED_TOPICS = _DECISIONS | set(_MECHANISMS) | {"donk-bet", "paired-board", "dry-board", "domination"}
