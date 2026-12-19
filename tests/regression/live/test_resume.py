import json
from unittest.mock import Mock

import pytest

from src.live import flow


@pytest.mark.integration
def test_resume_grades_only_next_hand_and_keeps_earlier_queue_candidates(monkeypatch):
    text = "Eff 8bb btn r2 hero sb fold Q9s\nEff 10bb hero co raise AKo bb fold"
    date = "2026-12-19"
    grade = Mock(return_value=({("preflop", 0): {
        "hero_action": "F", "gto_action": "C", "ev_loss": 0.5,
    }}, {}))
    monkeypatch.setattr(flow, "grade_hand_with_escalation", grade)
    expected = flow.process_batch(text, date, _allow_parallel=False)
    assert expected["queue"]
    grade.reset_mock()

    batch = {"blocks": flow.split_batch(text), "date": date, "hands": []}
    assert flow.process_next_hand(batch, create_response=None) is None
    assert len(batch["hands"]) == grade.call_count == 1
    resumed = json.loads(flow.report_json(batch))
    result = flow.process_next_hand(resumed, create_response=None)
    assert flow.process_next_hand(resumed, create_response=None) == result
    assert grade.call_count == 2
    assert json.loads(flow.report_json(result)) == json.loads(flow.report_json(expected))
