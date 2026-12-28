"""Qualify decisions only when a contrast changes which material can answer them."""
import re

CONDITIONS = {
    "flush-completes", "missed-flush", "turn-flush", "position-comparison", "multiway-comparison",
    "squeeze-vs-trap", "all-in-threshold", "barrel-sizing", "field-size", "low-reach", "flop-raise-called",
}

# Attach the result to the draw. A straight can miss on the same river that
# completes the flush. A separate mention of "missed" must not invert both.
_SUIT = r"(?:黑桃|紅心|方塊|梅花)"
INFREQUENT_RAISES = re.compile(
    r"(?:不太?[常愛]|很少|鮮少|幾乎不).{0,4}(?:加注|反加)|(?:rarely|seldom|hardly|not often) raises?",
)
_THIRD = rf"第三[顆張](?:同花|{_SUIT})"
_THIRD_EN = r"third (?:spade|heart|diamond|club)"
_FLUSH = r"(?:同花|[前後]門(?:同)?花)"
_NOT_EN = r"(?:never|doesn.t|didn.t|(?:does|did) not)"
_MISSED = re.compile(
    rf"(?:沒(?:有)?能?|未能?|不是)(?:補?成花|(?:完成|補上){_FLUSH}|(?:來|出現?|開出|發出?|等到|補[上出到]?)?{_THIRD})|"
    rf"{_THIRD}(?:沒|未)(?:有)?(?:來|出|到)|"
    rf"(?:河牌|最後一張)(?:也|又|都)?(?:沒|未)(?:有|來|出)?{_SUIT}|"
    r"(?:同花(?:聽牌)?|聽花|門花|花色)[^，。,.順]{0,6}(?:落空|沒(?:有)?(?:中|到|成|補到|完成)|未(?:中|完成))|"
    r"(?:落空|沒中|沒到|沒成|未成|沒補到)(?:的)?(?:那|這)?(?:門花|花色|同花|聽花|花)|"
    rf"(?:no|without a|not (?:a|the)) {_THIRD_EN}|{_THIRD_EN} {_NOT_EN}|"
    rf"{_NOT_EN} (?:completes? (?:a |the )?flush|(?:brings?|comes?|gets?) (?:a |the )?{_THIRD_EN})|"
    r"missed (?:a |the )?(?:nut )?flush|flush(?: draw)? (?:miss(?:ed|es)|didn.t (?:hit|complete|come in))",
)
_MADE = re.compile(
    rf"成花|(?:完成|補上){_FLUSH}|{_THIRD}|(?:{_FLUSH}|聽花)[^未沒不，。順]{{0,8}}(?:完成|補到|中了)|"
    rf"{_THIRD_EN}|flush(?: draw)?[ -](?:comes? in|complet|hits?|gets? there)|completes? the flush|scary flush card",
)


def _suited_river(text: str) -> str | None:
    """With all four turn suits specified, the river settles both draws."""
    draws = set(re.findall(r"\btwo (club|heart|diamond|spade)s\b", text))
    if len(draws) == 2:
        suit = r"(club|heart|diamond|spade)"
        card = re.search(r"river (?:is |comes? )?(?:a )?(?:(?:low|high|blank) )?" + suit, text)
        card = card or re.search(suit + r" river\b", text)
        if card:
            return "flush-completes" if card[1] in draws else "missed-flush"


def flush_status(street: str) -> str | None:
    # Remove negated completions first. If a different suit completed, the
    # board still supports a flush even though the first draw missed.
    rest, missed = _MISSED.subn(" ", street)
    if _MADE.search(rest):
        return "flush-completes"
    if missed:
        return "missed-flush"


def _river(tags: set[str], text: str) -> None:
    if re.search("薄價值|薄取|thin value|更小的對子.{0,6}付", text):
        tags.add("thin-value")
    if re.search(r"只贏(?:得了)?(?:他|對手)?(?:吹牛|詐唬|bluff)", text):
        tags.add("bluff-catching")
    if "bluff-catching" not in tags:
        if re.search("詐唬|繼續唬|偷雞|bluff", text) and flush_status(text) == "flush-completes":
            tags.add("river-flush")
            tags.discard("bare-ace")
        return
    if tags & {"icm", "risk-premium", "final-table"} and "棄牌" in text and "跟贏" in text and "跟輸" in text:
        # Fold, call-win and call-lose form a single player's threshold.
        # Nobody else's payout gain from the elimination is being requested.
        tags.discard("leakage")
        tags.update({"all-in-threshold", "icm", "pot-odds"})
    tags.difference_update({"missed-flush-bluff", "draw-suits"})
    # A river can complete a missed turn draw. A blank river cannot undo
    # a flush that already completed on the turn.
    turn = re.search(r"(?:轉牌|\bturn\b).*?(?=河牌|最後一張|\briver\b)", text)
    runout = text[turn.end():] if turn else text
    if outcome := _suited_river(text):
        tags.add(outcome)
        tags.add("blockers")
    elif turn and flush_status(turn[0]) == "flush-completes":
        tags.update({"turn-flush", "flush-completes"})
    elif outcome := flush_status(runout):
        tags.add(outcome)
    if tags & {"missed-flush", "flush-completes"}:
        tags.discard("monotone")
        # Blocking the value part of a range is different from changing
        # the opponent's threshold for value betting three streets.
        if re.search(r"(?:阻擋|擋住|擋掉|block(?:ing)? )[^，。,.]{0,5}(?:價值|value)", text):
            tags.discard("barrel-composition")


def _position(tags: set[str], text: str) -> None:
    if not tags & {"float", "thin-value", "block-bet"}:
        return
    last = re.search(
        r"(?<!沒)有位置|位置內|後行|他後面|最後(?:一個)?(?:行動|說話)|\bip\b|in position|act(?:s|ing)? last", text,
    )
    first = re.search(
        r"沒(?:有)?位置|位置外|先行|先說話|先開口|他前面|不利位置|\boop\b|out of position|act(?:s|ing)? first", text,
    )
    if first and last or (
        (first or last) and not INFREQUENT_RAISES.search(text)
        and ("float" in tags or ("thin-value" in tags and not tags & {
            "induce-bluff", "raise-risk", "risk-premium", "block-bet", "paired-board", "bluff-catching", "bluff",
        }))
    ):
        tags.add("position-comparison")


def _postflop(tags: set[str], text: str) -> None:
    if "flop" in tags and re.search(r"\ball[ -](?:spade|heart|club|diamond)s?\b", text):
        tags.add("monotone")
        if re.search(r"ace of (?:clubs|spades|hearts|diamonds)", text) and re.search(r"off.?suit|non-", text):
            tags.add("bare-ace")
    if {"multiway", "bb", "flop"} <= tags and re.search(r"行動順序|誰還能|[先後]回應|relative position", text):
        if re.search(r"防守|棄牌|defen[ds]|fold", text):
            tags.update({"relative-position", "blind-defense"})
    if "flop" in tags and re.search(r"超對|overpair", text) and re.search(r"暗三|\bsets?\b", text):
        if re.search(r"加深|深碼|打深|百盲|deeper|stack depth", text):
            tags.update({"overpair", "set", "deep-stack"})
    if {"flop", "multiway", "bb"} <= tags and re.search(
        r"(?:按鈕|btn).{0,12}(?:加一點|加注|raise)|(?:跟|平跟).{0,6}(?:加一點|小加)", text,
    ) and re.search(r"(?:大盲|bb).{0,32}(?:弱頂對|冷跟|繼續|能跟|continue)", text):
        tags.add("facing-raise")
        # BB checked, BTN raised. Those two actions are not a check-raise.
        tags.discard("check-raise")
    if {"flop", "turn", "monotone"} <= tags and re.search(r"(?:成花|同花).{0,6}(?:都會|必|一定會|全)(?:下|打)", text):
        tags.add("node-locking")
    if "flop" in tags and re.search(
        r"(?:(?:跟了?|跟注|面對|call(?:ed|ing)?).{0,9}(?:再加注|3.?bet)|再加注被.{0,5}跟).{0,20}(?:翻牌|flop)", text,
    ):
        tags.add("3bet-pot")
    if "turn" in tags and "flop" in tags and "river" not in tags and re.search(
        r"翻牌.{0,6}過牌加注[被獲]跟|flop check.raise (?:gets? |got |was )?called", text,
    ):
        # A check-raise that was called on the flop is not a turn check-raise.
        tags.discard("check-raise")
        tags.add("flop-raise-called")
    if {"monotone", "flop", "turn"} <= tags and re.search(r"(?:沒|未|不).{0,4}第四張|no fourth", text):
        tags.discard("probe-bet")
    if "multiway" in tags and "flop" in tags and re.search(r"小口袋對|小對子|small pairs?", text):
        if re.search(r"保護|過到|過給|check(?:ed)? to", text):
            tags.update({"multiway-protection", "protection"})
            tags.discard("joint-folds")
    if "multiway" in tags and re.search(r"(?<!沒)(?<!未)(?<!沒有)中(?:了)?暗三|flop(?:ped)? a set", text):
        tags.add("set")
    if "multiway" in tags and "joint-folds" not in tags and re.search(
        r"單挑|兩人|heads?.?up|\bhu\b", text,
    ) and re.search(r"持續下注|續押|全打|c.?bet|continuation bet", text):
        tags.add("multiway-comparison")
    if {"flop", "turn"} <= tags and not tags & {"river", "probe-bet", "delayed-c-bet", "check-raise"}:
        if re.search(r"詐唬|空氣|bluff", text) and re.search(
            r"小注.{0,5}大注|大注.{0,5}小注|翻牌(?:下注)?尺寸|flop (?:bet )?siz", text,
        ) and re.search(r"被跟|獲跟|續打|繼續開火|第二槍|barrel|called", text):
            tags.add("barrel-sizing")


def _final_table_button(tags: set[str], text: str) -> None:
    # A chip rank alone doesn't identify who opens. Distinguish action
    # folded to the button from the button facing the cutoff's open.
    leader = r"(?:籌碼第一|全桌第一|第一|老大|最大碼)"
    second = r"(?:籌碼第二|全桌第二|第二(?:大碼)?|老二)"

    def at(rank, seat):
        return re.search(rf"{rank} *(?:的|在|從|坐)? *{seat}|{seat} *(?:是)?{rank}", text)

    button = r"(?:按鈕(?:位)?|btn\b)"
    facing_open = re.search(r"\bco *(?:率先)?(?:開|open)", text) and re.search(
        r"[平冷]跟|跟[注、和與或]|flat|call", text,
    )
    if at(leader, button):
        relation = "covering"
    elif at(second, button) and at(leader, "co" if facing_open else r"(?:bb|sb|大盲|小盲)"):
        relation = "covered"
    else:
        return
    if facing_open:
        tags.update({"btn", "cold-call", relation})
    elif re.search(r"棄到.{0,10}(?:按鈕|btn)", text) and re.search(r"開池|開多寬|偷盲", text):
        tags.update({"btn", "open-raise", relation})


def _preflop(tags: set[str], text: str) -> None:
    if "final-table" in tags:
        _final_table_button(tags, text)
    if "multiway" in tags and re.search(r"開池牌|開池選牌|opening range", text):
        tags.add("open-raise")
    if re.search(r"(?:前面都棄|率先(?!開池)|第一個|first in)", text) and re.search(r"(?:只跟一個盲|平跟|limp)", text):
        tags.add("limped-pot")
        if re.search(r"大(?:口袋對|對子)|big (?:pocket )?pair", text):
            tags.add("limp-trap")
    if "bb" in tags and "closing-action" not in tags and re.search(r"開池.*(?:小盲|sb) *(?:又|平|冷)?跟", text):
        tags.difference_update({"blind-vs-blind", "limped-pot"})
        tags.update({"sb", "multiway", "cold-call"})
    if "flat-traps" in tags and re.search(
        r"(?:我|後面|後位).{0,10}擠壓|擠壓.{0,5}選牌|(?:i |my )squeez", text,
    ):
        tags.add("squeeze-vs-trap")
    if "satellite" in tags:
        if re.search("取.{1,3}席|剩.{0,3}人|張.{0,5}票|seats", text):
            tags.discard("multiway")
        if re.search("主動推|先推|率先全下|open.?shove", text) and re.search("接推|跟推|跟全下|call", text):
            tags.add("fold-equity")
    if tags & {"bubble", "icm", "risk-premium"} and re.search(
        r"大場.{0,8}小場|小場.{0,8}大場|[百千萬]人.{0,10}[百千萬]人|field size", text,
    ):
        tags.add("field-size")
    if {"bubble", "pko", "short-stack"} <= tags and re.search(r"再加注|3.?bet", text):
        tags.add("3bet")
    if "pko" in tags and re.search(
        r"邊池|(?:兩|二|2)(?:個人|人|位|家).{0,5}(?:全下|推)|side pot|two (?:players .{0,7})?all.ins?", text,
    ):
        tags.add("multiway")
    if tags & {"bubble", "risk-premium", "icm"} and not tags & {"pko", "satellite"}:
        if re.search(r"全下|推進來|接推|跟推|shove|jam|all.in", text) and re.search(
            r"跟注門檻|跟注.{0,6}勝率|跟全下.*門檻|接推.*門檻|call.{0,20}(?:threshold|equity)", text,
        ):
            tags.add("all-in-threshold")


def qualify_players(tags: set[str], text: str) -> None:
    """Separate remaining tournament opponents from players still in the hand."""
    # Two contestants in a pot can still have other players to outlast.
    if re.search(
        r"(?:底池|鍋裡|這[手局把]).{0,6}剩|(?:剩下?|還有)\s*(?:[三四五六七八九十]|[3-9]|\d\d+)\s*個?[人位]|"
        r"(?:[3-9]|\d\d+|three|four|five|six|seven|eight|nine) players (?:left|remain)|in the (?:pot|hand)", text,
    ):
        tags.discard("heads-up-payout")
    if "heads-up-payout" in tags:
        tags.update({"payout-structure", "heads-up", "icm"})
    if "icm-timing" in tags:
        tags.discard("final-table")
    elif re.search(r"\bpayout jumps?\b", text) and re.search(r"late|tournament|all.in", text):
        tags.add("payout-structure")
    if "payout-structure" in tags:
        tags.discard("multiway")
    if "ante-credit" in tags:
        tags.discard("blind-discount")
    if "steal-threshold" in tags:
        tags.difference_update({"bb", "blind-defense", "pot-odds", "steal-frequency"})
    if "squeeze" in tags and not tags & {"bubble", "icm", "final-table", "squeeze-review", "flat-traps"} and re.search(
        r"平跟|跟注|flat|call", text,
    ) and re.search(r"(?:身後|後面|後家|被).{0,10}(?:擠壓|squeeze)|squeez(?:ed|e) behind", text):
        tags.add("flat-cost")
    if "flop" in tags and re.search("過到|過給|保護|check(?:ed)? to|protect", text):
        # The preflop call describes how we reached a flop decision.
        tags.discard("flat-cost")
    if "flat-cost" in tags:
        # Comparing seats is distinct from facing a caller already on the button.
        tags.discard("multiway")


def qualify_conditions(tags: set[str], text: str) -> None:
    if "suited-ace-4bet" in tags and not re.search(r"翻牌(?!前)|\bflop\b|轉牌|河牌|\bturn\b|\briver\b", text):
        # A preflop choice can depend on postflop position without asking
        # about any particular flop or about an ace on the board.
        tags.difference_update({"flop", "ace-kicker", "domination"})
        tags.update({"preflop", "suited-ace"})
    if "limped-pot" in tags and "isolation" in tags and re.search(r"免費看翻牌|free flop", text):
        tags.difference_update({"flop", "check-raise"})
        tags.add("preflop")
    if tags & {"flop", "turn", "river"}:
        if "river" in tags:
            _river(tags, text)
        _postflop(tags, text)
        _position(tags, text)
    else:
        _preflop(tags, text)
    if re.search(r"(?:走到|能到|只剩|到達|抵達).{0,12}(?:組合|combos?).{0,6}少|只剩(?:極|很)少.{0,5}組合", text):
        if re.search(r"練|刷題|trainer|practice", text):
            tags.add("low-reach")
