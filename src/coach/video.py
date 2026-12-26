"""Ground one coach turn in a reviewed example. Solver facts always take precedence."""

import re

from src.coach.claims import extract_combo_tokens
from src.coach.evidence import normalize_emoji_cards
from src.strategy.videos import lesson_text, search_videos, video_reference


_STUDY = re.compile(
    r"賽後|牌後|[復複]盤|已結束|打完|回看|檢討|昨天|昨[晚日]|研究|教學|練習|影片|課程|想學|想看|想弄懂|"
    r"[？?]|收桌|回顧|原理|為什麼|為何|如果|假設|怎麼|怎樣|如何|有何|什麼原因|哪個|哪一|哪手|哪些|有什麼差|差在哪|比較一下|想從|"
    r"review|study|video|tutorial|why |explain|trainer", re.I,
)
_REFUSAL = re.compile(
    r"即時策略|即時協助|對局中|牌局進行中|先完成牌局|先作答|先說說你的思路|先說.{0,6}當時|"
    r"請先.{0,8}(?:思路|想法|答案)|不能提供.{0,6}建議"
)
_MARKER = "[原片]"

GUIDANCE = """
收到影片教材時，先判斷問題與例子的賽制、行動者、街道和行動順序是否相符。若不符就略過。
先用一句話解決他問的取捨，再用片中最有辨別力的一個對照說明為何。指出條件改變如何影響範圍、誘因或成本，不能只列兩組數字。
明確說明對他這題如何套用，哪些條件不同會改變結論。比較範圍時指出改變的是哪一方、哪些牌，為什麼。若有多個變數同時改變，不能宣稱因果。
比較題保留各方的關鍵對照及實驗固定、變動的條件，特別是選項受限或行動線不同。用一句話交代影響判斷的限制，不能把影片沒說的事當成不存在。
若是練習或心態問題，直接給可執行的步驟和貼合問題的例子。若是數學題，依使用者數字列式、算出結果並解釋適用假設，不能用影片數字代替。
使用者應該不用看片也能理解。避免重複牌局與泛泛建議。若缺關鍵條件，明說能判斷到哪裡。
只用本手 solver 證據判定本手行動、頻率、EV。片中數字必須標為片中示範，不是本手的解。若與本手證據衝突，以本手為準。只解釋教材能支持的方向，不代替未知的求解結果。
僅舉教材或求解器明列的手牌，不要補列其他牌型、頻率或建議門檻。不要自行推測選單、對手習慣或因果。遇局中求助或等候學員作答時，勿使用教材或給策略。
若實際採用了教材，文末獨立一行寫 [原片] 供系統附來源。未採用就省略。勿自行編寫影片網址、片名及時間碼。
"""


def _played_turn(hand: dict, question: str) -> str | None:
    """Resolve an implicit BB follow-up using the same action line as the ledger."""
    from src.ledger.spot_taxonomy import walk_spots_from_parsed

    streets = hand["streets"]
    if (hand.get("hero_position") != "BB" or len(streets) < 2
            or any(not isinstance(a, dict) for st in streets for a in st.get("actions") or [])):
        return None
    if hand.get("pko") or hand.get("tournament_type") == "icm":
        return None
    turns = [s for s in walk_spots_from_parsed(hand) if s["street"] == "turn"]
    if not turns or turns[0]["pot_type"] != "SRP":
        return None
    first = turns[0]
    positions = {a.get("position") for a in streets[0].get("actions") or []}
    if positions != {"BB", "BTN"}:
        return None
    facing = next((s for s in turns if s["facing"] == "vs_bet"), None)
    if first["flop_seq"] == "x-b-c" and facing:
        return "BB BTN SRP 第二槍"
    if first["flop_seq"] != "x-x" or (facing and not re.search("先打|領打|先下注|probe", question, re.I)):
        return None
    flop = (streets[0].get("board") or streets[0].get("cards") or "")[::2].upper()
    turn = (streets[1].get("card") or streets[1].get("cards") or "")[:1].upper()
    if set(flop) == set("973") and turn in {"2", "T", "K"}:
        return f"BB BTN SRP probe 973{turn}"
    return None


def lesson_for_turn(question: str, context: dict | None) -> dict | None:
    if not isinstance(question, str) or not 1 <= len(question.strip()) <= 160:
        return None
    context = context or {}
    validation = context.get("validation") or {}
    if validation.get("user_warning") or validation.get("hard"):
        return None
    hand = context.get("original_hand") or context.get("hand") or {}
    if not hand and not _STUDY.search(question):
        return None
    game = hand.get("game_format", "mtt") if hand else ""
    if game not in ("", "mtt", "cash"):
        return None
    if (hand.get("streets") and re.search(r"這手|剛剛|這裡|這一手|this hand", question, re.I)
            and re.search(r"轉牌|\bturn\b", question, re.I)):
        try:
            line = _played_turn(hand, question)
        except (ValueError, AttributeError, TypeError):
            # Partially parsed hand histories cannot ground a comparison.
            return None
        if not line or len(question) + len(line) + 1 > 160:
            return None
        question += " " + line
    matches = search_videos(question, game, limit=1)
    return matches[0] if matches else None


def lesson_evidence(lesson: dict) -> str:
    return (
        f"\n\n影片教材（另例，僅由英文字幕與原片畫面核對）\n{lesson['context']}\n"
        f"{lesson['concept']}　{lesson['takeaway']}\n"
        f"片中示範　{lesson['example']}\n"
        f"應用方法　{lesson['application']}\n限制　{lesson['boundary']}"
    )


def _unverified_details(answer: str, material: str) -> bool:
    """Catch invented hand examples and numeric settings in a video-only explanation."""
    def claims(text):
        text = re.sub(r"(?<=[一-鿿])(?=[a-zA-Z0-9])|(?<=[a-zA-Z0-9])(?=[一-鿿])", " ", text)
        text = normalize_emoji_cards(text).replace(",", "").replace("％", "%")
        text = re.sub(r"(\d+)\s*美元", r"$\1", text)
        tokens = extract_combo_tokens(text)
        tokens.update(re.findall(r"\d+(?:\.\d+)?(?:%|bb)|\$\d+(?:\.\d+)?", text.lower().replace(" ", "")))
        return tokens
    return bool(claims(answer) - claims(material))


def cited_answer(text: str, lesson: dict | None, *, video_only: bool) -> tuple[str, str]:
    """Only the local index can supply the URL. Keep references out of the next prompt."""
    answer = text.replace(_MARKER, "").strip()
    if not lesson or _MARKER not in text or _REFUSAL.search(answer):
        return answer, ""
    if not answer:
        return answer, ""
    if video_only and "calculation" not in lesson["tags"] and _unverified_details(answer, lesson_evidence(lesson)):
        answer = lesson_text(lesson)
    return answer, f"\n\n{video_reference(lesson)}\n{lesson['reference_url']}"
