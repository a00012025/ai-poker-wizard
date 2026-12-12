# src/poker_session.py
"""Poker session orchestration with OpenAI parsing and coaching.

Flow: user message → OpenAI parse → deterministic GTO analysis → GPT-6.3 coach
Follow-ups: evidence plan → bounded tool calls → verified GPT-6.3 explanation
"""

import asyncio
import contextvars
import json
import logging
import os
import re
import sys
import time
import uuid
from copy import deepcopy
from pathlib import Path
from types import SimpleNamespace
from typing import Any, Callable, Dict, List

# Per-request correlation ID. Set at each entry point (send_message /
# send_image_message); ContextVar auto-propagates through asyncio tasks so
# every log line, tool call, and fire-and-forget task within the same request
# carries the same id — even under concurrent traffic.
request_id_var: contextvars.ContextVar[str] = contextvars.ContextVar(
    "request_id", default="-"
)


class _DeterministicCoachFallback(str):
    """Marks safe local prose so the verifier does not retry a failed provider."""


def new_request_id() -> str:
    """Generate a short request id (8 hex chars)."""
    return uuid.uuid4().hex[:8]


class _RequestIdFilter(logging.Filter):
    """Inject request_id from ContextVar onto every log record."""

    def filter(self, record: logging.LogRecord) -> bool:
        record.request_id = request_id_var.get()
        return True


_PROJECT_ROOT = Path(__file__).resolve().parent.parent
_LOG_DIR = _PROJECT_ROOT / "logs"
_FOLLOWUP_TIMEOUT_SECONDS = 180

from coach_prompts import (
    PARSE_PROMPT,
    IMAGE_PARSE_PROMPT,
    HERO_HAND_ONLY_PROMPT,
    COACH_SYSTEM,
    INITIAL_COACH_SYSTEM,
    _normalize_terms,
)
from card_display import cards_to_emoji
from coach_teaching import (
    audit_draft as audit_teaching_draft,
    render_fallback as render_teaching_fallback,
)
from coach_evidence import (
    display_exact_cards,
    normalize_emoji_cards,
)
from coach_runtime import ChatWorkflow, WorkflowDeps, hand_tool_args
from coach_tools import coach_tool_specs
from solver_tree_policy import UnsupportedSolutionSize, supports_single_size, validate_solution_size
from src import coach_context, coach_mcp, coach_data_tools, hand_parsing, icm_range, image_hand_rules, solver_queries
from src.openai_parse_provider import OpenAIParseProvider, is_retryable_provider_error


class PokerSession:
    def __init__(self, db=None):
        openai_key = os.getenv("OPENAI_API_KEY")
        if not openai_key:
            raise ValueError("OPENAI_API_KEY 環境變數未設定")

        self.client = OpenAIParseProvider()
        self.parse_model = os.getenv("OPENAI_PARSE_MODEL", "gpt-6.1-terra")
        self.parse_reasoning = os.getenv("OPENAI_PARSE_REASONING_EFFORT", "medium")
        self.image_parse_model = os.getenv(
            "OPENAI_IMAGE_PARSE_MODEL", "gpt-6.2-sol"
        )
        self.image_parse_reasoning = os.getenv(
            "OPENAI_IMAGE_PARSE_REASONING_EFFORT", "medium"
        )
        self.coach_narrator_model = os.getenv("OPENAI_COACH_MODEL", "gpt-6.3-astra")
        self.coach_narrator_reasoning = os.getenv("OPENAI_COACH_REASONING_EFFORT", "medium")
        self.coach_narrator_max_output_tokens = int(os.getenv("OPENAI_COACH_MAX_OUTPUT_TOKENS", "6000"))
        self.coach_max_tool_calls = int(os.getenv("OPENAI_COACH_MAX_TOOL_CALLS", "4"))
        self.coach_max_evidence_rounds = int(os.getenv("OPENAI_COACH_MAX_EVIDENCE_ROUNDS", "2"))
        from openai import AsyncOpenAI

        self._openai_coach_client = AsyncOpenAI(api_key=openai_key)
        self.max_turns = "N/A"  # for bot.py compat
        self.histories: Dict[int, List[Any]] = {}
        self.hand_contexts: Dict[int, dict] = {}
        self.pending_images: Dict[int, list] = {}  # chat_id → [(bytes, title)]
        # Last hand_id analyzed per chat — used to correlate follow-up
        # tool calls back to the hand they're asking about.
        self.last_hand_ids: Dict[int, str] = {}
        self.db = db

        # Logging. File + stdout, both carry request_id from ContextVar.
        _LOG_DIR.mkdir(exist_ok=True)
        self._logger = logging.getLogger("poker_session")
        if not self._logger.handlers:
            fmt = logging.Formatter(
                "%(asctime)s [%(levelname)s] [req=%(request_id)s] %(message)s"
            )
            req_filter = _RequestIdFilter()

            file_handler = logging.FileHandler(
                _LOG_DIR / "poker_session.log", encoding="utf-8"
            )
            file_handler.setFormatter(fmt)
            file_handler.addFilter(req_filter)
            self._logger.addHandler(file_handler)

            # Mirror to stdout so `docker logs` shows tool calls without
            # shelling into the container.
            stream_handler = logging.StreamHandler(sys.stdout)
            stream_handler.setFormatter(fmt)
            stream_handler.addFilter(req_filter)
            self._logger.addHandler(stream_handler)

            self._logger.setLevel(logging.DEBUG)
            # Don't propagate to root (avoid duplicate lines via bot.py's handler)
            self._logger.propagate = False

    @staticmethod
    def _accumulate_usage(acc: dict, response):
        """Record each API call, even if the provider omits usage."""
        usage = getattr(response, "usage", None)
        input_detail = getattr(usage, "input_tokens_details", None)
        output_detail = getattr(usage, "output_tokens_details", None)
        for key, value in (
            ("prompt_tokens", getattr(usage, "input_tokens", 0)),
            ("completion_tokens", getattr(usage, "output_tokens", 0)),
            ("cached_tokens", getattr(input_detail, "cached_tokens", 0)),
            ("thinking_tokens", getattr(output_detail, "reasoning_tokens", 0)),
            ("total_tokens", getattr(usage, "total_tokens", 0)),
            ("api_calls", 1),
        ):
            acc[key] = acc.get(key, 0) + (value or 0)

    async def _save_usage(
        self,
        chat_id: int,
        request_type: str,
        model: str,
        acc: dict,
        started_at: float,
    ):
        """Save accumulated token usage to DB."""
        if not self.db or not acc.get("api_calls"):
            return
        try:
            await self.db.log_token_usage(
                chat_id=chat_id,
                request_type=request_type,
                model=model,
                prompt_tokens=acc.get("prompt_tokens", 0),
                completion_tokens=acc.get("completion_tokens", 0),
                cached_tokens=acc.get("cached_tokens", 0),
                thinking_tokens=acc.get("thinking_tokens", 0),
                total_tokens=acc.get("total_tokens", 0),
                api_calls=acc.get("api_calls", 0),
                latency_ms=int((time.time() - started_at) * 1000),
            )
        except Exception as e:
            self._logger.warning(f"[chat={chat_id}] Failed to log token usage: {e}")

    def _setup_user_token(self, user_id: int | None, refresh_token: str | None):
        """Set thread-local GTO token if user has one."""
        if user_id and refresh_token:
            from gto_credentials import get_user_credentials
            from gto_api import set_user_token

            credentials = get_user_credentials(user_id, fallback_refresh=refresh_token)
            set_user_token(
                credentials.access_token,
                credentials.client_id,
                user_id,
            )

    @staticmethod
    def _clear_user_token():
        """Clear thread-local GTO token."""
        from gto_api import clear_user_token

        clear_user_token()

    async def _ensure_hand_context(
        self, chat_id: int, user_id: int | None = None, refresh_token: str | None = None
    ) -> bool:
        """Rehydrate the in-memory follow-up context from the DB if missing.

        ``self.hand_contexts`` lives only in process memory, so a bot
        restart/deploy wipes every chat's "last analyzed hand".  A follow-up
        that arrives after such a restart then has no hand to reference and the
        coach replies "I need to know which hand" (H3515).

        When no context is cached for the chat, look up the most recent
        analysis snapshot, re-run ``analyze_hand_full`` to rebuild the full
        context (street states, hero spots, cached solutions) and cache it.
        Returns True if a context is available afterwards.

        Best-effort: needs the DB + the user's GTO token; any failure leaves
        the context empty (caller falls back to the existing no-context path).
        """
        if self.hand_contexts.get(chat_id) is not None:
            return True
        if not self.db or not refresh_token:
            return False
        try:
            last = await self.db.get_last_hand(chat_id)
        except Exception as e:
            self._logger.warning(f"[chat={chat_id}] get_last_hand failed: {e}")
            return False
        if not last:
            return False
        hand_json = last["hand"]
        hand_id = last.get("hand_id")
        try:
            context = await self.analyze_parsed_hand(
                chat_id, hand_json, user_id=user_id, refresh_token=refresh_token
            )
        except Exception as e:
            self._logger.warning(
                f"[chat={chat_id}] rehydrate analyze_hand_full failed "
                f"({hand_id}): {e}"
            )
            return False
        if hand_id:
            context["hand_id"] = self.last_hand_ids[chat_id] = hand_id
        self._logger.info(
            f"[chat={chat_id}] Rehydrated hand context from DB "
            f"({hand_id}) after missing in-memory state"
        )
        return True

    async def analyze_parsed_hand(
        self,
        chat_id: int,
        hand: dict,
        *,
        user_id: int | None = None,
        refresh_token: str | None = None,
    ) -> dict:
        """Run deterministic solver analysis behind the per-user auth boundary."""

        def analyze():
            self._setup_user_token(user_id, refresh_token)
            try:
                from analyze_hand import analyze_hand_full

                # Keep the physical seats and played sizes for a later tree switch.
                context = analyze_hand_full(deepcopy(hand))
                context["original_hand"] = hand
                try:
                    from gto_api import get_spot_solution

                    coach_context.teaching_digest(
                        context, response_loader=lambda params: get_spot_solution(**params),
                    )
                except Exception as exc:
                    self._logger.warning("Teaching response evidence unavailable: %s", exc)
                return context
            finally:
                self._clear_user_token()

        context = await asyncio.to_thread(analyze)
        self.hand_contexts[chat_id] = context
        self.pending_images.pop(chat_id, None)
        return context

    async def coach_parsed_hand(
        self,
        chat_id: int,
        context: dict,
        *,
        hand_description: str,
        user_text: str,
        source_instruction: str,
        on_status=None,
        user_id: int | None = None,
        refresh_token: str | None = None,
        usage_acc: dict | None = None,
        disable_tools: bool = False,
    ) -> str:
        answer = await self._evidence_workflow().coach_hand(
            chat_id,
            context,
            hand_description=hand_description,
            user_text=user_text,
            source_instruction=source_instruction,
            on_status=on_status,
            user_id=user_id,
            refresh_token=refresh_token,
            usage_acc=usage_acc,
            disable_tools=disable_tools,
        )
        hand = context.get("original_hand") or context.get("hand") or {}
        if answer and context.get("solution_size") and supports_single_size(hand):
            note = context.get("single_stack_note")
            if note and note not in answer:
                answer = f"{note}\n\n{answer}"
            return f"{context['solution_size'].title()} Size\n\n{answer}"
        return answer

    async def _save_snapshot(
        self,
        hand_id: str,
        chat_id: int,
        source_type: str,
        user_input: str | None,
        image_data: bytes | None,
        parsed_json: dict,
        context: dict,
        *,
        classifier_conf: float | None = None,
    ):
        """Fire-and-forget: save analysis snapshot to DB."""
        if not self.db or not hand_id:
            return
        try:
            await self.db.save_snapshot(
                hand_id=hand_id,
                chat_id=chat_id,
                source_type=source_type,
                user_input=user_input[:2000] if user_input else None,
                image_data=image_data,
                parsed_json=parsed_json,
                gto_text=context.get("text", ""),
                gto_compact=context.get("text_compact"),
                classifier_conf=classifier_conf,
            )
        except Exception as e:
            self._logger.warning(f"[chat={chat_id}] Failed to save snapshot: {e}")

    async def _update_snapshot_coaching(
        self, hand_id: str, chat_id: int, coaching_text: str
    ):
        """Fire-and-forget: update coaching text in snapshot."""
        if not self.db or not hand_id:
            return
        try:
            await self.db.update_snapshot_coaching(hand_id, coaching_text)
        except Exception as e:
            self._logger.warning(
                f"[chat={chat_id}] Failed to update snapshot coaching: {e}"
            )

    async def _cross_check_ocr_vs_vision(
        self,
        chat_id: int,
        image_bytes: bytes,
        mime_type: str,
        user_text: str,
        ocr_hand: dict,
        ocr_conf: float,
    ):
        """Medium-tier safety net: call OpenAI on the same image, compare
        hero/board cards, and log any disagreement as a labeled example for
        future classifier retraining. Fire-and-forget; never raises.

        The user-facing flow has already returned the OCR hand by the time
        this runs. We are not fixing this analysis — we are building the
        corpus that will fix the NEXT analysis after a retrain.
        """
        try:
            prompt_text = IMAGE_PARSE_PROMPT
            if user_text.strip():
                prompt_text += f"\n\n用戶留言：{user_text.strip()}"
            result = await self._read_image_json(
                image_bytes, mime_type, prompt_text, usage_acc=None, attempts=1,
            )
            vision_hand = result.get("hand")
            if not vision_hand:
                return
            hand_parsing.normalize_cards(vision_hand)
        except Exception as e:
            self._logger.warning(
                f"[chat={chat_id}] cross-check OpenAI call failed: {e}"
            )
            return

        disagreement = image_hand_rules.cards_disagreement(ocr_hand, vision_hand)
        if not disagreement:
            self._logger.info(f"[chat={chat_id}] cross-check OK (OCR==OpenAI)")
            return

        self._logger.info(
            f"[chat={chat_id}] cross-check DISAGREEMENT "
            f"(conf={ocr_conf:.2f}): {disagreement}"
        )
        if not self.db:
            return
        try:
            await self.db.log_classifier_disagreement(
                chat_id=chat_id,
                ocr_hand=ocr_hand,
                vision_hand=vision_hand,
                ocr_conf=ocr_conf,
                diff=disagreement,
            )
        except Exception as e:
            self._logger.warning(
                f"[chat={chat_id}] Failed to log classifier disagreement: {e}"
            )

    async def _vision_hero_hand_only(
        self,
        chat_id: int,
        image_bytes: bytes,
        mime_type: str,
        ocr_hand: dict,
        hints: dict | None = None,
        usage_acc: dict | None = None,
    ) -> str | None:
        """Cards-only OpenAI call: returns hero_hand string or None.

        Used when OCR's structural fields (position, stacks, actions) look
        reliable but the card classifier's hero prediction was below
        threshold. Avoids the full IMAGE_PARSE_PROMPT, so OpenAI cannot
        override OCR's hero_position / stacks / actions.
        """
        prompt_text = HERO_HAND_ONLY_PROMPT
        ctx = {
            "hero_position": ocr_hand.get("hero_position"),
            "players_at_table": ocr_hand.get("players_at_table"),
        }
        prompt_text += (
            f"\n\nOCR 已確定的上下文（請僅作為定位 hero 的參考，不要重新判斷）："
            f"{json.dumps(ctx, ensure_ascii=False)}"
        )
        if hints and hints.get("hero_card_suits"):
            suits = hints["hero_card_suits"]
            prompt_text += (
                f"\n\nCardCNN suit 分類器對 hero 兩張牌花色高信心，"
                f"由左至右為 {suits}（hero_hand 須以 rank 大者排前）。"
            )

        hero_image_bytes, hero_mime_type = image_hand_rules.hero_cards_image_for_micro_read(
            image_bytes, fallback_mime_type=mime_type
        )

        result = await self._read_image_json(
            hero_image_bytes, hero_mime_type, prompt_text, usage_acc=usage_acc, timeout=180,
        )
        cards = result.get("hero_hand")
        if isinstance(cards, str) and re.fullmatch(r"(?:[2-9TJQKA][cdhs]){2}", cards):
            return cards
        return None

    async def _read_image_json(self, image, mime, prompt, *, usage_acc, timeout=300, attempts=3):
        for attempt in range(attempts):
            try:
                response = await asyncio.wait_for(
                    self.client.generate_image(
                        image, mime, prompt, model=self.image_parse_model,
                        reasoning_effort=self.image_parse_reasoning,
                    ),
                    timeout=timeout,
                )
                break
            except Exception as exc:
                if attempt + 1 == attempts or not is_retryable_provider_error(exc):
                    raise
                self._logger.warning("Retrying image parse: %s", exc)
                await asyncio.sleep(2**attempt)
        if usage_acc is not None:
            self._accumulate_usage(usage_acc, response)
        text = response.output_text or ""
        match = re.search(r"```json\s*(.*?)\s*```", text, re.DOTALL)
        try:
            result = json.loads(match.group(1) if match else text)
            return result if isinstance(result, dict) else {}
        except json.JSONDecodeError as exc:
            self._logger.warning("Invalid image JSON: %s", exc)
            return {}

    @staticmethod
    def _hard_validation_stop_message(context: dict) -> str | None:
        """Return the exact user-facing reason a parsed hand cannot be coached."""
        validation = context.get("validation") or {}
        if not validation.get("hard"):
            return None
        warning = str(validation.get("user_warning") or "").strip()
        if warning:
            return warning
        messages = [
            str(issue.get("message") or "").strip().rstrip("。")
            for issue in validation.get("hard") or []
            if issue.get("message")
        ]
        detail = "；".join(messages[:2]) or "解析結果違反撲克規則"
        return (
            f"⚠️ 這手牌無法可靠分析：{detail}。"
            "請修正後重傳截圖或用文字描述；修正前不提供 GTO 判定。"
        )

    async def extract_deviations(
        self, chat_id: int, hand_id: str | None, hand_json: dict, context: dict
    ):
        """Fire-and-forget deviation capture — delegates to
        scripts/deviation_extract.extract_deviations (god-file split)."""
        if context.get("solution_size") == "single":
            return
        from deviation_extract import extract_deviations

        await extract_deviations(
            self.db, self._logger, chat_id, hand_id, hand_json, context
        )

    async def _send_gto_summary(self, chat_id, hand_id, context, callback, started_at):
        """A failed early card must not interrupt the coaching reply."""
        summary = context.get("text_compact", context["text"])
        if hand_id:
            summary = f"📋 `{hand_id}`\n\n{summary}"
        try:
            result = callback(summary)
            if asyncio.iscoroutine(result):
                await result
            self._logger.info(
                f"[chat={chat_id}] GTO summary sent at {time.time() - started_at:.1f}s"
            )
        except Exception:
            self._logger.warning(f"[chat={chat_id}] Failed to send GTO summary (non-fatal)")

    def _coaching_reply(self, chat_id, hand_id, context, result, note="") -> str:
        """Persist just the coaching, then add Telegram-only details."""
        prefix = f"📋 `{hand_id}`\n\n" if hand_id else ""
        asyncio.create_task(
            self._update_snapshot_coaching(hand_id, chat_id, result.removeprefix(prefix))
        )
        warning = (context.get("validation") or {}).get("user_warning")
        return prefix + result + note + (f"\n\n{warning}" if warning else "")

    async def send_message(
        self,
        chat_id: int,
        user_text: str,
        on_status: Callable[[str], Any] | None = None,
        user_id: int | None = None,
        refresh_token: str | None = None,
        send_gto_callback: Callable[[str], Any] | None = None,
        force_followup: bool = False,
    ) -> str:
        """Parse a new hand or continue the conversation. Button intent is authoritative."""
        request_id_var.set(new_request_id())
        t0 = time.time()
        self._logger.info(f"[chat={chat_id}] User: {user_text[:300]}")
        usage_acc = {}
        solution_size = hand_parsing.requested_solution_size(user_text)

        async def _status(msg: str):
            if on_status:
                r = on_status(msg)
                if asyncio.iscoroutine(r):
                    await r

        async def _answer_followup() -> str:
            if chat_id not in self.hand_contexts:
                await self._ensure_hand_context(chat_id, user_id, refresh_token)
            if solution_size:
                return await _replay(solution_size)
            await _status("查詢中...")
            result = await self._run_followup_chat(
                chat_id,
                user_text,
                on_status=on_status,
                user_id=user_id,
                refresh_token=refresh_token,
                usage_acc=usage_acc,
            )
            elapsed = time.time() - t0
            self._logger.info(f"[chat={chat_id}] Chat response in {elapsed:.1f}s")
            await self._save_usage(chat_id, "follow_up", self.coach_narrator_model, usage_acc, t0)
            return result

        async def _replay(mode: str) -> str:
            """Re-solve the original hand without replacing its stored grade or snapshot."""
            ctx = self.hand_contexts.get(chat_id)
            if not ctx:
                return "請先傳送一手要分析的手牌。"
            if not refresh_token:
                return "請先使用 /settoken 綁定你的 GTO Wizard 帳號。"
            hand = dict(ctx.get("original_hand") or ctx["hand"])
            if mode == "icm":
                await _status("切換到 ICM 決賽桌模式，重新查詢 GTO 策略...")
                hand.update(tournament_type="icm", phase="FT", solution_size="multi")
                instruction = "切換到 ICM 決賽桌模式重新分析，並與之前的 Chip EV 分析比較。"
            else:
                await _status(f"重新查詢 {mode.title()} Size...")
                hand["solution_size"] = mode
                instruction = f"請只依本次 {mode.title()} Size 的求解結果重新分析這手。"
            context = await self.analyze_parsed_hand(
                chat_id, hand, user_id=user_id, refresh_token=refresh_token,
            )
            if hand_id := ctx.get("hand_id"):
                context["hand_id"] = hand_id
            if stop := self._hard_validation_stop_message(context):
                self.hand_contexts[chat_id] = ctx
                return stop
            if send_gto_callback and not context.get("no_hero_hand"):
                await self._send_gto_summary(chat_id, hand_id, context, send_gto_callback, t0)
            result = await self.coach_parsed_hand(
                chat_id, context, hand_description=self._image_description(hand), user_text=user_text,
                source_instruction=instruction, on_status=on_status, user_id=user_id,
                refresh_token=refresh_token, usage_acc=usage_acc,
            )
            await self._save_usage(chat_id, "hand_analysis", "openai", usage_acc, t0)
            return result

        try:
            if force_followup or (solution_size and not hand_parsing.text_looks_like_hand(user_text)):
                return await _answer_followup()

            ctx = self.hand_contexts.get(chat_id)
            switches = ("決賽桌分析", "ft分析", "用icm", "切換決賽桌", "final table分析")
            if ctx and not ctx.get("is_icm") and any(kw in user_text.lower() for kw in switches):
                return await _replay("icm")

            # Restore context before the parser can misclassify a follow-up after restart.
            if chat_id not in self.hand_contexts and not hand_parsing.text_looks_like_hand(user_text):
                await self._ensure_hand_context(chat_id, user_id, refresh_token)

            await _status("解析手牌中...")
            hand_json = await asyncio.wait_for(
                self._parse_hand(chat_id, user_text, usage_acc=usage_acc),
                timeout=60,
            )
            if hand_json:
                hand_json = await self._reparse_if_rules_invalid(
                    chat_id, user_text, hand_json, usage_acc
                )
            if not hand_json:
                # H3815. A follow-up containing a combo and action can look like a hand.
                return await _answer_followup()

            return await self._analyze_and_reply(
                chat_id, hand_json, user_text, user_id=user_id, refresh_token=refresh_token,
                status=_status, on_status=on_status, send_gto_callback=send_gto_callback,
                usage_acc=usage_acc, started_at=t0,
            )

        except UnsupportedSolutionSize as exc:
            return str(exc)
        except asyncio.TimeoutError:
            self._logger.error(f"[chat={chat_id}] Model API timeout")
            await self._save_usage(chat_id, "error", "openai", usage_acc, t0)
            raise RuntimeError("OpenAI API 回應超時，請稍後再試。")
        except Exception as e:
            self._logger.error(f"[chat={chat_id}] Error: {e}", exc_info=True)
            await self._save_usage(chat_id, "error", "openai", usage_acc, t0)
            raise

    async def send_image_message(
        self,
        chat_id: int,
        image_bytes: bytes,
        mime_type: str = "image/jpeg",
        user_text: str = "",
        status_callback=None,
        send_gto_callback=None,
        user_id: int | None = None,
        refresh_token: str | None = None,
    ) -> str:
        """Parse a screenshot or route its caption to the follow-up coach."""
        request_id_var.set(new_request_id())
        t0 = time.time()
        self._logger.info(
            f"[chat={chat_id}] Image message ({len(image_bytes)} bytes), "
            f"caption: {user_text[:200]}"
        )
        usage_acc = {}

        async def _update_status(text: str):
            if status_callback:
                try:
                    await status_callback(text)
                except Exception:
                    pass

        try:
            await _update_status("🔍 正在辨識截圖中的手牌...")
            hand_json = await self._parse_hand_from_image(
                chat_id,
                image_bytes,
                mime_type,
                user_text=user_text,
                usage_acc=usage_acc,
            )
            if hand_json:
                return await self._analyze_and_reply(
                    chat_id, hand_json, user_text, image_bytes=image_bytes,
                    user_id=user_id, refresh_token=refresh_token,
                    status=_update_status, send_gto_callback=send_gto_callback,
                    usage_acc=usage_acc, started_at=t0,
                )

            result = "無法從截圖中辨識出撲克手牌。請確認截圖是手牌回放畫面（包含底部動作面板）。"
            if user_text.strip():
                result = await self._chat(
                    chat_id, user_text, user_id=user_id, refresh_token=refresh_token, usage_acc=usage_acc,
                )
            await self._save_usage(chat_id, "image_analysis", self.image_parse_model, usage_acc, t0)
            return result

        except asyncio.TimeoutError:
            self._logger.error(f"[chat={chat_id}] Image OpenAI API timeout")
            await self._save_usage(chat_id, "image_analysis", "openai", usage_acc, t0)
            raise RuntimeError("OpenAI API 回應超時，請稍後再試。")
        except Exception as e:
            self._logger.error(f"[chat={chat_id}] Image error: {e}", exc_info=True)
            await self._save_usage(chat_id, "image_analysis", "openai", usage_acc, t0)
            raise

    async def _analyze_and_reply(
        self, chat_id, hand, user_text, *, user_id, refresh_token, status, send_gto_callback,
        usage_acc, started_at, image_bytes=None, on_status=None,
    ) -> str:
        """Persist a parsed hand, then publish only validated solver and coaching results."""
        image = image_bytes is not None
        hand = hand_parsing.new_review_hand(hand, user_text, auto=not image)
        try:
            validate_solution_size(hand, hand.get("solution_size", "multi"))
        except UnsupportedSolutionSize as exc:
            return str(exc)
        source = "image" if image else "text"
        user_input = user_text or ("[screenshot]" if image else "")
        possible_ft = hand.pop("possible_ft", False) if image else False
        confidence = hand.pop("__ocr_conf__", None) if image else None
        hand_id = None
        if self.db:
            try:
                hand_id = await self.db.save_hand_returning_id(
                    chat_id, hand, source_type=source, user_input=user_input[:2000],
                )
            except Exception as exc:
                self._logger.warning("[chat=%s] Failed to save %s hand: %s", chat_id, source, exc)

        if image:
            depth = hand.get("effective_bb")
            stack = f"({depth:.0f}bb)" if depth else ""
            await status(
                f"📊 辨識完成：{hand['hero_position']} {cards_to_emoji(hand['hero_hand'])} "
                f"{stack}，正在查詢 GTO 策略..."
            )
        if not refresh_token:
            return "請先使用 /settoken 綁定你的 GTO Wizard 帳號。"
        if not image:
            await status("查詢 GTO 策略中...")
        context = await self.analyze_parsed_hand(
            chat_id, hand, user_id=user_id, refresh_token=refresh_token,
        )
        if hand_id:
            context["hand_id"] = self.last_hand_ids[chat_id] = hand_id
        asyncio.create_task(self._save_snapshot(
            hand_id, chat_id, source, user_input, image_bytes, hand, context,
            classifier_conf=confidence,
        ))

        stop = self._hard_validation_stop_message(context)
        if stop:
            self.hand_contexts.pop(chat_id, None)
            asyncio.create_task(self._update_snapshot_coaching(hand_id, chat_id, stop))
            reply = f"📋 `{hand_id}`\n\n{stop}" if hand_id else stop
        else:
            asyncio.create_task(self.extract_deviations(chat_id, hand_id, hand, context))
            range_only = not image and context.get("no_hero_hand")
            if send_gto_callback and not range_only:
                await self._send_gto_summary(chat_id, hand_id, context, send_gto_callback, started_at)
            if range_only and context.get("is_icm") and not hand.get("streets"):
                # Keep the user's seat order and exact stack approximation visible.
                result = icm_range.format_icm_range_coach_response(context, context["text"])
                context["followup_questions"] = icm_range.build_icm_range_followups(context)
            else:
                if not image:
                    await status("分析回覆中...")
                result = await self.coach_parsed_hand(
                    chat_id, context,
                    hand_description=self._image_description(hand) if image else user_text,
                    user_text=(user_text.strip() or "請分析這手牌") if image else user_text,
                    source_instruction="用戶上傳了撲克截圖，請使用已解析的穩定手牌資料。" if image else "",
                    on_status=on_status, user_id=user_id, refresh_token=refresh_token,
                    usage_acc=usage_acc,
                )
            note = ""
            if possible_ft and hand.get("tournament_type") != "icm":
                note = (
                    "\n\n💡 這看起來可能是決賽桌場景。"
                    "如果是的話，回覆「決賽桌分析」即可切換到 ICM 模式重新分析。"
                )
            reply = self._coaching_reply(chat_id, hand_id, context, result, note)

        await self._save_usage(
            chat_id, "image_analysis" if image else "hand_analysis", "openai", usage_acc, started_at,
        )
        return reply

    @staticmethod
    def _image_description(hand_json: dict) -> str:
        eff_bb = hand_json.get("effective_bb")
        eff_str = f"({eff_bb:.0f}bb)" if eff_bb else ""
        hand_desc = (
            f"Hero {hand_json['hero_position']}"
            f"{'' if hand_json.get('no_hero_hand') else ' ' + cards_to_emoji(hand_json['hero_hand'])} "
            f"{eff_str}\n"
            f"Preflop: {hand_json['preflop_actions']}"
        )
        if hand_json.get("streets"):
            for s in hand_json["streets"]:
                board = s.get("board", s.get("card", ""))
                acts = " ".join(
                    f"{a['position']}:{a['action']}" for a in s["actions"]
                )
                hand_desc += f"\n{cards_to_emoji(board)} → {acts}"
        return hand_desc

    async def _parse_hand_from_image(
        self,
        chat_id: int,
        image_bytes: bytes,
        mime_type: str = "image/jpeg",
        user_text: str = "",
        usage_acc: dict | None = None,
    ) -> dict | None:
        from functools import partial
        from src.image_hand_reader import parse_screenshot

        return await parse_screenshot(
            chat_id, image_bytes, user_text,
            read_cards=partial(
                self._vision_hero_hand_only, chat_id, image_bytes, mime_type, usage_acc=usage_acc,
            ),
            read_full=partial(self._read_image_json, image_bytes, mime_type, usage_acc=usage_acc),
            cross_check=partial(
                self._cross_check_ocr_vs_vision, chat_id, image_bytes, mime_type, user_text,
            ),
            logger=self._logger,
        )

    async def _parse_hand(
        self,
        chat_id: int,
        user_text: str,
        usage_acc: dict | None = None,
        feedback_hint: str = "",
    ) -> dict | None:
        """Parse user's natural language into hand JSON. Uses Flash for speed.

        ``feedback_hint`` (rules-validator Channel B) appends a precise
        correction note when re-parsing a hand whose first parse broke the rules.
        """
        structured_icm = hand_parsing.parse_structured_icm_range_query(user_text)
        if structured_icm and not feedback_hint:
            self._logger.info(
                f"[chat={chat_id}] Parsed structured ICM range query: "
                f"{json.dumps(structured_icm, ensure_ascii=False)}"
            )
            return structured_icm

        # If there's already a hand context and the text doesn't look like a new
        # hand description, skip parsing to prevent follow-up questions from being
        # hallucinated into fake hands by the LLM parser.
        if chat_id in self.hand_contexts and not hand_parsing.text_looks_like_hand(user_text):
            self._logger.debug(
                f"[chat={chat_id}] Skipping parse: existing context + "
                f"text doesn't look like a new hand"
            )
            return None

        prompt = f"{PARSE_PROMPT}\n\n用戶訊息：\n{user_text}"
        if feedback_hint:
            prompt += f"\n\n{feedback_hint}"
        self._logger.debug(f"[chat={chat_id}] Parse request: {user_text}")

        response = await asyncio.wait_for(
            self.client.generate_text(
                prompt,
                model=self.parse_model,
                reasoning_effort=self.parse_reasoning,
            ),
            timeout=60,
        )
        if usage_acc is not None:
            self._accumulate_usage(usage_acc, response)

        text = response.output_text or ""
        self._logger.debug(f"[chat={chat_id}] Parse response:\n{text}")

        json_match = re.search(r"```json\s*(.*?)\s*```", text, re.DOTALL)
        json_str = json_match.group(1) if json_match else text.strip()

        try:
            result = json.loads(json_str)
            hand = result.get("hand")
            if (
                hand
                and hand.get("hero_position")
                and (hand.get("preflop_events") or hand.get("preflop_actions"))
                and (hand.get("hero_hand") or hand.get("no_hero_hand"))
            ):
                repaired_hand = hand_parsing.repair_text_hero_hand_literal(hand, user_text)
                if repaired_hand:
                    self._logger.warning(
                        f"[chat={chat_id}] Restored explicit Hero hand "
                        f"from source text: {repaired_hand}"
                    )
                # Text Flash extracts ordered action tokens; actor ownership is
                # always assigned by poker order in deterministic code.  Ignore
                # any legacy model-provided position labels.
                hand_parsing.normalize_text_action_tokens(hand, user_text)
                streets = hand.get("streets") or []
                last_actions = (streets[-1].get("actions") or []) if streets else []
                # H3882. The c in "c bet strategy" is not a call at an unopened street.
                if (
                    re.search(r"\bc[\s-]?bet\s+(?:strategy|range)\b", user_text, re.I)
                    and len(last_actions) == 1
                    and last_actions[0].get("position") == hand.get("hero_position")
                    and last_actions[0].get("action") == "C"
                ):
                    streets[-1]["actions"] = []
                    self._logger.info(
                        f"[chat={chat_id}] Interpreted c-bet strategy as a "
                        "street-root range query"
                    )
                if not hand.get("preflop_actions"):
                    return None
                hand_parsing.restore_text_stacks(hand, user_text)
                hand_parsing.fix_folded_players_guarded(hand, chat_id, self._logger)
                return hand
        except (json.JSONDecodeError, AttributeError) as e:
            self._logger.warning(
                f"[chat={chat_id}] JSON parse failed: {e}\nRaw: {json_str[:300]}"
            )

        return None

    async def _reparse_if_rules_invalid(
        self, chat_id: int, user_text: str, hand_json: dict, usage_acc: dict | None
    ) -> dict:
        """Rules-validator Channel B: one re-parse if the text parse breaks the rules.

        Feeds the precise violation (street + orphan-call/act-after-fold/...) back
        to OpenAI and re-reads the action order.  Keeps whichever parse the rules
        accept; falls back to the original if the retry doesn't improve.
        """
        try:
            from hand_validator import validate_hand, to_parser_feedback
        except Exception:
            return hand_json
        report = validate_hand(hand_json)
        if report.ok:
            return hand_json
        feedback = to_parser_feedback(report)
        self._logger.warning(
            f"[chat={chat_id}] Text parse broke poker rules, re-parsing once: "
            f"{[i.code for i in report.hard]}"
        )
        try:
            retry = await asyncio.wait_for(
                self._parse_hand(
                    chat_id, user_text, usage_acc=usage_acc, feedback_hint=feedback
                ),
                timeout=60,
            )
        except Exception as e:
            self._logger.warning(f"[chat={chat_id}] Channel-B re-parse failed: {e}")
            return hand_json
        if retry and validate_hand(retry).ok:
            self._logger.info(f"[chat={chat_id}] Channel-B re-parse fixed the hand")
            return retry
        return hand_json

    async def _run_followup_chat(self, chat_id: int, user_text: str, **kwargs) -> str:
        """Bound a complete follow-up, including every tool-call round.

        Individual model calls already time out, but a multi-round tool loop
        could otherwise hold a bot handler for many minutes.  Cancellation
        propagates into the active async request so the Telegram error path can
        remove the stale status message and accept the next update.
        """
        return await asyncio.wait_for(
            self._chat(chat_id, user_text, **kwargs),
            timeout=_FOLLOWUP_TIMEOUT_SECONDS,
        )

    async def _chat(
        self,
        chat_id: int,
        user_text: str,
        on_status: Callable[[str], Any] | None = None,
        user_id: int | None = None,
        refresh_token: str | None = None,
        usage_acc: dict | None = None,
    ) -> str:
        """Run a follow-up through the evidence-first OpenAI coach."""
        if getattr(self, "_openai_coach_client", None) is None:
            self._logger.error(
                "[chat=%s] OpenAI coach client is unavailable",
                chat_id,
            )
            return (
                "目前未設定 GPT 教練模型；我不會改用另一個模型猜測 "
                "range、頻率或 EV。"
            )
        self._logger.debug(
            "[chat=%s] Evidence-first follow-up (model=%s): %s",
            chat_id,
            self.coach_narrator_model,
            user_text[:300],
        )
        try:
            return await self._evidence_workflow().run(
                chat_id,
                user_text,
                on_status=on_status,
                user_id=user_id,
                refresh_token=refresh_token,
                usage_acc=usage_acc,
                request_id=request_id_var.get(),
                tool_specs=coach_tool_specs(bool(getattr(self, "db", None))),
            )
        except Exception as exc:
            self._logger.error(
                "[chat=%s] OpenAI evidence coach failed without unsafe model "
                "fallback: %s",
                chat_id,
                exc,
                exc_info=True,
            )
            return (
                "目前教練模型暫時無法完成查詢；我不會在沒有驗證資料時猜測 "
                "range、頻率或 EV，請稍後再試。"
            )

    @staticmethod
    def _content_text(content: Any) -> str:
        if isinstance(content, str):
            return content
        parts = getattr(content, "parts", None) or []
        return "\n".join(part.text for part in parts if getattr(part, "text", None))

    def _append_accepted_history(
        self, chat_id: int, user_text: str, answer: str
    ) -> None:
        """Persist only verified user-visible turns, never drafts/tool chatter."""
        if not hasattr(self, "histories"):
            self.histories = {}
        history = list(self.histories.get(chat_id, []))
        history.append(SimpleNamespace(
            role="user", parts=[SimpleNamespace(text=user_text)]
        ))
        history.append(SimpleNamespace(
            role="model", parts=[SimpleNamespace(text=answer)]
        ))
        self.histories[chat_id] = history[-20:]

    def history_checkpoint(self, chat_id: int) -> tuple[Any, ...]:
        """Snapshot accepted history before an adapter starts delivery."""
        return tuple(getattr(self, "histories", {}).get(chat_id, ()))

    def restore_history(self, chat_id: int, checkpoint: tuple[Any, ...]) -> None:
        """Discard a turn that never reached the user."""
        if not hasattr(self, "histories"):
            self.histories = {}
        if checkpoint:
            self.histories[chat_id] = list(checkpoint)
        else:
            self.histories.pop(chat_id, None)

    def _history_for_evidence(self, chat_id: int) -> str:
        rows = []
        for content in self.histories.get(chat_id, [])[-10:]:
            role = getattr(content, "role", "context")
            value = self._content_text(content).strip()
            if value:
                rows.append(f"{role}: {value[:1800]}")
        return "\n".join(rows) or "（沒有先前對話）"

    async def _openai_response(self, *, usage_acc: dict | None = None, **kwargs):
        client = getattr(self, "_openai_coach_client", None)
        if client is None:
            raise RuntimeError("OpenAI coach is not configured")
        last_error = None
        for attempt in range(3):
            try:
                response = await asyncio.wait_for(
                    client.responses.create(**kwargs),
                    timeout=120,
                )
                if usage_acc is not None and getattr(response, "usage", None) is not None:
                    self._accumulate_usage(usage_acc, response)
                return response
            except Exception as exc:
                last_error = exc
                if attempt == 2:
                    break
                await asyncio.sleep(2 * (attempt + 1))
        raise last_error or RuntimeError("OpenAI response failed")

    def _execute_query_coach_facts(
        self, chat_id: int, user_text: str, args: dict
    ) -> str:
        ctx = self.hand_contexts.get(chat_id)
        if not ctx:
            return "此對話沒有已分析手牌，無法定位 solver node。"
        import coach_facts

        facts = coach_facts.fetch_followup_facts(
            coach_facts.Ctx(
                question=user_text,
                hand_context=ctx,
                decision_index=args.get("decision_index"),
            ),
            str(args.get("intent") or ""),
            street=args.get("street"),
        )
        if not facts:
            return "這個問題在目前 action line 找不到可驗證的 solver 事實。"
        if facts.chart:
            self._queue_query_range_chart(chat_id, *facts.chart, raw_board=True)
        node_street = facts.node_street
        if node_street:
            ctx["_followup_node_street"] = node_street
        return facts.render()

    async def _execute_coach_tool(
        self,
        chat_id: int,
        user_text: str,
        name: str,
        args: dict,
        *,
        on_status=None,
        user_id: int | None = None,
        refresh_token: str | None = None,
    ) -> str:
        """Central execution boundary shared by every GPT coaching tool."""

        async def _status(message: str):
            if on_status:
                result = on_status(message)
                if asyncio.iscoroutine(result):
                    await result

        if name == "lookup_hand":
            await _status("查詢手牌歷史...")
            return await coach_data_tools.lookup_hand(self.db, chat_id, args)
        if name == "evaluate_hand":
            await _status("判斷牌型...")
            return await asyncio.to_thread(self._execute_evaluate_hand, chat_id, args)
        if name in ("get_training_plan", "get_progress"):
            await _status("查詢訓練數據...")
            return await coach_data_tools.query_training(self.db, chat_id, name, args)
        if name in ("query_ledger_summary", "query_ledger_hands"):
            await _status("查詢帳本...")
            return await coach_data_tools.query_ledger(self.db, name, args)

        street = args.get("street", "")
        position = args.get("position", "")
        desc = f"查詢 {position} {street}".strip() or "查詢 solver"
        await _status(desc + "...")

        def _run_solver_tool():
            self._setup_user_token(user_id, refresh_token)
            try:
                if name == "query_coach_facts":
                    return self._execute_query_coach_facts(chat_id, user_text, args)
                if name == "query_next_actions":
                    return solver_queries.query_next_actions(self.hand_contexts.get(chat_id), args)
                if name == "query_gto":
                    return solver_queries.query_gto(
                        self.hand_contexts.get(chat_id), args,
                        queue_chart=lambda sol, pos: self._queue_query_range_chart(chat_id, sol, pos),
                    )
                return f"未知工具：{name}"
            finally:
                self._clear_user_token()

        return await asyncio.to_thread(_run_solver_tool)

    @staticmethod
    def _tool_status(result: str) -> str:
        lowered = (result or "").lower()
        missing_markers = (
            "找不到",
            "沒有 solver",
            "沒有已分析",
            "無法定位",
            "無法查詢",
            "查詢失敗",
            "error",
            "no solution",
            "沒有可用資料",
        )
        return (
            "missing" if any(marker in lowered for marker in missing_markers) else "ok"
        )

    def _clear_followup_node_street(self, chat_id: int) -> None:
        context = self.hand_contexts.get(chat_id)
        if context is not None:
            context.pop("_followup_node_street", None)

    def _record_coach_tool_call(self, *, chat_id: int, **payload) -> None:
        db = getattr(self, "db", None)
        if not db:
            return
        asyncio.create_task(
            db.save_tool_call(
                chat_id=chat_id,
                hand_id=getattr(self, "last_hand_ids", {}).get(chat_id),
                **payload,
            )
        )

    def _evidence_workflow(self) -> ChatWorkflow:
        workflow = getattr(self, "_chat_workflow", None)
        if workflow is None:
            workflow = ChatWorkflow(
                WorkflowDeps(
                    get_hand_context=lambda chat_id: self.hand_contexts.get(chat_id),
                    clear_followup_node_street=self._clear_followup_node_street,
                    build_evidence_context=lambda chat_id: coach_context.compact_evidence(
                        self.hand_contexts.get(chat_id), getattr(self, "last_hand_ids", {}).get(chat_id, "unknown"),
                    ),
                    history_for_evidence=self._history_for_evidence,
                    evaluate_hand=self._execute_evaluate_hand,
                    execute_tool=self._execute_coach_tool,
                    model_response=self._openai_response,
                    mcp_tools=coach_mcp.coach_tools,
                    mcp_call=coach_mcp.call_tool,
                    accept_history=self._append_accepted_history,
                    record_tool_call=self._record_coach_tool_call,
                    tool_status=self._tool_status,
                    model=getattr(self, "coach_narrator_model", "gpt-6.3-astra"),
                    max_tool_calls=getattr(self, "coach_max_tool_calls", 4),
                    max_evidence_rounds=getattr(self, "coach_max_evidence_rounds", 2),
                    reasoning=getattr(self, "coach_narrator_reasoning", "medium"),
                    max_output_tokens=getattr(
                        self, "coach_narrator_max_output_tokens", 6000
                    ),
                    logger=getattr(self, "_logger", logging.getLogger(__name__)),
                    build_teaching_block=coach_context.initial_teaching_block,
                    generate_initial=self._verified_initial_coaching,
                    extract_followups=self.extract_followups,
                )
            )
            self._chat_workflow = workflow
        return workflow

    async def _call_openai_narrator(
        self, prompt: str, system: str, usage_acc: dict | None = None,
        *, user_id: int | None = None, evidence: list[str] | None = None,
        hand_context: dict | None = None,
    ) -> str:
        """Let the coach choose additional MCP evidence within this user's session."""
        tools = await coach_mcp.coach_tools(user_id) if user_id else []
        request = {"input": prompt}
        remaining = getattr(self, "coach_max_tool_calls", 4)
        rounds = getattr(self, "coach_max_evidence_rounds", 2)
        for step in range(rounds + 1):
            available = tools if step < rounds and remaining > 0 else []
            response = await self._openai_response(
                model=self.coach_narrator_model, instructions=system,
                text={"verbosity": "low"},
                reasoning={"effort": self.coach_narrator_reasoning},
                max_output_tokens=self.coach_narrator_max_output_tokens,
                usage_acc=usage_acc, **request,
                **({"tools": available} if available else {}),
            )
            calls = [item for item in getattr(response, "output", [])
                     if item.type == "function_call"]
            if not calls:
                return response.output_text or ""
            outputs = []
            for call in calls:
                result = '{"status":"unavailable"}'
                if remaining > 0 and any(t["name"] == call.name for t in available):
                    remaining -= 1
                    try:
                        args = json.loads(call.arguments)
                    except ValueError:
                        args = None
                    if isinstance(args, dict):
                        args = hand_tool_args(call.name, args, hand_context)
                        result = await coach_mcp.call_tool(user_id, call.name, args)
                        if evidence is not None:
                            evidence.append(result)
                outputs.append({"type": "function_call_output", "call_id": call.call_id,
                                "output": result})
            request = {"input": outputs, "previous_response_id": response.id}
        return ""

    async def _generate_initial_narrator(
        self,
        chat_id: int,
        prompt: str,
        *,
        digest: dict | None,
        on_status=None,
        user_id: int | None = None,
        refresh_token: str | None = None,
        usage_acc: dict | None = None,
        disable_tools: bool = False,
        system_override: str | None = None,
        evidence: list[str] | None = None,
    ) -> str:
        """Use GPT for coaching; degrade to deterministic facts, not another LLM."""
        if getattr(self, "_openai_coach_client", None) is not None:
            try:
                result = await self._call_openai_narrator(
                    prompt,
                    system_override
                    or (INITIAL_COACH_SYSTEM if digest else COACH_SYSTEM),
                    usage_acc,
                    **({"user_id": user_id, "evidence": evidence,
                        "hand_context": getattr(self, "hand_contexts", {}).get(chat_id)}
                       if user_id and not disable_tools else {}),
                )
                if result.strip():
                    result = display_exact_cards(_normalize_terms(result))
                    self._logger.debug(
                        "[chat=%s] Initial narrator response (model=%s, %s chars)",
                        chat_id,
                        self.coach_narrator_model,
                        len(result),
                    )
                    return result
            except Exception as exc:
                self._logger.warning(
                    "[chat=%s] OpenAI narrator failed; using deterministic fallback: %s",
                    chat_id,
                    exc,
                )
            if digest:
                try:
                    return _DeterministicCoachFallback(
                        render_teaching_fallback(digest)
                    )
                except Exception:
                    return _DeterministicCoachFallback(
                        "已有 solver 事實卡，但教練模型暫時無法完成解釋。"
                    )
            return (
                "目前教練模型暫時無法完成解釋；已有 solver 數據仍會保留，"
                "但我不會改用另一個模型猜測策略。"
            )
        if digest:
            try:
                return _DeterministicCoachFallback(render_teaching_fallback(digest))
            except Exception:
                return _DeterministicCoachFallback(
                    "已有 solver 事實卡，但教練模型目前未設定。"
                )
        return "目前未設定 GPT 教練模型，無法產生教練解釋。"

    async def _verified_initial_coaching(
        self,
        chat_id: int,
        coaching_prompt: str,
        context: dict,
        user_text: str,
        *,
        on_status=None,
        user_id: int | None = None,
        refresh_token: str | None = None,
        usage_acc: dict | None = None,
        disable_tools: bool = False,
    ) -> str:
        """Verify the coach against preloaded nodes and requested tool results."""
        digest = coach_context.teaching_digest(context)
        # Range queries already include solver data and have no played decision.
        nodes = [] if context.get("no_hero_hand") else coach_context.decision_evidence(context)
        narrator_system = INITIAL_COACH_SYSTEM if nodes or digest else COACH_SYSTEM
        if nodes:
            coaching_prompt += "\nparsed_hand=" + json.dumps(context.get("hand") or {}, ensure_ascii=False)
            coaching_prompt += "\n" + "\n".join(nodes)
        evidence = list(nodes)
        for attempt in range(3):
            try:
                if not hasattr(self, "histories"):
                    self.histories = {}
                history_before_draft = list(self.histories.get(chat_id, []))

                def accept(answer: str) -> str:
                    missing_caveats = [
                        caveat for caveat in (digest or {}).get("caveats", [])
                        if caveat and caveat not in answer
                    ]
                    if missing_caveats:
                        visible = "\n".join(
                            caveat if caveat.lstrip().startswith("⚠") else f"⚠ {caveat}"
                            for caveat in missing_caveats
                        ) + "\n\n" + answer
                        answer = (
                            _DeterministicCoachFallback(visible)
                            if isinstance(answer, _DeterministicCoachFallback)
                            else visible
                        )
                    self.histories[chat_id] = history_before_draft
                    self._append_accepted_history(chat_id, user_text, answer)
                    return answer

                draft = await self._generate_initial_narrator(
                    chat_id,
                    coaching_prompt,
                    digest=digest,
                    on_status=on_status,
                    user_id=user_id,
                    refresh_token=refresh_token,
                    usage_acc=usage_acc,
                    disable_tools=disable_tools,
                    system_override=narrator_system,
                    evidence=evidence,
                )
                if isinstance(draft, _DeterministicCoachFallback):
                    return accept(draft)
                if not digest:
                    return accept(draft)
                audit = audit_teaching_draft(
                    draft,
                    digest,
                    source_texts=[user_text, *evidence],
                )
                if audit.ok:
                    return accept(draft)
                self._logger.warning(
                    f"[chat={chat_id}] Initial coaching fact audit failed: "
                    f"{', '.join(audit.violations)}"
                )
                original_followups = [
                    line
                    for line in draft.splitlines()
                    if line.strip().startswith("FOLLOWUP:")
                ][:3]
                repair_prompt = (
                    f"{coaching_prompt}\n使用者原問題：{user_text}\n"
                    f"請重新解釋，修正缺乏證據的主張：{', '.join(audit.violations)}。\n"
                    + "\n".join(evidence[len(nodes):])
                )
                self.histories[chat_id] = history_before_draft
                repaired = await self._generate_initial_narrator(
                    chat_id,
                    repair_prompt,
                    digest=digest,
                    on_status=on_status,
                    user_id=user_id,
                    refresh_token=refresh_token,
                    usage_acc=usage_acc,
                    disable_tools=disable_tools,
                    system_override=narrator_system,
                    evidence=evidence,
                )
                repaired_audit = audit_teaching_draft(
                    repaired,
                    digest,
                    source_texts=[user_text, *evidence],
                )
                if repaired_audit.ok:
                    repaired_followups = [
                        line
                        for line in repaired.splitlines()
                        if line.strip().startswith("FOLLOWUP:")
                    ]
                    if original_followups and not repaired_followups:
                        repaired += "\n\n" + "\n".join(original_followups)
                    return accept(repaired)
                self._logger.warning(
                    f"[chat={chat_id}] Repaired coaching fact audit failed: "
                    f"{', '.join(repaired_audit.violations)}"
                )
                fallback = render_teaching_fallback(digest)
                followups = [
                    line
                    for line in repaired.splitlines()
                    if line.strip().startswith("FOLLOWUP:")
                ][:3] or original_followups
                if followups:
                    fallback += "\n\n" + "\n".join(followups)
                return accept(fallback)
            except Exception as e:
                if attempt == 2 or not is_retryable_provider_error(e):
                    raise
                self._logger.warning(
                    f"[chat={chat_id}] Coaching retry {attempt+1}/3: {e}"
                )
                await asyncio.sleep(2 * (attempt + 1))
        raise RuntimeError("initial coaching failed without a result")

    def _execute_evaluate_hand(self, chat_id: int, args: dict) -> str:
        """Execute evaluate_hand tool call. Returns deterministic hand type."""
        from hand_eval import evaluate as eval_hand

        hand = args.get("hand", "")
        board = args.get("board", "")

        # Auto-fill board from cached context if not provided
        if not board:
            ctx = self.hand_contexts.get(chat_id)
            if ctx:
                for street in ("river", "turn", "flop"):
                    if street in ctx.get("street_states", {}):
                        board = ctx["street_states"][street].get("board", "")
                        if board:
                            break

        if not board:
            return "無法判斷牌型：沒有指定牌面，且當前沒有手牌 context。請提供 board 參數。"

        try:
            result = eval_hand(hand, board)
        except (ValueError, KeyError) as e:
            return f"無法判斷牌型：{e}。請確認 hand 格式（如 AKo, Th8c）。"
        return (
            f"{cards_to_emoji(hand)} 在 {cards_to_emoji(board)}: {result['full_label']}"
        )

    def _queue_query_range_chart(
        self, chat_id: int, solution: dict, position: str, *, raw_board=False
    ) -> None:
        """Queue the query_gto range grid for cached and freshly fetched nodes."""
        try:
            from range_image import generate_range_grid

            game = solution.get("game", {})
            st = game.get("current_street", {}).get("type", "").capitalize()
            board = game.get("board", "")
            title = f"{position} {st}"
            if raw_board:
                title = title.strip()
            if board:
                title += f" | {board if raw_board else cards_to_emoji(board)}"
            caption = f"📊 {title}"
            if any(
                existing_caption == caption
                for _, existing_caption in self.pending_images.get(chat_id, [])
            ):
                return
            img = generate_range_grid(solution, position, title=title)
            self.pending_images.setdefault(chat_id, []).append((img, caption))
        except Exception as exc:
            self._logger.warning(
                f"[chat={chat_id}] Failed to render {position} range chart: {exc}"
            )

    @staticmethod
    def _followup_is_pipeline_answerable(question: str) -> bool:
        """Reject generated buttons whose required solver inputs are absent."""
        q = question or ""
        ql = q.lower()
        action_terms = re.findall(
            r"call|fold|check|bet|raise|all[- ]?in|跟注|棄牌|弃牌|過牌|过牌|"
            r"下注|加注|全下",
            ql,
        )
        if any(term in q for term in ("什麼情況", "什么情况", "何時", "何时")) and (
            "mix" in ql or "混合" in q or len(set(action_terms)) >= 2
        ):
            return False

        hypothetical = re.search(r"如果|假設|假如|what\s*if|\bif\b", q, re.I)
        future_street = any(
            token in ql for token in ("turn", "river", "轉牌", "转牌", "河牌")
        )
        if not hypothetical or not future_street:
            return True

        normalized = normalize_emoji_cards(q)
        has_exact_card = bool(
            re.search(
                r"(?:turn|river|轉牌|转牌|河牌)[^，,。；;]{0,18}"
                r"(?<![A-Za-z0-9])[2-9TJQKA][cdhs](?![A-Za-z0-9])",
                normalized,
                re.I,
            )
        )
        has_hero_action = bool(
            re.search(
                r"(?:我|hero|i\b)[^，,。；;]{0,18}" r"(?:跟注|call|過牌|过牌|check)",
                ql,
                re.I,
            )
        )
        has_actor_bet = bool(
            re.search(
                r"\b(?:utg(?:\+?[12])?|lj|hj|co|btn|sb|bb)\b"
                r"[^，,。；;]{0,18}(?:下注|加注|bet|raise|all[- ]?in|全下)",
                ql,
                re.I,
            )
        )
        has_size = bool(
            re.search(r"\d{1,3}\s*%|\d+(?:\.\d+)?\s*bb", ql, re.I)
            or any(
                token in q
                for token in (
                    "四分之一",
                    "三分之一",
                    "半池",
                    "半個底池",
                    "半个底池",
                    "三分之二",
                    "四分之三",
                    "滿池",
                    "满池",
                    "全池",
                    "超池",
                )
            )
            or bool(re.search(r"all[- ]?in|全下", ql, re.I))
        )
        return all((has_exact_card, has_hero_action, has_actor_bet, has_size))

    @staticmethod
    def extract_followups(text: str) -> tuple[str, list[str]]:
        """Strip FOLLOWUP: lines from response, return (clean_text, questions)."""
        followups: list[str] = []
        clean_lines: list[str] = []
        matched_followup = False
        followup_re = re.compile(
            r"^\s*(?:[-*•]\s*)?(?:\d+[.)]\s*)?(?:\*\*)?"
            r"FOLLOW[\s_-]*UP(?:\*\*)?\s*[:：](?:\*\*)?\s*(.+?)\s*$",
            re.I,
        )
        for line in text.split("\n"):
            stripped = line.strip()
            m = followup_re.match(stripped)
            if m:
                matched_followup = True
                q = m.group(1).strip()
                if q and PokerSession._followup_is_pipeline_answerable(q):
                    followups.append(q)
            else:
                clean_lines.append(line)
        if matched_followup:
            return "\n".join(clean_lines).rstrip(), followups
        return text, []

    def clear_session(self, chat_id: int) -> None:
        """Clear conversation history and hand context for a chat."""
        self.histories.pop(chat_id, None)
        self.hand_contexts.pop(chat_id, None)
