"""Selective vision re-check of OCR table size and hero position."""
import base64
from types import SimpleNamespace
from unittest.mock import Mock

import pytest

from src.ocr.vlm_recheck import is_suspect, _parse_vlm_response, recheck_structure


@pytest.mark.parametrize("mode,plain,shove,reaction", [
    (None, False, True, False),
    ("all", True, True, True),
    ("off", False, False, False),
    ("reaction", False, True, True),
])
def test_trigger_routes_only_matching_hands(monkeypatch, mode, plain, shove, reaction):
    if mode is None:
        monkeypatch.delenv("OCR_VLM_RECHECK_TRIGGER", raising=False)
    else:
        monkeypatch.setenv("OCR_VLM_RECHECK_TRIGGER", mode)

    def check(actions, signal=False):
        return is_suspect({"hand": {"preflop_actions": actions},
                           "diagnostics": {"estimate_used_reaction_signal": signal}})

    assert check("F-F-R2-F-F-C") is plain
    assert check("F-F-F-AI20-F-F") is shove
    assert check("F-F-R2-F-F-C", True) is reaction
    assert is_suspect({"hand": None}) is False


@pytest.mark.parametrize("text,seats,hero", [
    ('看到 7 個座位。\n```json\n{"players_at_table": 7, "hero_position": "BB"}\n```', 7, "BB"),
    ('{"players_at_table": 8, "hero_position": "CO"}', 8, "CO"),
    ('example {"players_at_table": 0} then real {"players_at_table": 6, "hero_position": "SB"}', 6, "SB"),
])
def test_parse_last_json_object(text, seats, hero):
    assert _parse_vlm_response(text) == {"players_at_table": seats, "hero_position": hero}


@pytest.mark.parametrize("text", [
    "", "no json here at all", '{"players_at_table": 6}',
    '{"players_at_table": 6, "hero_position": "MP"}',
    '{"players_at_table": 12, "hero_position": "BTN"}',
    '{"players_at_table": 1, "hero_position": "BTN"}',
])
def test_invalid_reply_cannot_override_ocr(text):
    assert _parse_vlm_response(text) is None


@pytest.mark.integration
def test_recheck_sends_focus_prompt_and_image_to_openai():
    client = Mock()
    client.responses.create.return_value.output_text = '{"players_at_table": 8, "hero_position": "CO"}'
    image = b"\x00\x01"
    result = recheck_structure(image, model="test-model", mime_type="image/png", client=client)
    assert result == {"players_at_table": 8, "hero_position": "CO"}
    client.responses.create.assert_called_once()
    request = client.responses.create.call_args.kwargs
    assert request["model"] == "test-model"
    content = request["input"][0]["content"]
    assert any(part["type"] == "input_text" and "Hero" in part["text"] for part in content)
    expected = "data:image/png;base64," + base64.b64encode(image).decode()
    assert any(part["type"] == "input_image" and part["image_url"] == expected for part in content)


@pytest.mark.integration
@pytest.mark.parametrize("response", [RuntimeError("network down"), SimpleNamespace(output_text="unreadable")])
def test_recheck_failure_keeps_ocr_result(response):
    client = Mock()
    client.responses.create.side_effect = [response]
    assert recheck_structure(b"x", client=client) is None
    client.responses.create.assert_called_once()
