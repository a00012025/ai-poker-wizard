import pytest


def pytest_addoption(parser):
    parser.addoption("--layer", choices=("unit", "integration", "e2e"),
                     help="Limit the selected suite without changing external-service filters")


@pytest.hookimpl(tryfirst=True)
def pytest_collection_modifyitems(config, items):
    selected = config.getoption("--layer")
    excluded = []
    for item in items:
        if "ocr" in item.path.parts or item.path.name.startswith("test_ocr_"):
            item.add_marker(pytest.mark.ocr)
        layers = {m.name for m in item.iter_markers() if m.name in ("unit", "integration", "e2e")}
        if len(layers) > 1:
            raise pytest.UsageError(f"Conflicting test layers for {item.nodeid}")
        if not layers:
            item.add_marker(pytest.mark.unit)
        if selected and not item.get_closest_marker(selected):
            excluded.append(item)
    if excluded:
        config.hook.pytest_deselected(items=excluded)
        items[:] = [item for item in items if item.get_closest_marker(selected)]
