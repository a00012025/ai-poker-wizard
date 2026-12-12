from pathlib import Path

import pytest


def pytest_collection_modifyitems(items):
    """Keep external-data checks out of the offline default suite."""
    for item in items:
        path = Path(str(item.path))
        if "ocr" in path.parts or path.name.startswith("test_ocr_"):
            item.add_marker(pytest.mark.ocr)
