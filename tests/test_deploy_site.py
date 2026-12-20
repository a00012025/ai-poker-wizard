"""Only the compiler's six public module bodies may enter the site upload."""
import base64
import gzip
import json

import pytest

from scripts import deploy_site


@pytest.mark.parametrize("change", [
    "extra", "missing", "empty", "number", "binary",
    "missing_boards", "empty_boards", "invalid_base64", "not_gzip", "truncated_member",
])
def test_unexpected_site_output_is_not_uploaded(tmp_path, monkeypatch, change):
    parts = {name: "module" for name in ("site.js", "study-index.js", "study-pages.js", "study-program.js", "study-data.txt")}
    parts["study-boards.bin"] = base64.b64encode(gzip.compress(b"board")).decode("ascii")
    if change == "extra":
        parts["scratch.txt"] = "must stay local"
    if change == "missing":
        del parts["study-program.js"]
    if change == "empty":
        parts["study-data.txt"] = ""
    if change == "number":
        parts["site.js"] = 42
    if change == "missing_boards":
        del parts["study-boards.bin"]
    if change == "empty_boards":
        parts["study-boards.bin"] = ""
    if change == "invalid_base64":
        parts["study-boards.bin"] += "!"
    if change == "not_gzip":
        parts["study-boards.bin"] = "dGV4dA=="
    if change == "truncated_member":
        packed = gzip.compress(b"first") + gzip.compress(b"last")[:-3]
        parts["study-boards.bin"] = base64.b64encode(packed).decode("ascii")
    data = b"\xff" if change == "binary" else json.dumps(parts).encode("utf-8")
    monkeypatch.setattr(deploy_site.subprocess, "check_output", lambda *a, **kw: data)
    with pytest.raises(ValueError):
        deploy_site.bundle(tmp_path)
