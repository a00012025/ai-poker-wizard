# src/poker_session.py
"""Poker session orchestration with OpenAI parsing and coaching.

Flow: user message → OpenAI parse → deterministic GTO analysis → GPT-6.3 coach
Follow-ups: GPT-6.3 explanation with optional tools
"""

import asyncio
import contextvars
import logging
import os
import sys
import time
import uuid
from contextlib import asynccontextmanager
from functools import partial
from copy import deepcopy
from pathlib import Path
from typing import Any, Callable

request_id_var = contextvars.ContextVar("request_id", default="-")


class _RequestIdFilter(logging.Filter):
    """Inject request_id from ContextVar onto every log record."""

    def filter(self, record: logging.LogRecord) -> bool:
        record.request_id = request_id_var.get()
        return True


_PROJECT_ROOT = Path(__file__).resolve().parent.parent
_LOG_DIR = _PROJECT_ROOT / "logs"
_FOLLOWUP_TIMEOUT_SECONDS = 180
# Reserve time for Telegram and lease completion before the 240s Worker limit.
TELEGRAM_ANALYSIS_SECONDS = 150

from src.coach.prompts import PARSE_PROMPT
from src.hands.card_display import cards_to_emoji
from src.hands.description import describe_hand
from src.coach.runtime import run_evidence_chat
from src.coach.session_tools import workflow_deps, _notify
from src.coach.tools import coach_tool_specs
from src.post_session.eligibility import FINISH_HAND, in_play
from src.strategy.learning_goal import standalone_topic
from src.solver.tree_policy import UnsupportedSolutionSize, supports_single_size, validate_solution_size
from src.coach import initial
from src.hands import parsing as hand_parsing
from src.solver import icm_range
from src.openai_parse_provider import OpenAIParseProvider, accumulate_usage, read_image_json, response_json


def _solver_available(user_id, refresh_token):
    if refresh_token:
        return True
    from src.gtow.api import has_scoped_transport, current_identity
    return has_scoped_transport() and current_identity()[2] == user_id


class PokerSession:
    def __init__(self, db=None, *, client=None, coach_mcp=None):
        self._owns_client = client is None
        if self._owns_client:
            openai_key = os.getenv("OPENAI_API_KEY")
            if not openai_key:
                raise ValueError("OPENAI_API_KEY 環境變數未設定")
            from openai import AsyncOpenAI
            client = AsyncOpenAI(api_key=openai_key)
        else:
            # Worker clients supply only explicitly scoped tool adapters.
            self.coach_mcp = coach_mcp

        self.parse_model = os.getenv("OPENAI_PARSE_MODEL", "gpt-6.1-terra")
        self.parse_reasoning = os.getenv("OPENAI_PARSE_REASONING_EFFORT", "medium")
        self.image_parse_model = os.getenv(
            "OPENAI_IMAGE_PARSE_MODEL", "gpt-6.2-sol"
        )
        self.image_parse_reasoning = os.getenv(
            "OPENAI_IMAGE_PARSE_REASONING_EFFORT", "low"
        )
        self.coach_narrator_model = os.getenv("OPENAI_COACH_MODEL", "gpt-6.3-astra")
        self.coach_narrator_reasoning = os.getenv("OPENAI_COACH_REASONING_EFFORT", "medium")
        self.coach_narrator_max_output_tokens = int(os.getenv("OPENAI_COACH_MAX_OUTPUT_TOKENS", "6000"))
        self.coach_max_tool_calls = int(os.getenv("OPENAI_COACH_MAX_TOOL_CALLS", "24"))
        self.coach_max_evidence_rounds = int(os.getenv("OPENAI_COACH_MAX_EVIDENCE_ROUNDS", "12"))
        self._openai_coach_client = client
        self.client = OpenAIParseProvider(client)
        self.histories: dict[int, list[tuple[str, str]]] = {}
        self.hand_contexts: dict[int, dict] = {}
        self.pending_images: dict[int, list] = {}  # chat_id → [(bytes, title)]
        # Last hand_id analyzed per chat — used to correlate follow-up
        # tool calls back to the hand they're asking about.
        self.last_hand_ids: dict[int, str] = {}
        self.db = db

        if not self._owns_client:
            # Never propagate raw hand text or provider exception URLs to edge logs.
            self._logger = logging.Logger("worker.poker_session", level=logging.CRITICAL)
            return

        # Logging. File + stdout, both carry request_id from ContextVar.
        _LOG_DIR.mkdir(exist_ok=True)
        self._logger = logging.getLogger("poker_session")
        if not self._logger.handlers:
            fmt = logging.Formatter(
                "%(asctime)s [%(levelname)s] [req=%(request_id)s] %(message)s"
            )
            file_handler = logging.FileHandler(_LOG_DIR / "poker_session.log", encoding="utf-8")
            for handler in (file_handler, logging.StreamHandler(sys.stdout)):
                handler.setFormatter(fmt)
                handler.addFilter(_RequestIdFilter())
                self._logger.addHandler(handler)
            self._logger.setLevel(logging.DEBUG)
            self._logger.propagate = False

    async def aclose(self):
        """Release the HTTP pool shared by parsing and coaching."""
        if self._owns_client:
            await self._openai_coach_client.close()

    async def _save_usage(self, chat_id, request_type, model, acc, started_at):
        if self.db and acc.get("api_calls"):
            await self._record(self.db.log_token_usage, chat_id=chat_id,
                               request_type=request_type, model=model, **acc,
                               latency_ms=int((time.time() - started_at) * 1000))

    async def _record(self, write, **fields):
        """Diagnostics must not interrupt the hand review."""
        try:
            await write(**fields)
        except Exception:
            self._logger.warning("[chat=%s] Could not record analysis", fields["chat_id"], exc_info=True)

    async def _ensure_hand_context(
        self, chat_id: int, user_id: int | None = None, refresh_token: str | None = None
    ) -> bool:
        """Restore a missing hand from its snapshot after restart (H3515)."""
        if self.hand_contexts.get(chat_id) is not None:
            return True
        if not self.db or not _solver_available(user_id, refresh_token):
            return False
        try:
            last = await self.db.get_last_hand(chat_id)
            if not last:
                return False
            context = await self.analyze_parsed_hand(
                chat_id, last["hand"], user_id=user_id, refresh_token=refresh_token
            )
            if hand_id := last.get("hand_id"):
                context["hand_id"] = self.last_hand_ids[chat_id] = hand_id
            return True
        except Exception:
            self._logger.warning("[chat=%s] Failed to restore hand", chat_id, exc_info=True)
            return False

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
            from src.solver.analyze_hand import analyze_hand_full

            # Keep the physical seats and played sizes for a later tree switch.
            context = analyze_hand_full(deepcopy(hand))
            context["original_hand"] = hand
            return context

        from src.gtow.api import run_with_user_token
        context = await run_with_user_token(user_id, refresh_token, analyze)
        self.hand_contexts[chat_id] = context
        self.pending_images.pop(chat_id, None)
        return context

    async def coach_parsed_hand(self, chat_id: int, context: dict, **options) -> str:
        answer = await initial.coach_hand(self, chat_id, context, **options)
        hand = context.get("original_hand") or context.get("hand") or {}
        if answer and context.get("solution_size") and supports_single_size(hand):
            note = context.get("single_stack_note")
            if note and note not in answer:
                answer = f"{note}\n\n{answer}"
            return f"{context['solution_size'].title()} Size\n\n{answer}"
        return answer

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
        """Record deviations before acknowledging the delivery — delegates to
        src.hands.deviation_extract.extract_deviations."""
        if context.get("solution_size") == "single":
            return
        from src.hands.deviation_extract import extract_deviations

        await extract_deviations(
            self.db, self._logger, chat_id, hand_id, hand_json, context
        )

    async def _send_gto_summary(self, chat_id, hand_id, context, callback, started_at):
        """A failed summary card must not interrupt the coaching reply."""
        summary = context.get("text_compact", context["text"])
        if context.get("is_icm") and not context.get("no_hero_hand"):
            from src.solver.icm_compact import telegram_card
            summary = telegram_card(summary)
        if hand_id:
            summary = f"📋 `{hand_id}`\n\n{summary}"
        try:
            await _notify(callback, summary)
            self._logger.info(
                f"[chat={chat_id}] GTO summary sent at {time.time() - started_at:.1f}s"
            )
        except Exception:
            self._logger.warning(f"[chat={chat_id}] Failed to send GTO summary (non-fatal)")

    @asynccontextmanager
    async def _request(self, chat_id, error_type):
        request_id_var.set(uuid.uuid4().hex[:8])
        started, usage = time.time(), {}
        telegram = type(getattr(self.db, "telegram_update_id", None)) is int
        deadline = asyncio.timeout(TELEGRAM_ANALYSIS_SECONDS if telegram else None)
        try:
            async with deadline:
                yield started, usage
        except Exception as exc:
            self._logger.exception("[chat=%s] Request failed", chat_id)
            await self._save_usage(chat_id, error_type, "openai", usage, started)
            if deadline.expired():
                raise RuntimeError("分析超時，請稍後再試。") from exc
            if isinstance(exc, asyncio.TimeoutError):
                raise RuntimeError("OpenAI API 回應超時，請稍後再試。") from exc
            raise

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
        if in_play(user_text):
            return FINISH_HAND
        self._logger.info(f"[chat={chat_id}] User: {user_text[:300]}")
        status = partial(_notify, on_status)

        async def _replay(mode: str) -> str:
            """Re-solve the original hand without replacing its stored grade or snapshot."""
            ctx = self.hand_contexts.get(chat_id)
            if not ctx:
                return "請先傳送一手要分析的手牌。"
            if not _solver_available(user_id, refresh_token):
                return "請先使用 /settoken 綁定你的 GTO Wizard 帳號。"
            hand = dict(ctx.get("original_hand") or ctx["hand"])
            if mode == "icm":
                await status("切換到 ICM 決賽桌模式，重新查詢 GTO 策略...")
                hand.update(tournament_type="icm", phase="FT", solution_size="multi")
                instruction = "切換到 ICM 決賽桌模式重新分析，並與之前的 Chip EV 分析比較。"
            else:
                await status(f"重新查詢 {mode.title()} Size...")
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
                source_instruction=instruction, user_id=user_id, usage_acc=usage_acc,
            )
            await self._save_usage(chat_id, "hand_analysis", "openai", usage_acc, t0)
            return result

        async with self._request(chat_id, "error") as (t0, usage_acc):
            # A translation or separate lesson can quote a size or an entire hand.
            topic = standalone_topic(user_text)
            solution_size = None if topic else hand_parsing.requested_solution_size(user_text)
            looks_like_hand = not topic and hand_parsing.text_looks_like_hand(user_text)
            followup = topic or force_followup or (solution_size and not looks_like_hand)
            ctx = self.hand_contexts.get(chat_id)
            switches = ("決賽桌分析", "ft分析", "用icm", "切換決賽桌", "final table分析")
            switch_ft = (not followup and ctx and not ctx.get("is_icm")
                         and any(kw in user_text.lower() for kw in switches))
            if topic in (None, "current_hand") and not ctx and (followup or not looks_like_hand):
                await self._ensure_hand_context(chat_id, user_id, refresh_token)

            if not followup and not switch_ft:
                await status("解析手牌中...")
                hand = getattr(self.db, "replayed_hand", None)
                if not isinstance(hand, dict):
                    hand = await self._parse_hand(chat_id, user_text, usage_acc=usage_acc)
                if hand:
                    hand = await self._reparse_if_rules_invalid(chat_id, user_text, hand, usage_acc)
                    return await self._analyze_and_reply(
                        chat_id, hand, user_text, user_id=user_id, refresh_token=refresh_token,
                        status=status, send_gto_callback=send_gto_callback,
                        usage_acc=usage_acc, started_at=t0,
                    )
                # H3815. An apparent new hand can turn out to be a follow-up.
                if looks_like_hand and not ctx:
                    await self._ensure_hand_context(chat_id, user_id, refresh_token)

            if switch_ft or solution_size:
                try:
                    return await _replay("icm" if switch_ft else solution_size)
                except UnsupportedSolutionSize as exc:
                    return str(exc)
            await status("查詢中...")
            answer = await self._run_followup_chat(
                chat_id, user_text, on_status=on_status, user_id=user_id,
                refresh_token=refresh_token, usage_acc=usage_acc,
            )
            await self._save_usage(chat_id, "follow_up", self.coach_narrator_model, usage_acc, t0)
            return answer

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
        """Analyze a completed replay only after a consistent image read."""
        if in_play(user_text):
            return FINISH_HAND
        self._logger.info("[chat=%s] Image message (%d bytes)", chat_id, len(image_bytes))

        async def _update_status(text: str):
            if status_callback:
                try:
                    await status_callback(text)
                except Exception:
                    pass

        async with self._request(chat_id, "image_analysis") as (t0, usage_acc):
            hand_json = getattr(self.db, "replayed_hand", None)
            if not isinstance(hand_json, dict):
                await _update_status("🔍 正在辨識截圖中的手牌...")
                hand_json = await self._parse_hand_from_image(
                    chat_id, image_bytes, mime_type, user_text=user_text, usage_acc=usage_acc,
                )
            if hand_json:
                return await self._analyze_and_reply(
                    chat_id, hand_json, user_text, image_bytes=image_bytes,
                    user_id=user_id, refresh_token=refresh_token,
                    status=_update_status, send_gto_callback=send_gto_callback,
                    usage_acc=usage_acc, started_at=t0,
                )

            await self._save_usage(chat_id, "image_analysis", self.image_parse_model, usage_acc, t0)
            return "無法可靠確認這手牌。請重傳包含完整桌面與動作面板的回放截圖，或以文字描述手牌。"

    async def _analyze_and_reply(
        self, chat_id, hand, user_text, *, user_id, refresh_token, status, send_gto_callback,
        usage_acc, started_at, image_bytes=None,
    ) -> str:
        """Finish narration before recording and publishing a new hand."""
        image = image_bytes is not None
        hand = hand_parsing.new_review_hand(hand, user_text, auto=not image)
        try:
            validate_solution_size(hand, hand.get("solution_size", "multi"))
        except UnsupportedSolutionSize as exc:
            return str(exc)
        source = "image" if image else "text"
        user_input = user_text or ("[screenshot]" if image else "")
        possible_ft = hand.pop("possible_ft", False) if image else False
        if image:
            depth = hand.get("effective_bb")
            stack = f"({depth:.0f}bb)" if depth else ""
            await status(
                f"📊 辨識完成：{hand['hero_position']} {cards_to_emoji(hand['hero_hand'])} "
                f"{stack}，正在查詢 GTO 策略..."
            )
        if not _solver_available(user_id, refresh_token):
            return "請先使用 /settoken 綁定你的 GTO Wizard 帳號。"
        if not image:
            await status("查詢 GTO 策略中...")
        try:
            context = await self.analyze_parsed_hand(
                chat_id, hand, user_id=user_id, refresh_token=refresh_token,
            )
        except UnsupportedSolutionSize as exc:
            return str(exc)
        stop = self._hard_validation_stop_message(context)
        range_only = not image and context.get("no_hero_hand")

        async def record(answer):
            hand_id = None
            if self.db:
                try:
                    hand_id = await self.db.save_hand_returning_id(
                        chat_id, hand, source_type=source, user_input=user_input[:2000],
                    )
                except Exception as exc:
                    self._logger.warning("[chat=%s] Failed to save %s hand: %s", chat_id, source, exc)
            if not stop:
                await self.extract_deviations(chat_id, hand_id, hand, context)
            if hand_id:
                context["hand_id"] = self.last_hand_ids[chat_id] = hand_id
                await self._record(
                    self.db.save_snapshot, hand_id=hand_id, chat_id=chat_id,
                    source_type=source, user_input=user_input[:2000] or None,
                    image_data=image_bytes, parsed_json=hand,
                    gto_text=context.get("text", ""), gto_compact=context.get("text_compact"),
                    coaching_text=answer,
                )
            return hand_id

        # A terminated Worker is redelivered. Do not create an H number or
        # publish a solver card until the coach can be delivered with it.
        if stop:
            self.hand_contexts.pop(chat_id, None)
            result = stop
        elif range_only and context.get("is_icm") and not hand.get("streets"):
            result = icm_range.format_icm_range_coach_response(context, context["text"])
            context["followup_questions"] = icm_range.build_icm_range_followups(context)
        else:
            await status("分析回覆中...")
            try:
                result = await self.coach_parsed_hand(
                    chat_id, context,
                    hand_description=describe_hand(hand) if image else user_text,
                    default_review=image and not user_text.strip(),
                    user_text=(user_text.strip() or "請分析這手牌") if image else user_text,
                    source_instruction="用戶上傳了撲克截圖，請使用已解析的穩定手牌資料。" if image else "",
                    user_id=user_id, usage_acc=usage_acc,
                )
            except Exception:
                # Keep solver evidence for handled narration failures.
                await record(None)
                raise

        hand_id = await record(result)
        await self._save_usage(
            chat_id, "image_analysis" if image else "hand_analysis", "openai", usage_acc, started_at,
        )
        if send_gto_callback and not stop and not range_only:
            await self._send_gto_summary(chat_id, hand_id, context, send_gto_callback, started_at)
        reply = f"📋 `{hand_id}`\n\n{result}" if hand_id else result
        if not stop:
            if possible_ft and hand.get("tournament_type") != "icm":
                reply += ("\n\n💡 這看起來可能是決賽桌場景。"
                          "如果是的話，回覆「決賽桌分析」即可切換到 ICM 模式重新分析。")
            if warning := (context.get("validation") or {}).get("user_warning"):
                reply += f"\n\n{warning}"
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
        """A validation retry bypasses shortcuts so the parser sees its correction."""
        if not feedback_hint:
            if structured := hand_parsing.parse_structured_icm_range_query(user_text):
                return structured
            if chat_id in self.hand_contexts and not hand_parsing.text_looks_like_hand(user_text):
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

        try:
            hand = response_json(response, self._logger).get("hand")
            return hand_parsing.restore_text_hand(hand, user_text, chat_id, self._logger)
        except AttributeError as exc:
            self._logger.warning("[chat=%s] Malformed hand: %s", chat_id, exc)
            return None

    async def _reparse_if_rules_invalid(
        self, chat_id: int, user_text: str, hand_json: dict, usage_acc: dict | None
    ) -> dict:
        """Allow one correction and keep the original unless the retry is valid."""
        from src.hands.validator import validate_hand, to_parser_feedback

        report = validate_hand(hand_json)
        if report.ok:
            return hand_json
        feedback = to_parser_feedback(report)
        self._logger.warning(
            f"[chat={chat_id}] Text parse broke poker rules, re-parsing once: "
            f"{[i.code for i in report.hard]}"
        )
        try:
            retry = await self._parse_hand(
                chat_id, user_text, usage_acc=usage_acc, feedback_hint=feedback
            )
        except Exception as e:
            self._logger.warning(f"[chat={chat_id}] Channel-B re-parse failed: {e}")
            return hand_json
        if retry and validate_hand(retry).ok:
            self._logger.info(f"[chat={chat_id}] Channel-B re-parse fixed the hand")
            return retry
        return hand_json

    async def _run_followup_chat(self, chat_id: int, user_text: str, **kwargs) -> str:
        """Cap the entire follow-up across all model and tool calls."""
        return await asyncio.wait_for(
            self._chat(chat_id, user_text, **kwargs),
            timeout=_FOLLOWUP_TIMEOUT_SECONDS,
        )

    async def _chat(self, chat_id: int, user_text: str, **options) -> str:
        db = getattr(self, "db", None)
        return await run_evidence_chat(
            workflow_deps(self, chat_id=chat_id), chat_id, user_text, **options, request_id=request_id_var.get(),
            tool_specs=coach_tool_specs(bool(db),
                                        personal_only=getattr(db, "personal_only", False)),
        )

    def _append_accepted_history(
        self, chat_id: int, user_text: str, answer: str
    ) -> None:
        """Persist only user-visible turns, never drafts/tool chatter."""
        history = self.histories.setdefault(chat_id, [])
        history.extend((("user", user_text), ("model", answer)))
        del history[:-20]

    def history_checkpoint(self, chat_id: int) -> tuple[Any, ...]:
        """Snapshot accepted history before an adapter starts delivery."""
        return tuple(self.histories.get(chat_id, ()))

    def restore_history(self, chat_id: int, checkpoint: tuple[Any, ...]) -> None:
        """Discard a turn that never reached the user."""
        if checkpoint:
            self.histories[chat_id] = list(checkpoint)
        else:
            self.histories.pop(chat_id, None)

    def _history_for_evidence(self, chat_id: int) -> str:
        return "\n".join(
            f"{role}: {text.strip()[:1800]}"
            for role, text in self.histories.get(chat_id, [])[-10:] if text.strip()
        ) or "（沒有先前對話）"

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

    def clear_session(self, chat_id: int) -> None:
        """Clear conversation history and hand context for a chat."""
        for state in (self.histories, self.hand_contexts, self.pending_images, self.last_hand_ids):
            state.pop(chat_id, None)
