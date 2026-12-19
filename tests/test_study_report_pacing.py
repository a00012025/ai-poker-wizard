from unittest.mock import Mock

import pytest
from requests import HTTPError, Response


def limited(code, retry_after=None):
    response = Response()
    response.status_code = code
    if retry_after:
        response.headers["Retry-After"] = retry_after
    return HTTPError(response=response)


def test_report_pacing_also_applies_between_flop_decisions():
    from src.study.report_pacing import paced

    source = Mock(
        side_effect=[
            {"ok": 1},
            limited(429),
            limited(429),
            limited(429, "1080"),
            {"ok": 2},
        ]
    )
    waits = []
    fetch = paced(source, wait=waits.append)
    assert fetch("oop") == {"ok": 1}
    assert fetch("ip") == {"ok": 2}
    assert waits == [3, 240, 480, 1080]


def test_never_auto_retry_auth_errors():
    from src.study.report_pacing import paced

    source = Mock(side_effect=limited(401))
    with pytest.raises(HTTPError):
        paced(source, wait=lambda _: pytest.fail("retry"))("oop")
    assert source.call_count == 1
