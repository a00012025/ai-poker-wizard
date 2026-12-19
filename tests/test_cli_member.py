"""Local ledger commands must not mix the operator's files and another user's account."""
import os
from unittest.mock import patch

import pytest

from scripts import cli_runtime
from src.ledger import archive


def test_local_member_disallows_ambiguous_identity(monkeypatch):
    monkeypatch.delenv("GTOW_USER_ID", raising=False)
    monkeypatch.delenv("OWNER_CHAT_ID", raising=False)
    with pytest.raises(ValueError):
        cli_runtime.configure_member()


@patch.dict(os.environ)
def test_local_member_separates_archives_and_reports():
    os.environ["OWNER_CHAT_ID"] = "123"
    os.environ.pop("GTOW_USER_ID", None)
    os.environ["APW_STATELESS"] = "0"
    assert cli_runtime.configure_member() == 123
    assert cli_runtime.data_root() == cli_runtime.ROOT / "data"
    os.environ["GTOW_USER_ID"] = "99"
    assert cli_runtime.configure_member() == 99
    assert archive.cloud()
    assert cli_runtime.data_root() == cli_runtime.ROOT / "data" / "members" / "99"
