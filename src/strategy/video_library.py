"""Search reviewed chapters locally. Only candidates for this question leave the index."""
import json
import math
import re
from collections import defaultdict
from functools import cache
from pathlib import Path

from src.strategy.video_index import make_clip
from src.strategy.video_intent import REQUIRED_TOPICS
from src.strategy.video_query import StudyQuery, blind_position, compatible_game

# Capture mechanisms as well as streets. Streets, positions and everyday verbs
# are useful disambiguators but do not constitute a learning goal by themselves.
_CUES = {
    "open-shove": r"開推|推或棄|推棄|直接推|開池全下|open.?(?:shove|jam)|push.?fold",
    "reshove": r"反推|推回去|再推|回推|re.?(?:shove|jam|steal)",
    "cold-call": r"平跟|冷跟|只跟|cold.?call|flat.?call",
    "suited-connectors": r"同花連[張牌]|小連張|suited connectors?",
    "blockers": r"擋掉|blockers?",
    "ace-high": r"\ba (?:高|high)|翻牌.{0,4}有 a\b|ace.high (?:flop|board)",
    "check-back": r"過回|過到我|雙方過牌|都過牌|check.?back|checked through",
    "solver": r"兩[棵份個套].{0,5}(?:樹|解)|不同.{0,5}(?:樹|解)|求解誤差|收斂|solver (?:settings|accuracy)",
    "ev-loss": r"ev 損失|損失.{0,4}ev|期望值?差|ev (?:loss|difference|gap)",
    "overcards": r"兩[張個]?.{0,3}高[張牌]|overcards?",
    "paired-board": r"桌上就有一對|成對面|公對|有對子|成對翻牌|翻牌成對|轉牌(?:配對|成對)|paired (?:board|flop|turn|river)",
    "equity-distribution": r"勝率(?:圖|曲線|分[布佈])|權益分[布佈]|百分位|equity (?:graph|distribution|bucket)",
    "range-advantage": r"範圍優勢|整體優勢|範圍.{0,5}領先",
    "nut-advantage": r"堅果優勢|頂端優勢|最強牌.{0,6}優勢",
    "capped-range": r"封頂|上限受限|範圍有上限|capped",
    "bet-sizing": r"尺寸|下注大小|注碼|大注|小注|sizing",
    "c-bet": r"持續下注|續打|持續打|連續下注",
    "overbet": r"超池|超額下注|超過底池",
    "donk-bet": r"驢[打注]|反主動|領先下注|donk",
    "mixed-strategy": r"混[合頻]|隨機化|亂數|mixing",
    "thin-value": r"薄價值|get (?:called|paid)|薄取[值價]|薄打|thin value",
    "bluff": r"詐唬|偷雞|bluff(?:s|ing)?\b",
    "polarization": r"兩極|極化|polariz",
    "semi-bluff": r"半詐唬|semi.?bluff",
    "showdown-value": r"攤牌價值|showdown value|\bsdv\b",
    "protection": r"保護下注|保護牌|拒絕勝率|剝奪權益|equity denial|protection",
    "flush-draw": r"抽花|等花|聽花|同花聽牌|聽同花|花聽|flush draw",
    "backdoor": r"後門|連兩張|連中兩|backdoor|runner.?runner",
    "set-mining": r"買暗三|買三條|買\s*set|set min",
    "fold-equity": r"棄牌權益|棄牌勝率|fold equity",
    "implied-odds": r"隱含賠率|隱含勝率|後面.{0,12}(?:多贏|多收|拿.*補)",
    "risk-premium": r"風險貼水|風險溢價",
    "big-stack": r"大碼|籌碼領先|大籌碼|碼王|chip leader",
    "deep-stack": r"深碼|深籌碼|深[棧疊]",
    "heads-up": r"單挑|最後兩人|\bhu\b",
    "exploit": r"剝削|針對弱點|偏離均衡|exploit",
    "node-locking": r"鎖[住定]?節點|節點鎖|鎖牌|鎖頻率|lock(?:ing)? (?:a |the )?node",
    "study-methods": r"學習計畫|學習方法|複習|練習流程|研究流程|復盤流程|學習效率|study (?:plan|routine)",
    "psychology": r"心理|焦慮|專注|自信|怕輸|怕又|縮手|恐懼|專心|疲勞|fear|fatigue|mental game|focus|confidence",
    "variance": r"變異|方差|波動|下風期|運氣|標準差|variance|downswing|standard deviation",
    "risk-of-ruin": r"破產|risk of ruin",
    "bankroll-management": r"資金管理|bankroll",
    "rake": r"抽水|rake",
    "straddle": r"抓頭|強制盲注|straddle",
    "ante": r"前注|底注|\bante\b",
    "spr": r"底池籌碼比|碼池比|\bspr\b",
    "tracker": r"追蹤器|牌局追蹤|tracker",
    "downswing": r"下風|連輸|連敗|downswing",
    "overpair": r"超對|比牌面大|比公牌大|最大的一對|over.?pair",
    "top-pair": r"頂對|最大那對|top pair|\btp\b",
    "gutshot": r"卡順|洞順|gut.?shot|inside straight draw",
    "pocket-pairs": r"口袋對|小口袋|手對|pocket pair",
    "missed-draw": r"落空|沒中花|花沒到|沒聽中|missed .{0,10}draw",
    "indifference": r"無差異|無差別|indifferen",
    "simplification": r"簡化|合併尺寸|simplif",
    "range-bet": r"全範圍(?:打|小注|下)|range.?bet",
    "mdf": r"最低防守|最小防守|最低防禦|\bmdf\b|minimum defen",
    "hand-reading": r"讀牌|讀出|(?:認為|代表|推論|排除|說明|能說).{0,8}(?:強|弱)|hand reading|read .{0,10}range",
}
_CUES = {name: re.compile(pattern) for name, pattern in _CUES.items()}
_STREETS = {"preflop", "flop", "turn", "river"}
_POTS = {"srp", "3bet-pot", "4bet-pot", "limped-pot"}
_STRUCTURE = _STREETS | _POTS | {
    "co", "lj", "hj", "btn", "utg", "bb", "sb", "ip", "oop", "mtt", "cash", "poker",
    "short-stack", "deep-stack", "big-stack", "blind-defense", "blind-vs-blind", "heads-up",
    "bet-sizing", "bluff", "multiway", "chip-ev", "overcard", "blank", "ante", "satellite", "study-methods", "board-texture", "hand-analysis",
}
_SPECIAL = {"pko", "satellite", "mystery-bounty", "straddle"}
_EXPLICIT = {
    "bubble", "final-table", "squeeze", "monotone", "multiway", "rake", "isolation",
    "probe-bet", "blind-vs-blind", "check-raise", "bluff-catching", "triple-barrel",
    "satellite", "pot-odds", "late-registration", "risk-of-ruin",
    "bankroll-management", "heads-up",
} | _SPECIAL
# A worked board can illuminate the same principle across runouts. A question
# naming a single board and a specific line needs stronger evidence.
_BOARD = re.compile(r"(?<![a-z0-9])[2-9tjqka]{3,5}r?(?![a-z0-9])")
_BB_SHOVE = re.compile(r"(?:大盲|bb)\s*(?:全下|反推|推入|jam|shove)", re.I)
_TRANSFER = re.compile(r"原理|通用|舉例|對照|這種牌面|分開看|不同.{0,4}牌面|練習|教學|theory|principle")
_STOP = set("""
怎麼 如何 為何 為什 什麼 哪些 哪個 哪種 想學 學習 知道 研究 訓練 可以 如果 判斷 什時 時候 差別 差不 不多 開池
比較 分開 影響 原理 需要 怎樣 為主 分析 這個 看出 先看 這手 我的 應該 牌局 可能 比較 為例 哪裡 翻牌 轉牌 河牌 過牌 下注 加注 跟注 大盲 小盲 不能 能不 能否 同一 一張 不同 分開 有沒 沒有 牌面 組合 籌碼 牌後
what the how why when in my a you is it poker hold em does and from to of with do we if as for should
would could your after before them instead while this that they more than about sometimes
want need much know make have has had into like are can did our their there where which
到底 這樣 這種 才能 實戰 會不 不會 情況 下的 就要 會有 有時 想問 自己
""".split())

# Different ways a speaker can describe the same action. Use these both
# when compiling learner phrases and when reading the learner's question.
_ACTIONS = {
    "crossstakes": r"不同級別|跨級別|(?:across|different|multiple).{0,12}stakes?\b",
    "reraise": r"3.?bet|再加注|re.?raise",
    "alternate-size": r"(?:新增|兩個|兩種|不同|相鄰|多個|候選).{0,5}(?:選項|尺寸|分支)|alternative .{0,5}siz",
    "rangecheck": r"(?:全|整段|整個)範圍都?過牌|全部過牌|所有牌過牌|range.?check|check (?:my |the )?(?:whole )?range",
    "rangebet": r"(?:全|整段|整個)範圍都?(?:下|打)|range.?bet|bet (?:my |the )?(?:whole )?range",
    "reshove": _CUES["reshove"],
    "suitedace": r"同花小?\s*a\b|\ba\s*小?同花|suited ace",
    "twochecks": r"連過兩次|第二次過|又(?:敲|過牌)|checks? again|second check",
    "shot": r"試打|試升|shot.taking|tak(?:e|ing) a shot",
}


def _lesson(point):
    date, start = point["date"], point["at_sec"]
    key = f"{date}@{start}"
    clip = make_clip(date, key, start, point["end_sec"], point["game_format"],
                     " ".join(point["tags"]), point["context"])
    return {**clip, **point, "id": key, "kind": "method", "reference_url": clip["url"]}


def _records(source):
    with source.open(encoding="utf-8") as stream:
        yield from map(json.loads, stream)


def lessons(source=Path(__file__).with_name("video_lessons.jsonl")):
    """One bounded source interval per idea. Never load captions or user histories."""
    return map(_lesson, _records(source))


def _tokens(text):
    # Match English singulars and plurals in both the postings and the query.
    text = re.sub(r"\b([a-z]{4,})(?<!s)s\b", r"\1", text.lower())
    terms = set(re.findall(r"(?=([一-鿿]{2}|(?<![a-z0-9])[a-z0-9]{2,}))", text)) - _STOP
    terms.update(name for name, pattern in _ACTIONS.items() if re.search(pattern, text))
    return terms


def _positions(text):
    return ({"bb"} if blind_position(text) else set()) | {seat for seat, pattern in (
        ("btn", r"\bbtn\b|按鈕|button"),
        ("sb", r"\bsb\b|小盲|small blind"),
        ("co", r"\bco\b|關煞|cutoff"), ("hj", r"\bhj\b|hijack"), ("utg", r"\butg\b|槍口"),
    ) if re.search(pattern, text, re.I)}


def _index_tags(point):
    tags = set(point["tags"])
    if "blind-vs-blind" in tags:
        tags.update({"sb", "bb"})
    if "blind-defense" in tags and re.search(r"開池位置|各位置", point["concept"] + point["context"]):
        tags.add("opener-position")
    if "bet-sizing" in tags and re.search(
        _ACTIONS["alternate-size"], point["concept"] + point["context"] + point.get("application", ""),
    ):
        tags.add("size-comparison")
    if tags & {"limp", "limp-trap", "limp-reraise"}:
        tags.add("limped-pot")
    if "facing-3bet" in tags and "suited-connectors" in tags:
        tags.add("3bet")
    if "backdoor-draws" in tags:
        tags.add("backdoor")
    if "fgs" in tags:
        tags.add("future-game-simulation")
    if tags & {"flat-call", "flat"}:
        tags.add("cold-call")
    if "equity-denial" in tags:
        tags.add("protection")
    if tags & {"rejam", "re-shove"}:
        tags.add("reshove")
    return tags


def _topics(study: StudyQuery):
    """Distinguish the action to explain from the setup leading to it."""
    text = study.text
    topics = study.tags | {key for key, pattern in _CUES.items() if pattern.search(text)}
    if re.search("跟.{0,6}再加注|再加注.{0,5}我跟", text) and topics & {"turn", "flop", "river"}:
        topics.add("3bet-pot")
    if "draw-choice" in topics:
        if re.search(r"踢腳|有 a\b|a 高|kicker|ace.high", text):
            topics.update({"kicker", "ace-high"})
    if "missed-flush" in topics:
        topics.update({"blockers", "flush-draw"})
    if "backdoor" in topics and re.search(r"跟一槍|跟一注|跟注|defend|call", text):
        topics.add("backdoor-call")
    if "off-tree" in topics and re.search(_ACTIONS["alternate-size"], text):
        topics.add("size-comparison")
    if "3bet" in topics and re.search(_ACTIONS["suitedace"], text):
        topics.add("suited-ace")
    if "3bet" in topics and "srp" in topics and "flop" in topics:
        topics.discard("srp")
        topics.update({"3bet-pot", "spr"})
    if "final-table" in topics and re.search("跳獎|加薪|獎金跳|怕誰|避開誰|施壓|pay ?jump", text):
        topics.update({"risk-premium", "icm"})
    if "multiway" in topics and "heads-up" in topics:
        topics.discard("heads-up")
    if "pko" in topics and "isolation" in topics:
        topics.discard("heads-up")
    if "multiway" in topics and re.search("偷一槍|偷池|偷一下|試著偷|沒中|steal|stab", text):
        topics.update({"bluff", "fold-equity"})
    if "future-game-simulation" in topics:
        # Blind rotation is a mechanism independent of the payout stage.
        topics.discard("bubble")
    if "rake" in topics and re.search(r"平跟|沒看翻牌|翻前|翻牌前|preflop|flat call|no flop", text):
        topics.discard("flop")
        topics.add("preflop")
    if "ante" in topics and "bb" in topics and re.search("便宜|價錢|價格|賠率|odds|price", text):
        topics.update({"blind-defense", "pot-odds"})
    if "river" in topics and "block-bet" in topics:
        topics.discard("probe-bet")
    if topics & {"review-bias", "showdown-sample"}:
        # The street is part of the sampling bias, not a requested betting line.
        topics.difference_update(_STREETS)
    if "dry-board" in topics:
        # Comparing the absence of ordinary draws on a rainbow board.
        topics.difference_update({"flush-draw", "blind-defense"})
    if "overpair" in topics and re.search("超對|口袋對", text) and "multiway" in topics:
        topics.add("protection")
    if "shared-defense" in topics:
        topics.add("mdf")
    if "reshove" in topics and re.search(r"小 a\b|\ba 小|suited ace|ace blocker", text):
        topics.add("blockers")
    if "suited-connectors" in topics and re.search("開(?!始|獎)|open", text):
        topics.update({"open-raise", "implied-odds"})
    if "overcards" in topics and re.search("趕|逼|打掉|保護|deny|fold out", text):
        topics.add("protection")
    if "check-raise" in topics and "resist-check-raise" not in topics and re.search(r"聽牌|抽牌|draw", text):
        topics.add("semi-bluff")
    return topics


# These topics describe the mechanism, even if the question also names a
# table size, stake, hand, or action. Do not replace them with a street match.
_FOCUS = REQUIRED_TOPICS | {"solver", "opener-position", "size-comparison", "backdoor-call"}


def _compatible(study, topics, positions, point, tags):
    game = point["game_format"]
    if not compatible_game(game, study.game_format):
        return False
    if game == "cash" and topics & {"icm", "bubble", "final-table", "risk-premium"}:
        return False
    if study.game_format and not game and topics & _STREETS and not _TRANSFER.search(study.text) and not topics & {"opening-position", "format-comparison", "connector-depth"}:
        return False
    if {"nut-advantage", "range-advantage"} <= topics and not {"nut-advantage", "range-advantage"} <= tags:
        return False
    if "triple-barrel" in topics and "bluff" in topics and "bluff-catching" not in topics and "blockers" not in tags:
        if re.search(r"組合|挑|阻擋|blocker|combo", study.text):
            return False
    if "missed-flush" in topics and "blockers" not in tags:
        return False
    if "missed-flush" in topics and not re.search(
        r"(?:落空|破滅|沒中|未中|錯過).{0,6}(?:花|聽牌)|(?:花|聽牌).{0,4}(?:落空|沒中|失敗)", point["concept"] + point["takeaway"],
    ):
        return False
    if not study.decisions <= tags or (topics & (_EXPLICIT | _FOCUS)) - tags:
        return False
    if "covered" in topics and {"chip-leader", "open-raise"} <= tags:
        return False
    if "heads-up-payout" in tags and "heads-up-payout" not in topics:
        return False
    if (tags & _SPECIAL) - topics and not topics & {"late-registration", "before-bounties"}:
        return False
    if re.search(r"\bitm\b(?!\s*很遠)|已進錢圈|進圈後", study.text) and "final-table" not in topics:
        if "icm" not in tags or tags & {"bubble", "final-table", "chip-ev"}:
            return False
    if "blind-vs-blind" in topics and not topics & {"flop", "turn", "river"}:
        if re.search("補齊|跛入|平跟|limp", study.text) and "preflop" not in tags:
            return False
        if re.search("補齊|跛入|limp", study.text) and "limped-pot" not in tags:
            return False
        if {"isolation", "bet-sizing"} <= topics and "bet-sizing" not in tags:
            return False
        if _BB_SHOVE.search(study.text) and not _BB_SHOVE.search(
            point["concept"] + point["context"] + point["takeaway"],
        ):
            return False
    # Choosing a 3-bet against an opener is not facing a 3-bet and
    # deciding whether to 4-bet, even with identical seats and cards.
    if {"preflop", "3bet"} <= topics and not topics & {"4bet", "facing-3bet"}:
        if "4bet" in tags and "3bet" not in tags and re.search(r"開池|open|3.?betting|再加注還是", study.text):
            return False
    if "suited-ace" in topics and "suited-ace" not in tags:
        return False
    if "overpair" in topics and "multiway" in topics and "overpair" not in tags:
        return False
    if {"multiway", "fold-equity"} <= topics and "fold-equity" not in tags:
        return False
    if "icm" in topics and not tags & {"icm", "bubble", "risk-premium", "final-table"}:
        return False
    if "chip-ev" in topics and ("chip-ev" not in tags or ("icm" in tags and "icm" not in topics)):
        return False
    if {"bb", "blind-defense"} <= topics and "blind-defense" not in tags:
        return False
    if "probe-bet" in topics and (topics & {"blank", "overcard"}) - tags:
        return False
    if "bluff" in topics and "bluff-catching" in tags and not topics & {"bluff-catching", "bluff-ratio", "triple-barrel"}:
        return False
    if {"bluff", "check-raise"} <= topics and not tags & {"bluff", "semi-bluff", "bluff-selection"}:
        if not re.search("詐唬|偷雞", point["concept"] + point["takeaway"]):
            return False
    if "blind-vs-blind" in tags and "limp-position" not in topics and topics & {"co", "hj", "btn", "utg"}:
        return False
    if "draw-choice" in topics and "kicker" in topics and "kicker" not in tags:
        return False
    if "backdoor" in topics and "backdoor" not in tags and "後門" not in point["concept"]:
        return False
    if "top-card-pairs" in tags and re.search(r"小對子|底張|低張|最低張|bottom card|low pair", study.text):
        return False
    if {"paired-board", "thin-value"} <= topics and "thin-value" not in tags:
        return False
    if "paired-board" in topics and re.search(r"踢腳|kicker", study.text):
        if not re.search("踢腳", point["concept"] + point["takeaway"]):
            return False
    if "stack-commitment" in topics and not topics & tags & {"top-pair", "overpair"}:
        return False
    if "underpair" in topics and "turn" in topics and "turn" not in tags:
        return False
    if "flush-draw" in topics and "flush-draw" not in tags:
        if not _CUES["flush-draw"].search(point["concept"] + point["takeaway"] + point["example"]):
            return False
    if "river-flush" not in topics and re.search(r"第三張同花|成花轉牌|轉牌.{0,4}成花", study.text):
        if "four-flush" in tags or not re.search("成花|第三張|完成同花|同花完成|同花轉牌", point["concept"] + point["context"]):
            return False
    if "check-raise" in topics and topics & _STREETS:
        # A turn check-raise followed by a river bet does not cover a river check-raise.
        street = next(s for s in ("river", "turn", "flop", "preflop") if s in topics)
        if street not in tags or ("geometric-sizing" not in topics and (tags & _STREETS) - topics):
            return False
    combos = re.findall(r"\b[2-9tjqka]{2}[so]\b", study.text)
    if len(combos) > 1 and "suited-ace-4bet" not in topics and not _TRANSFER.search(study.text):
        if any(combo not in point["example"].lower() for combo in combos):
            return False
    if "limped-pot" in topics and re.search("全下|反推|jam|shove", study.text):
        if not re.search("全下|反推|jam|shove", point["concept"] + point["takeaway"]):
            return False
    if (topics & _POTS) - tags:
        return False
    if topics & _STREETS and not topics & tags & _STREETS and not (
        (not tags & _STREETS and topics & tags & {"fold-equity", "solver", "sample-size", "shared-defense", "zero-reach", "range-weights", "geometric-sizing"})
        or topics & tags & {"rake", "ante", "ev-loss"}
    ):
        return False
    if "flop" in topics and "paired-board" in topics and not topics & {"turn", "river"}:
        if re.search("轉牌(?:配對|成對)|配對轉牌|河牌成對", point["concept"]):
            return False
    # A flop call can be the setup for a turn lead. The earlier street
    # alone is not evidence about the new decision.
    if "donk-bet" in topics and "turn" in topics and "river" not in topics and "turn" not in tags:
        return False
    if "river" in topics and "river" not in tags and tags & _STREETS:
        return False
    if "shared-defense" in tags and "shared-defense" not in topics:
        return False
    if "multiway" in tags and not topics & {"multiway", "squeeze", "redline", "isolation", "bet-opportunity", "cold-call-3bet"}:
        return False
    if game == "plo":
        specified = re.findall(r"\b([2-9tjqka])\1\b", study.text)
        if any(rank * 2 not in (point["example"] + point["concept"]).lower() for rank in specified):
            return False
    if positions and not topics & {"sample-size", "redline", "pair-height", "defend-sizing"} and not positions <= tags | _positions(point["context"] + " " + point["example"]):
        return False
    board = _BOARD.search(study.text)
    if board and len(_BOARD.findall(study.text)) == 1 and not _TRANSFER.search(study.text):
        if board[0][:3] not in (point["example"] + point["concept"]).lower():
            return False
    return True


# Encode the row and field in one integer to keep the Worker's inverted
# index compact. Each term occurs once per lesson, in its strongest field.
_WEIGHTS = (1, .5, .2)


def _postings(points):
    result = defaultdict(list)
    for i, point in enumerate(points):
        labels = _tokens(point["concept"] + " " + " ".join(point.pop("terms")))
        labels.update("#" + tag for tag in _index_tags(point))
        # Public English cues can distinguish two examples of the same idea.
        # They can support a match, but never establish its subject alone.
        context = _tokens(point["context"]) | set(point.pop("vocabulary", "").split())
        details = _tokens(point["takeaway"] + " " + point.get("application", ""))
        for word in labels | context | details:
            field = 0 if word in labels else 1 if word in context else 2
            result[word].append(i * len(_WEIGHTS) + field)
    return result


def build_snapshot(source: Path) -> bytes:
    """Ship rows and their postings atomically, without raw search phrases."""
    points = list(_records(source))
    postings = _postings(points)
    return json.dumps({"points": points, "postings": postings}, ensure_ascii=False,
                      sort_keys=True, separators=(",", ":")).encode()


class LessonIndex:
    """Sparse postings on topic, title and principle. Rank without loading other examples into a prompt."""

    def __init__(self, records, *, postings=None):
        self.points = [dict(p) for p in records]
        self.tags = [_index_tags(p) for p in self.points]
        self.postings = _postings(self.points) if postings is None else postings
        self.titles = {point["concept"]: point for point in self.points}
        self.urls = {point["reference_url"] for point in self.points}

    @classmethod
    def from_snapshot(cls, data: bytes):
        snapshot = json.loads(data)
        return cls(map(_lesson, snapshot["points"]), postings=snapshot["postings"])

    def find(self, study: StudyQuery, limit: int):
        topics = _topics(study)
        seats = _positions(study.text)
        # The small blind folding between the opener and BB ends its role.
        if "bb" in seats and re.search(r"小盲棄了|(?:small blind|\bsb\b) folded", study.text):
            seats.discard("sb")
        positions = seats if seats - {"bb"} and not _TRANSFER.search(study.text) else set()
        words = _tokens(study.text)
        scores = defaultdict(float)
        lexical = defaultdict(float)
        labels = defaultdict(int)
        overlap = defaultdict(int)
        for term in sorted(words | {"#" + tag for tag in topics}):
            postings = self.postings.get(term)
            if not postings:
                continue
            weight = math.log((len(self.points) + 1) / (len(postings) + 1)) + 1
            for encoded in postings:
                i, field = divmod(encoded, len(_WEIGHTS))
                strength = _WEIGHTS[field]
                if term.startswith("#"):
                    scores[i] += min(weight, 5) * (1.1 if term[1:] in _STRUCTURE else 2)
                else:
                    labels[i] += strength == 1
                    overlap[i] += 1
                    lexical[i] += weight * strength
                    scores[i] += weight * strength
        # Four complete English words give more context than four overlapping
        # CJK bigrams, especially when the question only specifies the setup.
        word_query = all(word.isascii() for word in words)
        result = []
        for i in sorted(scores, key=lambda n: (-scores[n], n)):
            point, tags = self.points[i], self.tags[i]
            if not _compatible(study, topics, positions, point, tags):
                continue
            distinctive = (topics & tags) - _STRUCTURE
            if not distinctive:
                if labels[i] < 4 or (not word_query and (labels[i] < 5 or overlap[i] < 6)):
                    continue
            elif (not distinctive & (_FOCUS | {"rake", "ace-high"}) and labels[i] < 4
                  and len(distinctive) < 2 and lexical[i] < 6 and len(topics & tags) < 3):
                continue
            result.append(point)
            if len(result) == limit:
                break
        return result


@cache
def library():
    snapshot = Path(__file__).with_name("video_search.json")
    if snapshot.is_file():
        return LessonIndex.from_snapshot(snapshot.read_bytes())
    return LessonIndex(lessons())
