"""Isolated companion router, without starting other services."""
from starlette.applications import Starlette
from starlette.routing import Route

from src.companion.api import dispatch


def create_app(pool):
    app = Starlette(routes=[Route("/v1/{path:path}", dispatch, methods=["POST"])])
    app.state.pool = pool
    return app
