import json
from unittest.mock import Mock

import pytest

from src.live import flow


@pytest.mark.integration
def test_out_of_order_grading_preserves_report_and_queue(monkeypatch):
    text = "\n".join(f"Eff {depth}bb btn r2 hero sb fold Q9s" for depth in range(8, 13))
    date = "2026-12-19"
    grade = Mock(return_value=({("preflop", 0): {
        "hero_action": "F", "gto_action": "C", "ev_loss": 0.5,
    }}, {}))
    monkeypatch.setattr(flow, "grade_hand_with_escalation", grade)
    expected = flow.process_batch(text, date, _allow_parallel=False)
    assert expected["queue"]
    grade.reset_mock()

    batch = {"blocks": flow.split_batch(text), "date": date, "hands": []}
    entries = [flow.process_live_hand(batch, i, create_response=None) for i in (4, 1, 3, 0, 2)]
    assert batch["hands"] == []
    assert [entry["idx"] for entry in entries] == [5, 2, 4, 1, 3]
    batch["hands"] = json.loads(flow.report_json(entries))
    result = flow.summarize_live_batch(batch)
    assert grade.call_count == 5
    assert json.loads(flow.report_json(result)) == json.loads(flow.report_json(expected))


@pytest.mark.parametrize("indices", [[1], [2, 2], [0, 1], [2, 3], [True, 2], [1, None]])
def test_invalid_hand_numbers_cannot_be_published(indices):
    batch = {"date": "2026-12-19", "blocks": ["a", "b"], "hands": [{"idx": i} for i in indices]}
    with pytest.raises(ValueError):
        flow.summarize_live_batch(batch)


@pytest.mark.parametrize("index", [-1, 2])
def test_invalid_worker_index_cannot_select_another_hand(index):
    with pytest.raises(IndexError):
        flow.process_live_hand({"blocks": ["a", "b"]}, index, create_response=None)
