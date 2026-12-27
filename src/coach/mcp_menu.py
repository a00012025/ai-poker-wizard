"""Limit solver schemas to one turn. A guide page opens its tools for the next model call."""
import re

from src.post_session.guide import coaching_guide, guide_schema
from src.strategy.video_query import normalize_question


_GUIDE = "get_coaching_guide"
_CORE = {_GUIDE, "query_spot_solution", "query_hand_decision", "evaluate_hand", "query_next_actions"}
_INTENT = {
    # Open the matching operation directly, not every tool used in a long procedure.
    "query_aggregate_report": (
        r"報表|[翻轉河]牌(?:的)?統計|(?:多[個張種]?|哪[些幾](?:張|種)?|所有(?:可能)?的?)(?:翻牌|轉牌|牌面)|頻率分布|(?:按|依).{0,8}分.{0,2}組|最高.{0,2}張|(?:two|different|all|other).{0,12}(?:flop|turn|river) cards|分成.{0,3}組|"
        r"aggregate|(?:flop|turn) (?:report|worksheet|runouts)|across .{0,20}(?:cards|flops|turns|boards)|"
        r"(?:compare|比較).{0,55}(?:turns|flops|boards|[張種]牌面)"
    ),
    "query_range_breakdown": (
        r"範圍組成|牌型分[類組]|(?:按|哪些|各|依).{0,6}(?:聽牌|成牌|牌型|牌力)|"
        r"(?:聽牌|成牌|牌型)(?:比例|類型|種類)|breakdown|break down|by (?:equity|draw|hand type)"
    ),
    "compare_solver_spots": r"不同(?:深度|籌碼)|target.stacks|side.by.side|並排|對比|比較.{0,18}(?:bb|個大盲|節點|解樹)|compare .{0,60}(?:depth|stack|spots|bb)",
    "compare_action_ev": r"動作.{0,8}ev|ev.{0,32}(?:差|比較|少|多|減|minus|gain|lose|compared|\()|簡化.{0,18}(?:成本|代價|損失)|前者減後者|(?:行動|選項|下注).{0,4}期望值|compare .{0,10}ev",
    "search_solver_solutions": r"icm|pko|泡[泡沫]|決賽桌|(?:找|搜尋|原生|可用|訂閱).{0,14}(?:解樹|解庫)|單挑|\bhu\b|[2-79二三四五六七九]\s*人桌|原生解|heads.?up|(?:[2-9]|two|three|four|five|six|seven|eight|nine).handed|native .{0,12}(?:tree|solution)|target.stacks",
    "query_icm_pressure": r"風險溢|壓力|泡沫係數|risk premium|bubble factor|pressure|icm|pko",
    "resolve_icm_spot": r"icm|pko|賞金|錢圈|決賽桌|泡[泡沫]|獎金|剩餘人數|(?:還有|還剩|剩下)\s*\d+\s*人|哪組籌碼|bubble|final table|payout",
    "advance_solver_node": r"下多少|(?<!多)(?<!單)尺寸|改下|改打|加到|下注大小|分支|沿著.{0,20}(?:這條線|往下走)|(?:最接近|最[相靠]近|最近的).{0,12}(?:檔|走|選|加注)|走.{0,10}(?:步|分支)|bet size|closest|branch|advance",
    "query_range_chart": r"範圍圖|範圍表|畫出|矩陣|色格|方格|13\s*[-×x*]\s*13|chart|grid",
    "normalize_preflop_node": r"翻前範圍|翻前.{0,6}開池|preflop|補位|補[到齊]|補了|映射|八人[樹版]|(?:轉成|補到|對應).{0,6}(?:八|8)\s*人|補.{0,6}棄牌|normalize|seat mapping|pad(?:ding)?",
    "parse_hand_text": r"解析|辨識|牌譜|速記|拆成|拆解為|整理成|文字轉|輪到誰|少了什麼|少記|缺漏|誰.{0,3}行動|行動順序|手牌文字|還原|parse|reconstruct|hand history",
    "validate_hand": r"驗證|硬錯|規則|重複|記錯|檢查.{0,12}(?:錯|座位|公牌|底牌)|重驗|核查|是否合法|矛盾|衝突|校驗|validate|inconsisten|illegal",
    "analyze_structured_hand": r"已解析|解析物件|拆好|核對過|逐欄|hero_position|players_at_table|parsed.hand|structured",
    "analyze_text_hand": (
        r"分析(?:這手|手牌)|打完|(?:昨晚|昨天|昨夜).{0,32}(?:bb|籌碼|盲注)|棄到我.{0,14}拿|(?:已經?|[賽赛])?結束了?|先評|打分|逐[一街次]|重跑|牌譜|(?:拿|持有).{0,25}(?:開到|推|跟注|棄牌)|"
        r"(?:analy[sz]e|review|finished|completed).{0,30}(?:hand|this|mtt)|i (?:raised|opened|called)"
    ),
}


_CONTINUATIONS = {
    "query_aggregate_report", "query_range_breakdown", "compare_solver_spots", "compare_action_ev",
    "search_solver_solutions", "advance_solver_node", "query_range_chart", "query_icm_pressure",
}
_FOLLOW_UP = re.compile(
    r"^(?:好|對|那|嗯|再來|接著|繼續|就|還有)|剛才|這[兩個張一]|前者|後者|那一步|"
    r"\b(?:that|those|these|their|them|there|same|other|both|from here)\b"
)


def _requested(text):
    return {name for name, pattern in _INTENT.items() if re.search(pattern, text)}


_PERSONAL = re.compile(
    r"進步|改善|最近|上週|本週|帳本|弱點|成績|趨勢|個人|週報|統計|記分卡|最[貴差常]|訓練計畫|"
    r"(?:我|該|建議).{0,5}(?:練什麼|怎麼練|要練|輸最多|錯最多|贏多少|漏|打得|記錄|紀錄|勝率|數據)|"
    r"\b(?:ledger|progress|training plan|my (?:stats|history|results|leaks|biggest|worst))\b"
)
_LOOKUP = re.compile(r"\b(?:tm|h)\d+\b|\b\d{4,}\b|[手牌]號|手牌編號|hand id|之前的牌|之前分析|前幾手|調出")


class CoachMenu:
    """Select from the already authorized registry, never grant tools via model-supplied names."""

    def __init__(self, tools: list[dict], question: str, *, session=(), has_hand=False, history=""):
        self.tools = tools
        self.allowed = {t["name"] for t in tools}
        self.active = self.allowed if _GUIDE not in self.allowed else _CORE & self.allowed
        self.aliases = {}
        self.session = []
        self.deferred = []
        text = normalize_question(question)
        if _GUIDE in self.allowed:
            extra = _requested(text)
            if history and not extra and len(text) <= 100 and _FOLLOW_UP.search(text):
                # The last exchange may name the solver operation that "do that"
                # refers to. Never open a private session tool from history alone.
                recent = "\n".join(history.splitlines()[-2:])[-1200:]
                extra = _requested(normalize_question(recent)) & _CONTINUATIONS
            self.active.update(extra & self.allowed)

        # Cached session tools use a different contract from the solver.
        # Without a restored hand, an empty session has no cached evidence.
        for spec in session:
            entry = spec.as_openai_tool()
            if spec.name in self.allowed:
                alias = "session_" + spec.name
                self.aliases[alias] = spec.name
                entry = dict(entry, name=alias)
            if _GUIDE in self.allowed:
                if not spec.requires_db and not has_hand:
                    continue
                if spec.requires_db:
                    requested = _LOOKUP if spec.name == "lookup_hand" else _PERSONAL
                    if not requested.search(text):
                        self.deferred.append(entry)
                        continue
            self.session.append(entry)

    def _open(self, workflow):
        routes = coaching_guide()["workflows"]
        self.active.update(step["tool"] for step in routes.get(workflow, ()) if step["tool"] in self.allowed)

    def after(self, name, args, status):
        if status != "ok":
            return
        if name == _GUIDE:
            page = args.get("workflow", "overview")
            if page == "overview":
                self.session.extend(self.deferred)
                self.deferred.clear()
            elif isinstance(page, str):
                self._open(page)
        if name == "query_next_actions":
            self.active.update(self.allowed & {"advance_solver_node"})

    def node_hint(self):
        """Teach the compact action encoding once per model call, only alongside solver tools."""
        if not {_GUIDE, "query_spot_solution"} <= self.active:
            return ""
        return (
            "Use the offered tools for lookups. If a solver operation is missing, call get_coaching_guide "
            "for its workflow. Preserve confirmed spots including mode_id. For a new 8-seat MTT chip EV "
            "spot supply only known keys, "
            'e.g. {"effective_bb":20,"first_in_position":"CO"} when unopened. '
            'With actions instead use separate fields, e.g. {"effective_bb":30,'
            '"preflop_actions":"F-F-F-F-F-R2-F-C","board":"AsKd2h","flop_actions":"X"}. '
            "Each action field uses dash-separated F/C/X/R2/RAI codes, no seats. "
            "Never invent actions, dummy zeros, stacks or defaults. Ask if needed."
        )

    def visible(self):
        guide = (
            "Missing a solver tool? Pass a workflow to enable its tools next round. "
            "Use evidence for grading, completed_hand to analyze or validate, decision_research for "
            "EV or range breakdowns, board_comparison for reports, native_table_and_tournament "
            "for tree search. Omit workflow to list all."
        )
        if self.deferred:
            guide += " Overview also opens your available history and training tools."
        return self.session + [
            dict(tool, description=guide, parameters=guide_schema()) if tool["name"] == _GUIDE else tool
            for tool in self.tools if tool["name"] in self.active
        ]
