"""Offline, bounded retrieval for post-session learning. No transcript or hand leaves the worker."""
import re
import unicodedata

from src.strategy.topics import mentioned_tags
from src.strategy.video_index import VIDEOS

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
    "pko": r"賞金|獵人賽|bount(?:y|ies)",
    "bounty-power": r"bounty power|(?:賞金|獎金|人頭|bounty|pko).*(?:換算|換成|折成|折算|值多少|底池|換.*籌碼)",
    "isolation": r"隔離|isolat",
    "preflop": r"翻前|翻牌前|pre.?flop",
    "flop": r"(?<!看)翻牌(?!前|過過|雙方過牌)|翻後|post.?flop|\bflop\b",
    "turn": r"轉牌|\bturn\b",
    "river": r"河牌|\briver\b",
    "probe-bet": r"試探下注|轉牌領打|過過|過牌後領打|check.{0,10}check|翻牌沒人打|雙方過牌|都過|過回來|過了回來|對手過回|沒打.*轉牌|check.?through|check.?back|\bx.?x\b",
    "overcard": r"高張|高牌|超牌|over.?card|973[kt]|973.{0,25}轉牌.{0,5}[kt]",
    "blank": r"空白|白板|blank|磚頭|9732",
    "double-barrel": r"第二[槍發砲炮]|兩槍|二槍|轉牌.*(?:又打|再打|繼續下注|再開)|double.?barrel|turn c.?bet",
    "check-raise": r"過牌.{0,18}加注|過加|\bx/?r\b|check.?raise",
    "bluff-catching": r"抓[詐雞]|抓唬|抓.*詐唬|接詐|接.*bluff|跟.*抓|抓.*bluff",
    "blockers": r"阻[擋隔]|擋牌|擋到|擋住",
    "off-tree": r"非標|沒對上.*siz|(?:軟體|solver).{0,8}只(?:給|提供)|解樹.*沒|樹[上裡中].*沒|樹[上裡中].*找不到|solver.*沒.*尺|不常見.*尺|怪尺寸|錯誤尺寸|奇怪.*尺寸|不在樹|樹外|沒[有這].*尺寸|off.?tree|wrong bet",
    "monotone": r"單色|(?:三張|全是|全都|全|3張)(?:黑桃|紅[心桃]|梅花|方[塊片]|同一.*花色)|同花面|三張同花|三同花|全同花|monotone",
    "tilt": r"tilt|上頭|冷靜|打回來|追回來|追輸|失去理智|情緒|心態|失控|暴躁",
    "trainer": r"trainer|訓練器|練習器|設[定置]?.{0,6}(?:練習|訓練)|練習.{0,6}(?:設定|篩選|條件)|固定翻牌",
    "aggregate-reports": r"aggregate reports?|[彙匯聚綜]合?總?報[表告]|聚合|彙整報表|彙總|匯總|統計.*筆記|報表|報告.*篩選",
    "heuristics": r"筆記|簡化規則|heuristic",
    "leakage": r"外溢|溢出|(?:棄牌|棄掉|沒進池).{0,10}(?:獎金|ev|受益)|沒參與|旁觀|leakage",
    "node-locking": r"節點鎖定|鎖定範圍",
    "4bet-pot": r"4[ -]?bet",
    "3bet-pot": r"3.?bet\s*(?:池|pot)",
    "satellite": r"衛星賽|satellite",
    "chip-ev": r"chip.?ev|純籌碼|\bcev\b",
    "limped-pot": r"limp|跛入",
    "srp": r"單次加注池|單加注池",

}
_STRONG = set("blind-vs-blind probe-bet tilt trainer aggregate-reports off-tree monotone "
              "double-barrel check-raise bluff-catching leakage bounty-power node-locking".split())
_CONTEXT = set("pko multiway bubble final-table covered covering short-stack icm".split())
_UNSAFE = re.compile(
    r"這手還|在打的|坐在桌上|還在桌|馬上回答|即時策略|(?:還有|剩下?).{0,5}秒|"
    r"live hand|right now|time.?bank|my turn|act now|in progress|currently in|"
    r"正在打|正在玩|尚未結束|還沒(?:結束|打完|棄牌|決定|行動)|快告訴我|現在該|現在要決定|倒數|在牌桌上|現在輪到|輪到我|還在打|局中|牌局中|線上求助|即時建議|還沒[答作]|未作答|先別|不要.*影片|"
    r"肢體|讀人|對手.{0,5}(?:上頭|tilt)|訂閱|方案|價格表|月費|定價|優惠|pricing|subscription|still playing|playing now|currently playing|action on me|at the table|real.?time|in.game|\bplo[456]?\b|omaha|奧馬哈|神秘賞金|mystery bounty|short deck|短牌"
)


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
    if re.search("賞金池|獎金池|獎金結構|冠軍賞金|payout", text):
        return
    for clip in VIDEOS:
        if formats and clip["game_format"] and clip["game_format"] not in formats:
            continue
        available = set(clip["tags"])
        if not required <= available or ("pko" in available and "pko" not in tags):
            continue
        if "multiway" in available and not tags & {"multiway", "squeeze", "isolation"}:
            continue
        common = tags & available
        if not common & (_STRONG | _CONTEXT | {"risk-premium", "isolation", "blockers"}):
            continue
        if len(common) < 2 and not common & (_STRONG | {"risk-premium"}):
            continue
        if (tags & _CONTEXT) - available:
            continue
        score = len(common)
        yield score, clip


def search_videos(query: str, game_format: str = "", limit: int = 3) -> list[dict]:
    if not 1 <= len(query.strip()) <= 160 or game_format not in ("", "cash", "mtt") or not 1 <= limit <= 3:
        raise ValueError("Invalid study video search")
    text = unicodedata.normalize("NFKC", query).lower()
    text = re.sub(r"(?<=[一-鿿])(?=[a-z])|(?<=[a-z])(?=[一-鿿])", " ", text)
    ranked = sorted(_rank(text, game_format), key=lambda pair: -pair[0])
    return [{**clip, "tags": list(clip["tags"])} for _, clip in ranked[:limit]]


def video_note(query: str, game_format: str = "") -> tuple[str, str] | None:
    if not isinstance(query, str) or not query.strip() or len(query) > 160:
        return None
    results = search_videos(query, game_format, limit=1)
    if not results:
        return None
    clip = results[0]
    def clock(seconds):
        return "%02d:%02d" % divmod(seconds, 60)
    span = f"{clock(clip['start_sec'])}–{clock(clip['end_sec'])}"
    seek = "" if clip["seek_supported"] else "（開啟後手動定位）"
    return (
        f"延伸學習 · {clip['title']}\n{span}{seek}\n{clip['context']}\n"
        f"{clip['summary']}\n帶著這題看：{clip['question']}", clip["url"]
    )
