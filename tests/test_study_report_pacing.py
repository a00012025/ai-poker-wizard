from unittest.mock import Mock

import pytest
from requests import HTTPError, Response


def limited(code, retry_after=None):
    response = Response()
    response.status_code = code
    if retry_after:
        response.headers["Retry-After"] = retry_after
    return HTTPError(response=response)


def test_ordinary_spot_exports_still_back_off_before_retrying_the_same_decision():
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
    assert fetch("first spot") == {"ok": 1}
    assert fetch("second spot") == {"ok": 2}
    assert waits == [3, 240, 480, 1080]
    assert [c.args[0] for c in source.call_args_list] == ["first spot"] + 4 * ["second spot"]


def test_never_auto_retry_auth_errors():
    from src.study.report_pacing import paced

    source = Mock(side_effect=limited(401))
    with pytest.raises(HTTPError):
        paced(source, wait=lambda _: pytest.fail("retry"))("oop")
    assert source.call_count == 1
