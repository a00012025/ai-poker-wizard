"""N8 preflop hero-marker cleanup avoids adjacent opponent bleed."""

import pytest

from src.ocr.panel_entries import _filter_action_entries


@pytest.mark.parametrize("named,anonymous", [("Fold", "Fold"), ("Raise", "Call")])
def test_anonymous_hero_takes_precedence_over_yellow_opponent(named, anonymous):
    rows = [
        {"type": "hero", "action": named, "player_name": "adjacent villain"},
        {"type": "hero", "action": anonymous},
    ]
    assert _filter_action_entries(rows) == [dict(rows[0], type="opponent"), rows[1]]
