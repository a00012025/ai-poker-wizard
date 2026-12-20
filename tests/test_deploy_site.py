"""Only the compiler's five public module bodies may enter the site upload."""
import json

import pytest

from scripts import deploy_site


@pytest.mark.parametrize("change", ["extra", "missing", "empty", "number", "binary"])
def test_unexpected_site_output_is_not_uploaded(tmp_path, monkeypatch, change):
    parts = {name: "module" for name in ("site.js", "study-index.js", "study-pages.js", "study-program.js", "study-data.txt")}
    if change == "extra":
        parts["scratch.txt"] = "must stay local"
    if change == "missing":
        del parts["study-program.js"]
    if change == "empty":
        parts["study-data.txt"] = ""
    if change == "number":
        parts["site.js"] = 42
    data = b"\xff" if change == "binary" else json.dumps(parts).encode("utf-8")
    monkeypatch.setattr(deploy_site.subprocess, "check_output", lambda *a, **kw: data)
    with pytest.raises(ValueError):
        deploy_site.bundle(tmp_path)
