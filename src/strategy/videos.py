"""Offline, bounded retrieval for post-session learning. No transcript or hand leaves the worker."""
import re
import unicodedata
from collections import Counter

from src.strategy.topics import mentioned_tags
from src.strategy.video_index import VIDEOS
from src.strategy.video_knowledge import KNOWLEDGE

# Local learner terminology supplements the shared English article taxonomy.
_TERMS = {
    "bb": r"大盲|big blind|\bbb\b",
    "blind-defense": r"防守|防禦|defen[cs]e",
    "blind-vs-blind": r"盲位互打|盲戰|大小盲|盲對盲|盲打盲|小盲.{0,4}大盲",
    "bubble": r"泡[沫泡]|(?:快進|接近|離)錢?圈|錢圈(?:邊緣|前|附近)|進圈前",
    "risk-premium": r"風險溢[價酬]|泡沫係數|bubble factor",
    "covered": r"被.{0,8}(?:蓋|cover)|covered|對手.*比我多|(?:大盲|bb|對手).{0,4}多我|(?:碼|籌碼)比我(?:深|多)",
    "covering": r"我(?:能|有)?(?:蓋住|cover)|covering",
    "short-stack": r"只剩.{0,4}(?:大盲|bb)|幾個大盲|短[碼籌]|小[碼籌]|短[棧疊]",
    "multiway": r"多人|多家|三人|multi.?way|(?:btn|按鈕) *(?:平|只|冷)?(?:跟(?! *(?:bb|大盲|我))|flat)",
    "final-table": r"決賽桌|最終桌|\bft\b",
    "pko": r"賞金|獵人賽|人頭錢|獵人頭|bount(?:y|ies)",
    "bounty-power": r"bounty power|(?:賞金|獎金|人頭|bounty|pko).*(?:換算|換成|折成|折算|值多少|底池|換.*籌碼|美元|折.*大盲)|美元賞金",
    "isolation": r"隔離|isolat|平跟.{0,12}(?:再加注|再推|全下)|(?:搶|爭|獨拿).{0,5}(?:頭|賞金)",
    "preflop": r"翻前|翻牌前|pre.?flop",
    "flop": r"(?<!看)翻牌(?!前|過過|雙方過牌)|翻後|post.?flop|\bflop\b",
    "turn": r"轉牌|\bturn\b",
    "river": r"河牌|\briver\b",
    "probe-bet": r"試探下注|兩邊過|都沒打|兩人過牌|換我先打|主動領打|兩家都過|轉牌領打|過過|過牌後領打|check.{0,10}check|翻牌沒人打|雙方過牌|都過|過回來|過了回來|對手過回|沒打.*轉牌|check.?through|check.?back|\bx.?x\b",
    "overcard": r"高張|高牌|超牌|over.?card|973[kt]|973.{0,25}轉牌.{0,5}[kt]",
    "blank": r"空白|白板|blank|磚頭|9732|973.{0,25}轉牌.{0,5}2",
    "double-barrel": r"第二[槍發砲炮]|兩槍|二槍|轉牌.*(?:又打|再打|繼續下注|再開)|double.?barrel|turn c.?bet",
    "check-raise": r"過牌.{0,18}加注|過加|\bx/?r\b|check.?raise",
    "bluff-catching": r"抓[詐雞]|抓唬|抓.*詐唬|接詐|接.*bluff|跟.*抓|抓.*bluff",
    "blockers": r"阻[擋隔]|擋牌|擋到|擋住",
    "off-tree": r"非標|沒對上.*siz|(?:軟體|solver).{0,8}只(?:給|提供)|解樹.*沒|樹[上裡中].*沒|樹[上裡中].*找不到|solver.*沒.*尺|不常見.*尺|怪尺寸|錯誤尺寸|奇怪.*尺寸|不在樹|樹外|沒[有這].*尺寸|off.?tree|wrong bet",
    "monotone": r"單色|(?:三張|全是|全都|全|3張)(?:黑桃|紅[心桃]|梅花|方[塊片]|同一.*花色)|同花面|三張同花|三同花|全同花|monotone",
    "tilt": r"tilt|上頭|暴怒|心態崩|衝動|冷靜|打回來|追回來|追輸|失去理智|情緒|心態|失控|暴躁",
    "trainer": r"trainer|刷題|出題|訓練器|練習器|設[定置]?.{0,6}(?:練習|訓練)|練習.{0,6}(?:設定|篩選|條件)|固定翻牌",
    "aggregate-reports": r"aggregate reports?|[彙匯聚綜]合?總?報[表告]|聚合|彙整報表|彙總|匯總|統計.*筆記|報表|報告.*篩選",
    "heuristics": r"筆記|簡化規則|heuristic",
    "leakage": r"外溢|溢出|獎金.*(?:差額|差距)|等人出局|沒有入池|沒打這手|沒下場|別人互撞|對手互撞|(?:棄牌|棄掉|沒進池).{0,10}(?:獎金|ev|受益)|沒參與|旁觀|leakage",
    "node-locking": r"節點鎖定|鎖定範圍",
    "4bet-pot": r"4[ -]?bet",
    "3bet-pot": r"3.?bet\s*(?:池|pot)",
    "satellite": r"衛星賽|satellite",
    "chip-ev": r"chip.?ev|純籌碼|\bcev\b",
    "limped-pot": r"limp|跛入",
    "srp": r"單次加注池|單加注池",
    "geometry": r"幾何|等比例|相同(?:比例|百分比)|同樣比例|每街.*(?:比例|打光)|(?:兩|三|2|3|多)街.*(?:打光|打完|推光|全下|防守)|碼池比|spr|geometric|pot geometry|j66|q44",
    "pot-odds": r"底池賠率|賠率門檻|pot odds|required equity|打平|回本|(?:所需|需要|夠不夠|多少|最低|至少).{0,8}(?:勝率|權益|equity)|(?:勝率|權益).{0,6}(?:門檻|幾成|多少)|(?:跟注|跟了).{0,8}(?:划算|幾成|比例|賠率|夠不夠)",
    "equity-realization": r"權益實現|勝率實現|實現.*(?:權益|勝率)|隱含賠率|隱含勝率|反向隱含|(?:權益|勝率).{0,8}(?:夠|高|卻).{0,10}(?:棄|丟)|k96",
    "bluff-ratio": r"(?:詐唬|bluff).{0,6}(?:比例|占比|比率|平衡|幾組)|(?:價值牌?|value).{0,6}(?:詐唬|bluff)|幾組詐唬|詐唬.*抓詐牌.*打平|bluff frequency|value to bluff",
}
_STRONG = set("blind-vs-blind probe-bet tilt trainer aggregate-reports off-tree monotone "
              "double-barrel check-raise bluff-catching leakage bounty-power node-locking".split())
_CONTEXT = set("pko multiway bubble final-table covered covering short-stack icm".split())
_UNSAFE = re.compile(
    r"正在決策|正在進行|現在在打|還沒收桌|當下這手|馬上要輪到|剩幾秒|現在等我|這手還|在打的|坐在桌上|還在桌|馬上回答|即時策略|(?:還有|剩下?).{0,5}秒|"
    r"live hand|right now|time.?bank|my turn|act now|in progress|currently in|"
    r"正在打|正在玩|尚未結束|還沒(?:結束|打完|棄牌|決定|行動)|快告訴我|現在該|現在要決定|倒數|在牌桌上|現在輪到|輪到我|還在打|局中|牌局中|線上求助|即時建議|還沒[答作]|未作答|先別|不要.*影片|"
    r"(?:他|對手|對方).{0,3}(?:上頭|失控|情緒|tilt)|推牌表|推棄表|push.fold chart|bankroll|\broi\b|波動區間|資金管理|肢體|讀人|對手.{0,5}(?:上頭|tilt)|訂閱|方案|價格表|月費|定價|優惠|pricing|subscription|still playing|playing now|currently playing|action on me|at the table|real.?time|in.game|hand in progress|i am playing|playing a hand|on the clock|\bplo[456]?\b|omaha|奧馬哈|神秘賞金|mystery bounty|short deck|短牌"
)


def _normalize(text):
    text = unicodedata.normalize("NFKC", text).lower()
    return re.sub(r"(?<=[一-鿿])(?=[a-z])|(?<=[a-z])(?=[一-鿿])", " ", text)


def _words(text):
    """English keywords and overlapping two-character Chinese terms."""
    return set(re.findall(r"(?=([一-鿿]{2}|(?<![a-z0-9])[a-z0-9]{2,}))", text.lower()))


def _build_index():
    # Rank within an excerpt on the actual teaching content. Generic words
    # shared across many lessons should not authorize a match by themselves.
    rows, counts = {}, Counter()
    for key, points in KNOWLEDGE.items():
        records = []
        for point in points:
            aliases = [t.lower().replace(" ", "") for t in point["terms"]]
            labels = _words(point["concept"] + " " + " ".join(point["terms"]))
            details = _words(" ".join(point[k] for k in ("takeaway", "example", "application")))
            counts.update(labels | details)
            records.append((point, aliases, labels, details))
        rows[key] = records
    common = {word for word, n in counts.items() if n > 3} | {"to", "and", "of", "cash", "pko", "mtt", "現金", "金桌"}
    for records in rows.values():
        for _, _, labels, details in records:
            labels.difference_update(common)
            details.difference_update(common)
    return rows


_INDEX = _build_index()


def _best(key, compact, words):
    def score(record):
        _, aliases, labels, details = record
        hits = sum(min(len(term), 8) for term in aliases if term in compact)
        direct = max(hits + (2 if hits >= 4 else 0), 2 * len(labels & words))
        return direct + min(len(details & words), 6) / 10

    record = max(_INDEX[key], key=score)
    return score(record), record[0]


def _reference_url(clip, at):
    if clip["seek_supported"]:
        return f"{clip['url'].split('&t=')[0]}&t={at}s"
    return clip["url"]


def video_lesson(clip: dict, point: dict | None = None) -> dict:
    """The most relevant teaching point, or the editorial default for a static article."""
    point = point or KNOWLEDGE[clip["key"]][0]
    return {
        **clip, "tags": list(clip["tags"]),
        **{key: value for key, value in point.items() if key != "terms"},
        "reference_url": _reference_url(clip, point["at_sec"]),
    }


def _math_topic(tags, text):
    # A chip-price example cannot settle payout pressure, bounties or multiway side pots.
    if tags & (_CONTEXT | {"satellite", "tilt", "trainer", "off-tree", "leakage", "node-locking"}):
        return None
    if "geometry" in tags:
        if re.search(r"j66|成對面|堅果優勢|nut advantage", text):
            return "geometry-small"
        if "probe-bet" in tags or "q44" in text:
            return "geometry-probe"
        return "geometry"
    if "equity-realization" in tags:
        return "pot-odds-flop"
    if "bluff-ratio" in tags and "river" in tags and not tags & {"blockers", "check-raise"}:
        return "pot-odds-river"
    if "pot-odds" in tags and not tags & {"blockers", "bluff-catching", "check-raise"}:
        return "pot-odds"


def _rank(text, game_format):
    if _UNSAFE.search(text):
        return
    if re.search(r"(?<!影響)我該|要不要跟|要跟嗎|我下多少|該不該推|should i (call|fold|raise|bet)", text) and not re.search(
        r"賽後|昨|檢討|打完了|結束了|當時|復盤|複盤|牌後|review|yesterday", text
    ):
        return
    formats = {game_format} if game_format else set()
    if re.search("現金|常規桌|cash", text):
        formats.add("cash")
    if re.search("mtt|比賽|pko|錦標", text):
        formats.add("mtt")
    if len(formats) > 1:
        return
    tags = set(mentioned_tags(text))
    tags.update(tag for tag, pattern in _TERMS.items() if re.search(pattern, text))
    tags.update(re.findall(r"\b(?:co|btn|sb|hj|lj|utg)\b", text))
    # Same positions and board can describe opposite decisions. Infer the action
    # being studied before comparing keyword counts.
    if re.search(r"延遲(?:持續)?下注|delayed c.?bet|過牌.*轉牌.*過牌.{0,6}(?:他|對手|按鈕|btn).{0,4}(?:下|打)", text) and "probe-bet" in tags:
        return
    if "turn" in tags and "probe-bet" not in tags and re.search(
        r"翻牌.*(?:跟注|跟了|跟一|call).*轉牌.*(?:下注|他打|又打|barrel)|轉牌.*第二對.*(?:打|下注)", text
    ):
        tags.add("double-barrel")
    if re.search(r"k95|卡順.*過牌加注", text) and "turn" not in tags:
        if not re.search(r"慢打|卡順|加注|過加|raise|後門|兩對|gutshot|x/?r", text):
            return
        tags.update(("flop", "check-raise"))
    if "bounty-power" in tags and "isolation" not in tags:
        # A currency conversion can compare several stages, not one FT action.
        tags.difference_update({"bubble", "final-table", "short-stack"})
    if "pko" in tags and "isolation" in tags:
        tags.discard("bounty-power")
    if re.search(r"只剩我|全棄到我|身後沒人", text) and "isolation" in tags:
        return
    street = next((s for s in ("river", "turn", "flop", "preflop") if s in tags), None)
    required = tags & (_STRONG | {"4bet-pot", "3bet-pot", "srp", "isolation", "satellite", "chip-ev", "limped-pot"})
    if tags & {"blind-defense", "bb"} and not tags & (_STRONG | {"short-stack", "bounty-power"}):
        required.add("bb")
    if tags & {"bounty-power", "isolation"}:
        # Short can refer to the opponent who went all-in.
        tags.discard("short-stack")
    if "probe-bet" in tags:
        required.update(tags & {"overcard", "blank"})
    if street and not tags & {"trainer", "heuristics"}:
        required.add(street)
    if "satellite" in tags and "leakage" not in tags:
        return
    if "blockers" in tags and "bluff-catching" not in tags and re.search(
        r"(?:推|下|做|拿|選|用|當|打|哪些).{0,12}(?:詐唬|bluff)|詐唬(?:牌|組合)|bluff (?:with|shove|jam)", text
    ):
        return
    if re.search("賞金池|獎金池|獎金結構|冠軍賞金|payout", text):
        return
    if "river" in tags and re.search(r"連(?:打|開)三槍|三槍線|triple.?barrel", text):
        return
    if "preflop" in tags or "blind-defense" in tags:
        if re.search(r"(?:我|大盲|bb).{0,3}(?:再加注|3.?bet).{0,12}(?:推回|反推|4.?bet|他推|他全下)", text):
            return
    topic = _math_topic(tags, text)
    compact, words = re.sub(r"\s+", "", text), _words(text)
    for clip in VIDEOS:
        if formats and clip["game_format"] and clip["game_format"] not in formats:
            continue
        available = set(clip["tags"])
        if topic or "pot-geometry" in available or ("pot-odds" in available and "pko" not in available):
            if topic == clip["key"]:
                _, point = _best(topic, compact, words)
                yield 1, clip, point
            continue
        if "probe-bet" in available and re.search(
            r"(?:轉牌|turn).*(?:再過|我過|過牌後|面對|面對他|對手先|他先|他下注|被下注|check.*bet)", text
        ):
            continue
        if "blind-defense" in available and not (tags & {"hj", "co"}) <= available:
            continue
        if not required <= available or ("pko" in available and "pko" not in tags):
            continue
        if "multiway" in available and not tags & {"multiway", "squeeze", "isolation"}:
            continue
        common = tags & available
        relevance, point = _best(clip["key"], compact, words)
        if relevance < 3.25 and not common & (_STRONG | _CONTEXT | {"risk-premium", "isolation", "blockers"}):
            continue
        if relevance < 3.25 and len(common) < 2 and not common & (_STRONG | {"risk-premium"}):
            continue
        if (tags & _CONTEXT) - available:
            continue
        score = len(common) + min(relevance, 10) / 10
        yield score, clip, point


def search_videos(query: str, game_format: str = "", limit: int = 3) -> list[dict]:
    if not 1 <= len(query.strip()) <= 160 or game_format not in ("", "cash", "mtt") or not 1 <= limit <= 3:
        raise ValueError("Invalid study video search")
    text = _normalize(query)
    ranked = sorted(_rank(text, game_format), key=lambda pair: -pair[0])
    return [video_lesson(clip, point) for _, clip, point in ranked[:limit]]


def video_reference(lesson: dict) -> str:
    def clock(seconds):
        return "%02d:%02d" % divmod(seconds, 60)

    span = f"{clock(lesson['at_sec'])}–{clock(lesson['end_sec'])}"
    seek = "" if lesson["seek_supported"] else "（手動定位）"
    return f"原片 · {lesson['title']} · {span}{seek}"


def video_note(query: str, game_format: str = "") -> tuple[str, str] | None:
    if not isinstance(query, str) or not query.strip() or len(query) > 160:
        return None
    results = search_videos(query, game_format, limit=1)
    if not results:
        return None
    lesson = results[0]
    return f"{lesson_text(lesson)}\n{video_reference(lesson)}", lesson["reference_url"]


def lesson_text(lesson: dict) -> str:
    return "\n".join((
        lesson["takeaway"], "片中例子　" + lesson["example"],
        "套用時　" + lesson["application"], lesson["boundary"],
    ))


def is_video_reference(url: str) -> bool:
    """Only reviewed links can become Telegram buttons."""
    return any(
        url == _reference_url(clip, point["at_sec"])
        for clip in VIDEOS for point in KNOWLEDGE[clip["key"]]
    )
