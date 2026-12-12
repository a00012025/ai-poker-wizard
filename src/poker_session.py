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

from src.coach.prompts import (
    PARSE_PROMPT,
    COACH_SYSTEM,
    INITIAL_COACH_SYSTEM,
)
from src.hands.card_display import cards_to_emoji
from src.hands.description import describe_hand
from src.coach.followups import extract_followups
from src.coach.initial import verified_answer
from src.coach.runtime import ChatWorkflow, WorkflowDeps, hand_tool_args
from src.coach.tools import coach_tool_specs
from src.solver.tree_policy import UnsupportedSolutionSize, supports_single_size, validate_solution_size
from src.coach import context as coach_context, mcp as coach_mcp, data_tools as coach_data_tools
from src.hands import parsing as hand_parsing
from src.solver import icm_range, queries as solver_queries
from src.openai_parse_provider import OpenAIParseProvider, accumulate_usage, read_image_json, response_json


class PokerSession:
    def __init__(self, db=None):
        openai_key = os.getenv("OPENAI_API_KEY")
        if not openai_key:
            raise ValueError("OPENAI_API_KEY 環境變數未設定")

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
        self.client = OpenAIParseProvider(self._openai_coach_client)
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

    async def aclose(self):
        """Release the HTTP pool shared by parsing and coaching."""
        await self._openai_coach_client.close()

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
            from src.gtow.credentials import get_user_credentials
            from src.gtow.api import set_user_token

            credentials = get_user_credentials(user_id, fallback_refresh=refresh_token)
            set_user_token(
                credentials.access_token,
                credentials.client_id,
                user_id,
            )

    @staticmethod
    def _clear_user_token():
        """Clear thread-local GTO token."""
        from src.gtow.api import clear_user_token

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
                from src.solver.analyze_hand import analyze_hand_full

                # Keep the physical seats and played sizes for a later tree switch.
                context = analyze_hand_full(deepcopy(hand))
                context["original_hand"] = hand
                try:
                    from src.gtow.api import get_spot_solution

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
        src.hands.deviation_extract.extract_deviations."""
        if context.get("solution_size") == "single":
            return
        from src.hands.deviation_extract import extract_deviations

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
                chat_id, context, hand_description=describe_hand(hand), user_text=user_text,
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
                    hand_description=describe_hand(hand) if image else user_text,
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

    async def _parse_hand_from_image(
        self,
        chat_id: int,
        image_bytes: bytes,
        mime_type: str = "image/jpeg",
        user_text: str = "",
        usage_acc: dict | None = None,
    ) -> dict | None:
        from functools import partial
        from src.ocr.image_reader import parse_screenshot

        generate = partial(
            self.client.generate_image, model=self.image_parse_model,
            reasoning_effort=self.image_parse_reasoning,
        )
        return await parse_screenshot(
            chat_id, image_bytes, user_text, mime_type=mime_type, db=self.db,
            read_json=partial(read_image_json, generate, logger=self._logger),
            usage_acc=usage_acc, logger=self._logger,
        )

    async def _parse_hand(
        self,
        chat_id: int,
        user_text: str,
        usage_acc: dict | None = None,
        feedback_hint: str = "",
    ) -> dict | None:
        """Parse user's natural language into hand JSON.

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
            accumulate_usage(usage_acc, response)

        text = response.output_text or ""
        self._logger.debug(f"[chat={chat_id}] Parse response:\n{text}")

        try:
            hand = response_json(response, self._logger).get("hand")
            return hand_parsing.restore_text_hand(hand, user_text, chat_id, self._logger)
        except AttributeError as exc:
            self._logger.warning("[chat=%s] Malformed hand: %s", chat_id, exc)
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
            from src.hands.validator import validate_hand, to_parser_feedback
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
                    accumulate_usage(usage_acc, response)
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
        from src.coach import facts as coach_facts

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
            return await asyncio.to_thread(
                coach_data_tools.evaluate_hand, self.hand_contexts.get(chat_id), args,
            )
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
                    evaluate_hand=lambda chat_id, args: coach_data_tools.evaluate_hand(
                        self.hand_contexts.get(chat_id), args,
                    ),
                    execute_tool=self._execute_coach_tool,
                    model_response=self._openai_response,
                    mcp_tools=coach_mcp.coach_tools,
                    mcp_call=coach_mcp.call_tool,
                    accept_history=self._append_accepted_history,
                    record_tool_call=self._record_coach_tool_call,
                    tool_status=coach_data_tools.tool_status,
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
                    extract_followups=extract_followups,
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
        checkpoint = self.history_checkpoint(chat_id)

        async def generate(prompt: str, evidence: list[str]) -> str:
            tools = {}
            if user_id and not disable_tools:
                tools = {"user_id": user_id, "evidence": evidence, "hand_context": context}
            try:
                return await self._call_openai_narrator(prompt, narrator_system, usage_acc, **tools)
            finally:
                self.restore_history(chat_id, checkpoint)

        configured = getattr(self, "_openai_coach_client", None) is not None
        answer = await verified_answer(
            coaching_prompt, user_text, digest, nodes, generate if configured else None, self._logger,
        )
        self._append_accepted_history(chat_id, user_text, answer)
        return answer

    def _queue_query_range_chart(
        self, chat_id: int, solution: dict, position: str, *, raw_board=False
    ) -> None:
        """Queue the query_gto range grid for cached and freshly fetched nodes."""
        try:
            from src.solver.range_image import generate_range_grid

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

    def clear_session(self, chat_id: int) -> None:
        """Clear conversation history and hand context for a chat."""
        self.histories.pop(chat_id, None)
        self.hand_contexts.pop(chat_id, None)
