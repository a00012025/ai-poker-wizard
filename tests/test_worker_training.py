import asyncio
from types import SimpleNamespace

import pytest

from src.companion.training import worker_training
from src.gtow.api import request_scope


@pytest.mark.parametrize("actor,member", [(84, 85), (85, 84)])
def test_training_rejects_mismatched_solver_or_database(actor, member):
    with request_scope(actor, lambda *args: pytest.fail("unexpected solver request")):
        with pytest.raises(ValueError, match="Mismatched"):
            asyncio.run(worker_training(84, "training/start", {}, None, SimpleNamespace(uid=member)))
