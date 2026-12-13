"""Offline contract for the selected initial coach model configuration."""

def test_initial_coach_defaults_to_selected_narrator(monkeypatch):
    from src import poker_session as gs

    monkeypatch.setenv("OPENAI_API_KEY", "test-only")
    for role in ("PARSE", "IMAGE_PARSE", "COACH"):
        for suffix in ("MODEL", "REASONING_EFFORT"):
            monkeypatch.delenv(f"OPENAI_{role}_{suffix}", raising=False)

    monkeypatch.delenv("OPENAI_COACH_MAX_TOOL_CALLS", raising=False)
    monkeypatch.delenv("OPENAI_COACH_MAX_EVIDENCE_ROUNDS", raising=False)
    manager = gs.PokerSession(db=None)

    assert manager.coach_max_tool_calls == 24
    assert manager.coach_max_evidence_rounds == 12
    assert manager.coach_narrator_model == "gpt-6.3-astra"
    assert manager.coach_narrator_reasoning == "medium"
    assert manager.parse_model == "gpt-6.1-terra"
    assert manager.parse_reasoning == "medium"
    assert manager.image_parse_model == "gpt-6.2-sol"
    assert manager.image_parse_reasoning == "medium"
