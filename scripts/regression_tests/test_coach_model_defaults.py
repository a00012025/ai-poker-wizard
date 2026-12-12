"""Offline contract for the selected initial coach model configuration."""

def test_initial_coach_defaults_to_selected_narrator(monkeypatch):
    import gemini_session as gs

    monkeypatch.delenv("GEMINI_API_KEY", raising=False)
    monkeypatch.setenv("OPENAI_API_KEY", "test-only")
    monkeypatch.delenv("OPENAI_COACH_MODEL", raising=False)
    monkeypatch.delenv("OPENAI_COACH_REASONING_EFFORT", raising=False)
    monkeypatch.delenv("OPENAI_PARSE_MODEL", raising=False)

    manager = gs.GeminiSessionManager(db=None)

    assert manager.coach_narrator_model == "gpt-6.3-astra"
    assert manager.coach_narrator_reasoning == "medium"
    assert manager.parse_model == "gpt-6.1-terra"
    assert manager.parse_reasoning == "medium"
    assert manager.image_parse_model == "gpt-6.2-sol"
    assert manager.image_parse_reasoning == "medium"
