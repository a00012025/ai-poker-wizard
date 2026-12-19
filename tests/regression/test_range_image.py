import pytest

from src.solver.range_image import _legend_labels


@pytest.mark.parametrize("street,codes,labels", [
    ("turn", ["X", "R5.2", "R8.7"], ("Check", "Bet", False)),
    ("turn", ["F", "C", "R12"], ("Call", "Raise", True)),
    ("preflop", ["F", "R2.5"], ("Call", "Raise", True)),
    ("preflop", ["X", "R3"], ("Check", "Raise", False)),
])
def test_range_legend_distinguishes_first_bet_from_raise(street, codes, labels):
    actions = [{"action": {"code": code}} for code in codes]
    assert _legend_labels(actions, {"current_street": {"type": street}}) == labels


def test_range_png_without_native_packages(tmp_path):
    import io
    import json
    from pathlib import Path
    import subprocess
    import sys

    from PIL import Image

    data = {
        "players_info": [{"player": {"position":"CO"}, "simple_hand_counters":{
            "AKs":{"actions_total_frequencies":{"F":.25,"R2":.25,"C":.25,"RAI":.25}},
            "AKo":{"actions_total_frequencies":{"R2":1}},
            "22":{"actions_total_frequencies":{"F":1}},
        }}],
        "action_solutions":[{"action":{"code":code}} for code in ("F","C","R2","RAI")],
    }
    png = subprocess.check_output([sys.executable, "-S", "-B", "-c", """
import json,sys
sys.path.insert(0,sys.argv[1])
from src.solver.range_image import generate_range_grid
sys.stdout.buffer.write(generate_range_grid(json.load(sys.stdin), "CO", "CO Flop | A♠️K♥️Q🔷"))
""", str(Path(__file__).resolve().parents[2])], input=json.dumps(data).encode(), cwd=tmp_path)
    img = Image.open(io.BytesIO(png)).convert("RGB")
    assert img.size == (730,785)
    assert [img.getpixel((74+i,82)) for i in [0,12,13,25,26,38,39,51]] == [
        (200,40,40)]*2+[(220,140,30)]*2+[(34,139,34)]*2+[(40,60,100)]*2
    assert img.getpixel((26,138)) == (220,140,30)
    assert img.getpixel((708,710)) == (40,60,100)
    assert img.getpixel((22,52)) == (50,50,50)
    assert any(rgb == (255,255,255) for _, rgb in img.crop((74,50,126,78)).getcolors())
    assert len(img.crop((0,0,730,30)).getcolors()) >= 5
