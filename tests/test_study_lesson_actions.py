"""Article-selected preflop branches must have a reachable, priced parent."""

import pytest

from tests.test_study_published_details import _line


@pytest.mark.parametrize("co,line,actor", [
    (4, "F-F-F-F-R4-C-R14-F", "BTN"),
    (4, "F-F-F-F-R4-F-C-R14", "SB"),
    (4, "F-F-F-F-R4-C-F-R12", "BTN"),
    (5, "F-F-F-F-R4-C-R14-F", "CO"),
    (4, "F-F-F-F-F-R11.9-F-R12", "BTN"),
    (4, "F-F-F-R5-C-R9-F-R16-F", "BTN"),
    (5, "F-F-F-R5-C-R9-F-R16-F", "BTN"),
    (6, "F-F-F-R5-C-R9-F-R16-F", "CO"),
])
def test_preflop_replies_skip_a_short_all_in_but_not_a_player_with_chips_left(co, line, actor):
    from src.study.expand_tables import Table, published_task

    stacks = (24, 18, 22, 50, co, 12, 14, 16)
    table = Table(11618, "icm", "MTTGeneral_ICM8m1000PTBUBBLE152PT", stacks, "ICM", "BUBBLE152PT")
    prior, action = line.removesuffix("-F").rsplit("-", 1)
    parent = {"line": [prior], "actions": [{"code": action, "freq": .2}]}
    quoted = published_task(table, "answer", {"parent": "raise", "line": [line]}, parent)
    assert quoted.actor == actor
    assert quoted.params["preflop_actions"] == line


@pytest.mark.parametrize("tree", ["MTTGeneral", "MTTGeneral_8m"])
def test_back_to_opener_preserves_every_reached_hand_and_ids(tree):
    from src.study.lesson_actions import LessonActions

    base, raw, catalogue = _line(tree)
    base.pop("back")
    reader = LessonActions(base, catalogue)
    task = reader.quote("back", "bb", "R7")
    assert task.params == raw["back"][0]
    row = reader.accept(task, raw["back"][1])
    assert row["parent"] == "bb" and row["actor"] == "UTG"
    assert "52o" in row["hands"] and "53o" not in row["hands"]
    with pytest.raises(ValueError, match="Duplicate"):
        reader.quote("alias", "bb", "R7")


@pytest.mark.parametrize("edge", ["R8", "R7-C", "F-R7", ""])
def test_does_not_invent_a_price_or_skip_a_voluntary_action(edge):
    from src.study.lesson_actions import LessonActions

    base, _, catalogue = _line()
    base.pop("back")
    with pytest.raises(ValueError):
        LessonActions(base, catalogue).quote("next", "bb", edge)


def test_only_folds_may_be_implicit_and_the_chips_have_to_match():
    from src.study.lesson_actions import LessonActions

    base, raw, catalogue = _line()
    reader = LessonActions({"open": base["open"]}, catalogue)
    task = reader.quote("bb", "open", "R2-F-F-F-F-F-F")
    params, response = raw["bb"]
    assert task.params == params
    response["game"]["pot"] += 1
    with pytest.raises(ValueError):
        reader.accept(task, response)


def test_subthreshold_response_keeps_real_combo_weights_off_the_public_grid():
    from src.solver.strategy import HAND_TO_169
    from src.study.lesson_actions import LessonActions

    base, raw, catalogue = _line()
    base.pop("back")
    reader = LessonActions(base, catalogue)
    task = reader.quote("back", "bb", "R7")
    response = raw["back"][1]
    actor = response["players_info"][0]
    actor["range"] = [0.0] * 169
    actor["range"][HAND_TO_169["KK"]] = 0.003
    actor["range"][HAND_TO_169["AQo"]] = 0.001
    actor["total_combos"] = 0.030
    for i, a in enumerate(response["action_solutions"]):
        a["action"]["code"] = ("F", "C")[i]
        a["total_frequency"] = (0.4, 0.6)[i]
        a["strategy"][HAND_TO_169["KK"]] = i
        a["strategy"][HAND_TO_169["AQo"]] = 1 - i
    with pytest.raises(ValueError):
        reader.accept(task, response)
    sample = reader.rare_response(task, response)
    assert "grid" not in sample and "back" not in reader.routes.nodes
    assert sample["hands"]["KK"]["reach"] == 0.018
    assert sample["hands"]["AQo"]["reach"] == 0.012
    assert sample["hands"]["KK"]["freq"] == [0, 1]
    response["action_solutions"][1]["total_frequency"] = 0.61
    with pytest.raises(ValueError):
        reader.rare_response(task, response)
    actor["range"] = [0.0] * 169
    with pytest.raises(ValueError):
        reader.rare_response(task, response)


def test_excerpt_can_explain_fold_mass_missing_from_an_existing_grid_without_replacing_it():
    from src.solver.strategy import HAND_TO_169
    from src.study.lesson_actions import LessonActions

    base, raw, catalogue = _line()
    base.pop("back")
    reader = LessonActions(base, catalogue)
    task = reader.quote("back", "bb", "R7")
    response = raw["back"][1]
    actor = response["players_info"][0]
    actor["range"] = [0.0] * 169
    actor["range"][HAND_TO_169["AKs"]] = 0.005
    for hand in ("ATo", "K9o", "KQo"):
        actor["range"][HAND_TO_169[hand]] = 0.001
    actor["total_combos"] = 0.056
    for i, row in enumerate(response["action_solutions"]):
        row["action"]["code"] = ("F", "C")[i]
        row["total_frequency"] = (0.642857, 0.357143)[i]
        row["strategy"][HAND_TO_169["AKs"]] = i
        for hand in ("ATo", "K9o", "KQo"):
            row["strategy"][HAND_TO_169[hand]] = 1 - i
    published = reader.accept(task, response)
    assert set(published["hands"]) == {"AKs"}
    with pytest.raises(ValueError, match="Duplicate"):
        reader.quote("other", "bb", "R7", excerpt=True)
    quoted = reader.quote("back", "bb", "R7", excerpt=True)
    excerpt = reader.rare_response(quoted, response)
    assert {k: v["reach"] for k, v in excerpt["hands"].items()} == {
        "AKs": .020, "ATo": .012, "K9o": .012, "KQo": .012,
    }
    assert set(published["hands"]) == {"AKs"}
    response["action_solutions"][1]["evs"][HAND_TO_169["AKs"]] += 1
    with pytest.raises(ValueError):
        reader.rare_response(quoted, response)


@pytest.mark.integration
def test_offline_batch_cannot_publish_only_a_parent_or_a_different_cached_price(
    tmp_path, monkeypatch
):
    import json

    from scripts.study_equity import _cache_path
    from scripts.study_expand_tables import FOLDER, PUBLISHED
    from scripts.study_lesson_actions import main

    monkeypatch.chdir(tmp_path)
    FOLDER.mkdir(parents=True)
    original, raw, catalogue = _line()
    for source in PUBLISHED:
        data = {"open": original["open"]} if source == "nodes" else {}
        (FOLDER / f"{source}.json").write_text(json.dumps(data))
    (FOLDER / "solutions.json").write_text(json.dumps(catalogue))
    plan = tmp_path / "plan.json"
    plan.write_text(json.dumps([["open", "R2-F-F-F-F-F-F", "bb"], ["bb", "R7", "back"]]))
    target = FOLDER / "lesson-actions.json"
    cache = tmp_path / "cache"
    cache.mkdir()

    def save(key, override=None):
        params, data = raw[key]
        _cache_path(cache, params).write_text(
            json.dumps({"params": override or params, "response": data, "is_null": False})
        )

    save("bb")
    save("back", raw["bb"][0])
    args = ["--cache-dir", str(cache)]
    with pytest.raises(ValueError):
        main(args + ["--append", str(plan)])
    assert json.loads(target.read_text()) == {}
    save("back")
    main(args + ["--append", str(plan)])
    rows = json.loads(target.read_text())
    assert rows["back"]["parent"] == "bb"
    assert len(rows["bb"]["hands"]) == 169
    main(args)
    rows["back"]["hands"]["AA"]["reach"] = 2
    target.write_text(json.dumps(rows))
    with pytest.raises(ValueError):
        main(args)
