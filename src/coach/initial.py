"""Verify one initial coaching answer against the hand and any new tool evidence."""

from collections.abc import Awaitable, Callable
import logging

from src.coach.evidence import display_exact_cards
from src.coach.prompts import _normalize_terms
from src.coach.teaching import audit_draft, render_fallback


def _with_caveats(answer: str, digest: dict | None) -> str:
    missing = [
        caveat if caveat.lstrip().startswith("⚠") else f"⚠ {caveat}"
        for caveat in (digest or {}).get("caveats", [])
        if caveat and caveat not in answer
    ]
    return "\n".join(missing) + "\n\n" + answer if missing else answer


def _fallback(digest: dict | None, configured: bool) -> str:
    if digest:
        try:
            return render_fallback(digest)
        except Exception:
            reason = "暫時無法完成解釋" if configured else "目前未設定"
            return f"已有 solver 事實卡，但教練模型{reason}。"
    if not configured:
        return "目前未設定 GPT 教練模型，無法產生教練解釋。"
    return (
        "目前教練模型暫時無法完成解釋；已有 solver 數據仍會保留，"
        "但我不會改用另一個模型猜測策略。"
    )


async def verified_answer(
    prompt: str, user_text: str, digest: dict | None, nodes: list[str],
    generate: Callable[[str, list[str]], Awaitable[str]] | None, logger: logging.Logger,
) -> str:
    """Allow one factual repair. A failed provider goes directly to local facts."""
    tool_evidence = []
    followups = []
    request = prompt
    for attempt in range(2):
        if generate is None:
            break
        try:
            raw = await generate(request, tool_evidence)
            if not raw.strip():
                break
            answer = display_exact_cards(_normalize_terms(raw))
        except Exception as exc:
            logger.warning("Initial narrator unavailable: %s", exc)
            break
        if not digest:
            return answer
        audit = audit_draft(answer, digest, source_texts=[user_text, *nodes, *tool_evidence])
        questions = [line for line in answer.splitlines()
                     if line.strip().startswith("FOLLOWUP:")][:3]
        if audit.ok:
            if followups and not questions:
                answer += "\n\n" + "\n".join(followups)
            return _with_caveats(answer, digest)
        followups = questions or followups
        violations = ", ".join(audit.violations)
        logger.warning("Initial coaching fact audit failed: %s", violations)
        if not attempt:
            request = (
                f"{prompt}\n使用者原問題：{user_text}\n"
                f"請重新解釋，修正缺乏證據的主張：{violations}。\n"
                + "\n".join(tool_evidence)
            )

    answer = _fallback(digest, configured=generate is not None)
    if followups:
        answer += "\n\n" + "\n".join(followups)
    return _with_caveats(answer, digest)
