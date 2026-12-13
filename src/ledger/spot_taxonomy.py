"""Action-line spot taxonomy (GTOW Trainer-aligned).

Every hero decision node (preflop -> river) is classified into a hierarchical
action line so per-spot EV loss can be aggregated at each level of the tree.

Preflop top-level lines (mirror GTOW drill "Preflop action"):
  RFI, vsOpen, vsRaiseCall, vsSqueeze, vs3bet, vs4bet, vsCold4bet
  - RFI: by EXACT hero position (UTG_RFI ... SB_RFI); no villain.
  - vsOpen: L1 = exact hero pos (BTN_vsOpen); L2 = opener position CATEGORY
            (BTN_vsOpen_EP). Opener seat collapses to EP/MP/LP/SB/BB.
  - vs3bet/vs4bet/vsRaiseCall/vsSqueeze: rarer -> L1 = hero pos CATEGORY
            (EP_vs3bet); L2 = villain CATEGORY + hero IP/OOP
            (EP_vs3bet_vBB_OOP).
  - flat_vsSqueeze leaf prefix: hero cold-called an open, then faces a squeeze.
  - vsCold4bet: hero opened (or cold), a 3bet then 4bet, hero faces the 4bet.

  DISCARDED (not scored): any limp-involved preflop decision (hero limped, or
  faced a limp). GTOW's limp ranges diverge sharply from real population ranges,
  so the grade is unreliable (user decision). Postflop limp/iso pots are kept
  but carry a limp_origin flag with the same caveat.

Postflop (flop/turn/river) dimensions (always present):
  pot_type (SRP/3bet/4bet/squeeze/limp/iso) x hero_pos_cat x villain_pos_cat
  x hero IP/OOP.  Flop node facing: first_to_act / vs_bet / vs_check / vs_raise.
  Turn/river additionally split by the prior-street action sequence(s).

Position categories: EP=UTG/UTG+1/UTG+2, MP=LJ/HJ, LP=CO/BTN, SB, BB.
9-max is approximated to 8-max (UTG+2 -> UTG+1 for exact keys; EP for category).
"""
from __future__ import annotations

from src.hands.position_constants import POSITION_ORDERS
from src.hands.preflop import seat_actions
from src.ledger.game_points import _norm_code, decode_gtow_depth, depth_band, selected_action, street_of
from src.ledger.spot_categorizer import compute_pot_type_from_preflop, is_raise
from src.ledger.spot_positions import ip_oop

# ── positions ──────────────────────────────────────────────────────────────
_POS_CAT = {
    "UTG": "EP", "UTG+1": "EP", "UTG1": "EP", "UTG+2": "EP", "UTG2": "EP",
    "LJ": "MP", "HJ": "MP",
    "CO": "LP", "BTN": "LP",
    "SB": "SB", "BB": "BB",
}


def pos_cat(pos: str) -> str:
    return _POS_CAT.get(pos, "?")


def normalize_pos(pos: str) -> str:
    """Collapse the 9-max extra early seat into the 8-max frame."""
    if pos in ("UTG+2", "UTG2"):
        return "UTG+1"
    return pos


# ── board / stack tags ──────────────────────────────────────────────────────
def board_suit(flop3: str | None) -> str | None:
    """monotone / two_tone / rainbow from the three flop cards (e.g. 'Kh6h4h')."""
    if not flop3 or len(flop3) < 6:
        return None
    suits = [flop3[1], flop3[3], flop3[5]]
    u = len(set(suits))
    return {1: "monotone", 2: "two_tone", 3: "rainbow"}.get(u)


def eff_stack_cat(depth_bb: float) -> str:
    if depth_bb > 50:
        return "large"
    if depth_bb > 20:
        return "medium"
    return "short"


# ── preflop classifier ──────────────────────────────────────────────────────
def classify_preflop(hero: str, before: list[tuple[str, str]], npl: int) -> dict:
    """before = ordered (pos, code) actions before hero's current preflop decision.

    Returns {category, l1, l2, villain, note}.  category='other' with a note
    for structures outside the eight defined lines.
    """
    raisers = []
    limpers = set()
    open_callers = set()
    for pos, code in before:
        if is_raise(code):
            raisers.append(pos)
        elif code in ("C", "X"):
            if not raisers:
                limpers.add(pos)
            elif len(raisers) == 1:
                open_callers.add(pos)

    villain = raisers[-1] if raisers else None
    # GTOW's limp ranges are unreliable. Discard hero limps and unraised limp pots.
    if hero in limpers:
        return {"category": "discarded", "l1": "discarded:hero_limped", "l2": None,
                "villain": villain, "note": "hero limped (limp ranges unreliable)"}
    if not raisers:
        if limpers:
            return {"category": "discarded", "l1": "discarded:faced_limp", "l2": None,
                    "villain": None, "note": "faced a limp (limp ranges unreliable)"}
        return {"category": "RFI", "l1": f"{normalize_pos(hero)}_RFI", "l2": None,
                "villain": None, "note": ""}

    vc = pos_cat(villain)
    hc = pos_cat(hero)
    note = ""
    if len(raisers) == 1:
        if hero == villain:
            return {"category": "other", "l1": "other:reopen", "l2": None,
                    "villain": None, "note": "hero already opened, unexpected re-decision"}
        if not open_callers:
            key = f"{normalize_pos(hero)}_vsOpen"
            return {"category": "vsOpen", "l1": key, "l2": f"{key}_{vc}",
                    "villain": villain, "note": ""}
        category = "vsRaiseCall"
    elif len(raisers) == 2:
        opened = hero == raisers[0] and hero != villain
        if open_callers and opened:
            category = "vsSqueeze"
        elif hero in open_callers:
            category = "vsSqueeze"
            hc += "flat"
            note = "hero flat-called open, then faced squeeze"
        else:
            category = "vs3bet"
    elif len(raisers) == 3:
        category = "vs4bet" if hero == raisers[1] and hero != villain else "vsCold4bet"
    else:
        return {"category": "other", "l1": "other:5bet_plus", "l2": None,
                "villain": villain, "note": f"raise_count={len(raisers)}"}

    key = f"{hc}_{category}"
    return {"category": category, "l1": key, "l2": f"{key}_v{vc}_{ip_oop(hero, villain, npl)}",
            "villain": villain, "note": note}


# ── postflop classifier ─────────────────────────────────────────────────────
_POT_TYPE_MAP = {
    "SRP": "SRP", "3bet": "3bet", "4bet": "4bet", "5bet": "4bet",
    "squeezed": "squeeze", "Squeeze": "squeeze", "squeeze": "squeeze",
    "limp": "limp", "iso": "iso",
}


def norm_pot_type(pt: str | None) -> str:
    return _POT_TYPE_MAP.get(pt or "", pt or "?")


def street_facing(actions_before: list[tuple[str, str]]) -> str:
    """first_to_act / vs_bet / vs_check / vs_raise for the current node."""
    bet = raised = checked = False
    for _pos, code in actions_before:
        if is_raise(code):
            if bet:
                raised = True
            else:
                bet = True
        elif code == "X":
            checked = True
    if raised:
        return "vs_raise"
    if bet:
        return "vs_bet"
    if checked:
        return "vs_check"
    return "first_to_act"


def street_seq(actions: list[tuple[str, str]]) -> str:
    """Abbreviated action sequence: x=check c=call f=fold b=first bet r=reraise."""
    out = []
    bet = False
    for _pos, code in actions:
        if is_raise(code):
            out.append("r" if bet else "b")
            bet = True
        elif code == "X":
            out.append("x")
        elif code == "C":
            out.append("c")
        elif code == "F":
            out.append("f")
    return "-".join(out) if out else "-"


def classify_postflop(street: str, pot_type: str, hero: str, villain: str, npl: int,
                      facing: str, flop_seq: str | None, turn_seq: str | None) -> dict:
    pt = norm_pot_type(pot_type)
    hc, vc = pos_cat(hero), (pos_cat(villain) if villain and villain != "multi" else "multi")
    rel = ip_oop(hero, villain, npl)
    base = f"{pt}:{hc}v{vc}:{rel}"
    if street == "flop":
        leaf = f"flop:{base}:{facing}"
        keys = ["flop", f"flop:{pt}", f"flop:{pt}:{facing}", leaf]
    elif street == "turn":
        leaf = f"turn:{base}:[{flop_seq}]:{facing}"
        keys = ["turn", f"turn:{pt}", f"turn:{pt}:{flop_seq}", f"turn:{pt}:{flop_seq}:{facing}", leaf]
    else:  # river
        leaf = f"river:{base}:[{flop_seq}|{turn_seq}]:{facing}"
        keys = ["river", f"river:{pt}", f"river:{pt}:{flop_seq}|{turn_seq}",
                f"river:{pt}:{flop_seq}|{turn_seq}:{facing}", leaf]
    return {"category": street, "leaf": leaf, "keys": keys,
            "pot_type": pt, "hero_cat": hc, "villain_cat": vc, "ip_oop": rel,
            "facing": facing}


# ── walker: raw detail -> classified hero-decision spots ─────────────────────
def _active_from_gps(gps: list) -> set:
    seats = set()
    for gp in gps:
        rga = gp.get("real_game_action") or {}
        p = rga.get("position")
        if p:
            seats.add(p)
    return seats


# ── shared spot-emission core (both walkers yield identical base dicts —
#    the cross-source leaf-equality contract lives here, not in two copies) ──

def _preflop_spot_base(hero: str, before: list[tuple[str, str]], npl: int) -> dict:
    cls = classify_preflop(hero, before, npl)
    keys = [cls["l1"]] if cls["l2"] is None else [cls["l1"], cls["l2"]]
    keys = [cls["category"]] + keys if cls["category"] != cls["l1"] else keys
    l2 = cls["l2"]
    pre_ip = "IP" if l2 and l2.endswith("_IP") else (
        "OOP" if l2 and l2.endswith("_OOP") else None)
    return {"street": "preflop", "category": cls["category"],
            "l1": cls["l1"], "l2": l2, "leaf": l2 or cls["l1"],
            "parent": cls["l1"],
            "keys": keys, "hero_cat": pos_cat(hero),
            "villain_cat": pos_cat(cls["villain"]) if cls["villain"] else None,
            "ip_oop": pre_ip, "facing": None, "pot_type": None,
            "note": cls["note"], "discarded": cls["category"] == "discarded",
            "limp_origin": False}


def _resolve_postflop_villain(hero, facing, street, last_aggr, active, preflop_aggr):
    """Villain = last aggressor when facing a bet/raise; else the sole other
    active player; else the preflop aggressor; else 'multi'."""
    villain = None
    if facing in ("vs_bet", "vs_raise"):
        villain = last_aggr[street]
    if villain is None:
        others = [p for p in active if p != hero]
        villain = others[0] if len(others) == 1 else (
            preflop_aggr if preflop_aggr and preflop_aggr != hero else "multi")
    return villain


def _postflop_spot_base(street, pot_type_hand, hero, npl, facing, villain,
                        flop_seq, turn_seq) -> dict:
    cls = classify_postflop(street, pot_type_hand, hero, villain, npl,
                            facing, flop_seq, turn_seq)
    return {"street": street, "category": street, "l1": None, "l2": None,
            "leaf": cls["leaf"], "keys": cls["keys"],
            # Stable learning family: street × pot family × decision faced.
            # Exact positions and prior action sequence stay on the leaf used
            # for precise examples/drills, but no longer fragment diagnosis.
            "parent": f"{street}:{cls['pot_type']}:{cls['ip_oop']}:{facing}",
            "pot_type": cls["pot_type"], "hero_cat": cls["hero_cat"],
            "villain_cat": cls["villain_cat"], "ip_oop": cls["ip_oop"],
            "facing": facing, "note": "",
            # postflop limp/iso pots reach the flop via a limp; kept but
            # flagged (grades carry the same limp-range caveat).
            "discarded": False, "limp_origin": cls["pot_type"] in ("limp", "iso")}


def walk_spots(list_row: dict, detail: dict):
    """Yield one classified spot dict per hero decision node."""
    ga = detail.get("game_analysis") or {}
    gps = ga.get("game_points") or []
    hero = list_row.get("player_position", "")
    npl = list_row.get("total_players") or 0
    if not npl or npl not in POSITION_ORDERS:
        npl = len(_active_from_gps(gps)) or 8
        if npl not in POSITION_ORDERS:
            npl = 8
    boards = (list_row.get("boards") or [""])[0]
    flop3 = boards[:6] if boards and len(boards) >= 6 else None
    pot_type_hand = list_row.get("pot_type")
    played_depth = float(list_row.get("preflop_game_depth") or 0)

    base_tags = {
        "board_suit": board_suit(flop3),
        "board_conn": list_row.get("board_flop_connectedness") or None,
        "board_paired": list_row.get("board_flop_pairedness") or None,
    }
    # hand-level honesty (mirror distiller): warning/solution -> excluded
    ss = list_row.get("solution_status")
    ws = ga.get("warning_status")
    hand_excluded = bool((ss and ss != "OK") or (ws and ws != "OK"))

    preflop_before: list[tuple[str, str]] = []
    street_acts = {"flop": [], "turn": [], "river": []}
    street_seqs = {"flop": None, "turn": None, "river": None}
    last_aggr = {"flop": None, "turn": None, "river": None}
    active = _active_from_gps(gps)
    preflop_aggr = None
    hero_count = {"preflop": 0, "flop": 0, "turn": 0, "river": 0}

    for gp in gps:
        rga = gp.get("real_game_action") or {}
        sga = gp.get("solved_game_action") or rga
        pos = rga.get("position", "")
        street = street_of(gp)
        code = _norm_code(sga.get("code") or rga.get("code") or "")

        if sel := selected_action(gp, hero):
            corr = sel.get("correctness")
            ev_loss = float(sel.get("ev_loss") or 0)
            excluded = hand_excluded or corr in (None, "UNSOLVED")
            solver_depth = decode_gtow_depth(gp.get("depth"))
            decision_depth = solver_depth or played_depth
            tags = dict(base_tags)
            tags.update({"eff_stack": eff_stack_cat(decision_depth),
                         "depth_band": depth_band(decision_depth),
                         "played_depth_bb": played_depth or None,
                         "solver_depth_bb": solver_depth})

            if street == "preflop":
                spot = _preflop_spot_base(hero, preflop_before, npl)
            else:
                facing = street_facing(street_acts[street])
                villain = _resolve_postflop_villain(
                    hero, facing, street, last_aggr, active, preflop_aggr)
                spot = _postflop_spot_base(street, pot_type_hand, hero, npl, facing,
                                           villain, street_seqs["flop"], street_seqs["turn"])

            spot.update({"gtow_hand_id": list_row.get("hand_id"), "hero_pos": hero,
                         "decision_idx": hero_count[street],
                         "flop_seq": street_seqs["flop"], "turn_seq": street_seqs["turn"],
                         "acts_before": (list(preflop_before) if street == "preflop"
                                         else list(street_acts[street])),
                         "ev_loss_bb": ev_loss, "correctness": corr,
                         "excluded": excluded, "tags": tags,
                         "played_at": list_row.get("played_at")})
            hero_count[street] += 1
            yield spot

        # advance running state AFTER emitting (so "before" excludes current)
        if street == "preflop":
            preflop_before.append((pos, code))
            if is_raise(code):
                preflop_aggr = pos
        else:
            street_acts[street].append((pos, code))
            street_seqs[street] = street_seq(street_acts[street])
            if is_raise(code):
                last_aggr[street] = pos
        if code == "F" and pos in active:
            active.discard(pos)


# ── walker: text-parsed hand JSON -> classified hero-decision spots ──────────
# Live flow (scripts/live_flow.py): same taxonomy over analyze_hand_full-style
# input (hero_position / preflop_actions / streets), where no GTOW detail
# exists. Output shape mirrors walk_spots so both sources aggregate together.

def _parsed_code(action: str) -> str:
    """Normalize a parsed action token (R2 / AI10 / X / C / F) to walker codes."""
    a = (action or "").strip()
    if not a:
        return ""
    u = a.upper()
    if u.startswith("AI"):
        return "AI"
    if u.startswith("R") or u.startswith("B"):
        return "R" + u[1:] if len(u) > 1 else "R2"
    return u  # X / C / F


def _preflop_seat_tokens(tokens: list[str], npl: int) -> list[tuple[str, str]]:
    return [(pos, _parsed_code(tok)) for pos, tok in seat_actions(tokens, npl)]


def walk_spots_from_parsed(hand: dict):
    """Yield one classified spot dict per hero decision in a text-parsed hand.

    Same keys as walk_spots' spots minus the GTOW-only fields (no ev_loss/
    correctness — the caller grades separately) plus `acts_before` (the raw
    street actions before hero, for spot_categorizer legacy family).
    """
    hero = hand.get("hero_position", "")
    npl = hand.get("players_at_table") or hand.get("num_players") or 8
    if npl not in POSITION_ORDERS:
        npl = 8
    order = POSITION_ORDERS[npl]
    if hero not in order:
        return
    tokens = [t for t in (hand.get("preflop_actions") or "").split("-") if t]
    depth = float(hand.get("effective_bb") or 0)
    streets = hand.get("streets") or []
    flop3 = None
    if streets:
        b = streets[0].get("board") or streets[0].get("cards") or ""
        flop3 = b if len(b) >= 6 else None

    tags = {
        "eff_stack": eff_stack_cat(depth),
        "depth_band": depth_band(depth),
        "board_suit": board_suit(flop3),
        "board_conn": None,
        "board_paired": None,
    }
    pot_type_hand = compute_pot_type_from_preflop(hand.get("preflop_actions") or "", npl)
    if pot_type_hand == "unopened" and any(t == "C" for t in tokens):
        pot_type_hand = "limp"      # fully-limped pot: GTOW list rows say 'limp'
    seat_tokens = _preflop_seat_tokens(tokens, npl)
    hero_count = {"preflop": 0, "flop": 0, "turn": 0, "river": 0}

    # ── preflop hero decisions ──
    before: list[tuple[str, str]] = []
    for pos, code in seat_tokens:
        if pos == hero:
            spot = _preflop_spot_base(hero, before, npl)
            spot.update({"hero_pos": hero, "decision_idx": hero_count["preflop"],
                         "flop_seq": None, "turn_seq": None,
                         "acts_before": list(before), "hero_action_raw": code,
                         "hero_size": None, "tags": dict(tags)})
            yield spot
            hero_count["preflop"] += 1
        before.append((pos, code))

    # ── postflop ──
    folded = set()
    last: dict[str, str] = {}
    preflop_aggr = None
    for pos, code in seat_tokens:
        last[pos] = code
        if is_raise(code):
            preflop_aggr = pos
    active = {p for p, c in last.items() if c != "F"}

    street_acts = {"flop": [], "turn": [], "river": []}
    street_seqs = {"flop": None, "turn": None, "river": None}
    last_aggr = {"flop": None, "turn": None, "river": None}
    street_names = ["flop", "turn", "river"]

    for si, st in enumerate(streets[:3]):
        sname = street_names[si]
        for act in st.get("actions") or []:
            pos = act.get("position", "")
            code = _parsed_code(act.get("action", ""))
            if pos == hero:
                facing = street_facing(street_acts[sname])
                villain = _resolve_postflop_villain(
                    hero, facing, sname, last_aggr, active, preflop_aggr)
                spot = _postflop_spot_base(sname, pot_type_hand, hero, npl, facing,
                                           villain, street_seqs["flop"], street_seqs["turn"])
                spot.update({"hero_pos": hero, "decision_idx": hero_count[sname],
                             "flop_seq": street_seqs["flop"], "turn_seq": street_seqs["turn"],
                             "acts_before": [{"position": p, "action": c}
                                             for p, c in street_acts[sname]],
                             "hero_action_raw": act.get("action", ""),
                             "hero_size": act.get("size"),
                             "tags": dict(tags)})
                yield spot
                hero_count[sname] += 1
            street_acts[sname].append((pos, code))
            street_seqs[sname] = street_seq(street_acts[sname])
            if is_raise(code):
                last_aggr[sname] = pos
            if code == "F":
                folded.add(pos)
                active.discard(pos)
