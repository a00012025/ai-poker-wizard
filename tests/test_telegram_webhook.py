"""Per-chat state persisted across Worker invocations."""
from src.poker_session import PokerSession
from src.telegram_bot.bot import PokerWizardBot
from src.telegram_webhook import pack_state, restore_state


def _wizard():
    session = object.__new__(PokerSession)
    session.hand_contexts, session.histories = {}, {}
    session.pending_images, session.last_hand_ids = {}, {}
    return PokerWizardBot(session_manager=session)


def test_cold_start_restores_buttons_history_and_live_prompts_without_credentials():
    wizard = _wizard()
    s = wizard.session_manager
    s.hand_contexts[7] = {
        "hand": {"hero_hand": "KhTh"}, "_followup_answered": {"1"},
        "_followup_inflight": {"2"}, "_followup_buttons": {"2": "why?"},
        "solutions": [{"refresh_token": "private", "EV": 0.8}],
    }
    s.histories[7] = [("user", "question"), ("model", "answer")]
    s.last_hand_ids[7] = "H3515"
    wizard._live_pending.add(7)
    wizard._live_resend_pending[7] = (7, 4, 3)
    s.pending_images[7] = [(b"image", "range")]
    cold = _wizard()
    restore_state(cold, 7, pack_state(wizard, 7))
    session = cold.session_manager
    assert session.histories[7] == s.histories[7]
    assert session.last_hand_ids[7] == "H3515"
    assert cold._live_resend_pending[7] == (7, 4, 3)
    assert 7 in cold._live_pending
    assert session.pending_images[7] == [(b"image", "range")]
    assert session.hand_contexts[7] == {
        "hand": {"hero_hand": "KhTh"}, "_followup_answered": {"1"},
        "_followup_buttons": {"2": "why?"}, "solutions": [{"EV": 0.8}],
    }
