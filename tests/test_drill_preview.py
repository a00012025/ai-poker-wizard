"""Shared-hand options must work in a standard-library-only Worker."""
import json
import subprocess
import sys
import pytest


@pytest.mark.integration
def test_worker_drill_preview_uses_only_shared_hand():
    hand_id = "f253acc2-5b44-464e-b4f5-1542d6fde9b6"
    detail = dict(id=hand_id, players_dealt=3,
                  players=[dict(position="BB", is_hero=True, hand="Tc9d", stack=20)],
                  game_analysis={"game_points": [
                      dict(real_game={"current_street": {"type": street}},
                           real_game_action={"position": pos, "code": code})
                      for street, pos, code in [
                          ("PREFLOP", "BTN", "R2"), ("PREFLOP", "SB", "F"),
                          ("PREFLOP", "BB", "C"), ("FLOP", "BB", "X"), ("FLOP", "BTN", "X")]
                  ]}, boards=["As7d2c"])
    result = subprocess.run([sys.executable, "-S", "-c", """
import json, sys
from src.training.review_hand_drill import parse_shared_hand_id, preview
detail = json.load(sys.stdin)
hand_id = parse_shared_hand_id("https://app.gtowizard.com/shared-hand/" + detail["id"])
print(json.dumps(preview(hand_id, detail)))
"""], input=json.dumps(detail), text=True, check=True, stdout=subprocess.PIPE)
    options = json.loads(result.stdout)["options"]
    assert [o["id"] for o in options] == [f"hds:{hand_id}:preflop:0", f"hds:{hand_id}:flop:0"]
    assert "BB vs LP Open" in options[0]["label"] and "翻牌" in options[1]["label"]


@pytest.mark.integration
def test_worker_template_reuses_settings_and_rejects_forged_decision_before_writing():
    subprocess.run([sys.executable, "-S", "-c", """
import asyncio
from types import SimpleNamespace
from src.companion.training import worker_drill
from src.gtow.api import request_scope

hand = 'f253acc2-5b44-464e-b4f5-1542d6fde9b6'
inventory = []
def practice(method, path, body):
    if method == 'GET':
        assert path == '/drills/?with_totals=true'
        return inventory.copy()
    assert method == 'POST' and path == '/drills/'
    assert body['settings']['fh_hero'] == 'BB'
    inventory.append({**body, 'id':'shared'})
    return inventory[-1]

def solve(url, params, timeout, post):
    if url.endswith("/game-points/next-actions/"):
        action = dict(code="R2", betsize=2, type="RAISE")
        return SimpleNamespace(raise_for_status=lambda:None, json=lambda:dict(
            next_actions=dict(available_actions=[dict(action=action)])))
    assert url.endswith('/v4/hand-history/hands/' + hand + '/')
    detail = dict(id=hand, players_dealt=3,
                  players=[dict(position='BB', is_hero=True, hand='Tc9d', stack=20)],
                  game_analysis={'game_points': [
                      dict(real_game={'current_street': {'type': 'PREFLOP'}},
                           real_game_action={'position': pos, 'code': code})
                      for pos,code in [('BTN','R2'),('SB','F'),('BB','C')]]})
    detail["boards"] = ["As7d2c"]
    detail["game_analysis"]["game_points"].extend([
        dict(real_game={"current_street":{"type":"FLOP"}},
             real_game_action={"position":pos,"code":"X"}) for pos in ("BB","BTN")])
    return SimpleNamespace(status_code=200, json=lambda: detail)

async def run():
    with request_scope(84, solve):
        for _ in range(2):
            result = await worker_drill(84, 'drills/template', {'node':'bb'}, practice)
            assert result['url'].startswith('https://app.gtowizard.com/practice/trainer')
        for uid, path, body in [
            (7,'drills/template',{'node':'bb'}),
            (84,'drills/create',{'hand':hand,'id':'forged'}),
        ]:
            try:
                await worker_drill(uid, path, body, practice)
            except ValueError:
                continue
            raise AssertionError('unauthorized drill')
        result = await worker_drill(84, "drills/create",
            {"hand":hand, "id":"hds:" + hand + ":flop:0"}, practice)
        assert "翻牌" in result["label"]
        assert inventory[-1]["settings"]["fh_opponent"] == "BTN"
    assert len(inventory) == 2
asyncio.run(run())
"""], check=True)
