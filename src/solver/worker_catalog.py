"""Load only the public stack configuration selected by this solver invocation."""
from contextvars import ContextVar
from functools import lru_cache

binding = ContextVar("catalog_binding")


class StackModes:
    @staticmethod
    @lru_cache(maxsize=10)
    def get(name):
        from pyodide.ffi import run_sync
        return run_sync(binding.get().mode(name))


ROWS = StackModes()
