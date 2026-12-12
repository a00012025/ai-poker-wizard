"""Select follow-up explanations in evidence priority order."""


def _primary(row: dict, strong_structure: bool) -> str:
    for key, title in (
        ("equity_denial", "低 SPR 下的 equity denial 與脆弱成牌保護"),
        ("draw_aggression", "聽牌 equity 來源與進攻分配"),
        ("check_story", "過牌的相對牌力、equity realization 與替代分支"),
        ("aggression_job", "下注／加注的 value、bluff 與 protection 任務"),
        ("showdown_value", "成牌對未成牌的攤牌價值與防守價格"),
        ("defense_price", "下注價格、整體防守門檻與 Hero 在自身 range 的位置"),
        ("size_choice", "價值 hand class 的 size allocation"),
    ):
        if row.get(key):
            return title
    plan = row["range_plan"]
    if plan["strength"] == "very_strong":
        return "整體 range strategy"
    if plan["facing_bet"] and 1 - plan["frequencies"].get("F", 0.0) >= 0.85:
        return "整體防守結構與 Hero 在自身 range 的位置"
    if row.get("decision_type") == "bluff" and strong_structure:
        return "雙方強牌結構"
    return "Hero 這個 combo 的 range 角色與 EV"


def _secondary(row: dict, strong_structure: bool) -> str | None:
    blocker = row.get("blocker")
    if blocker and blocker.get("direction") != "neutral":
        return "blocker 只用來排序候選 combo"
    if row.get("size_structure"):
        return "不同 bet size 的 range construction"
    use = (row.get("range_equity") or {}).get("use")
    if use == "prevents_bad_inference":
        return "range equity 只作為避免錯誤推論的 guardrail"
    if use == "supports_plan":
        return "range equity 只支持整體策略方向"
    structure = row.get("range_structure") or {}
    top = (structure.get("nut_region") or {}).get("owner")
    if top and top == (structure.get("strong_region") or {}).get("owner"):
        return "range 頂端與強端的厚度"
    if strong_structure:
        return "雙方強牌結構"
    if row.get("mix_strategy"):
        return "exact combo 的 mixed strategy 分配"


def explanation_priorities(row: dict) -> tuple[str, str | None]:
    """Use only evidence available at rendering time, including any loaded response."""
    strong = sum(abs(item["gap"]) for item in row.get("range_evidence") or []) >= 0.10
    primary = _primary(row, strong)
    return primary, _secondary(row, strong and primary != "雙方強牌結構")
