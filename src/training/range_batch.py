"""Checkpoint the union of solver ranges before a Worker runs out of subrequests."""

import hashlib


class RangePause(Exception):
    def __init__(self, cursor):
        super().__init__("Preflop range has more nodes")
        self.cursor = cursor


class RangeBatch:
    """Resume deterministic depth/seat traversal without storing hands or solver bodies."""

    def __init__(self, cursor=None, provider=None):
        self.cursor = cursor or {"processed": 0, "groups": [], "raises": {}}
        self.provider = provider
        self.remaining = 30

    def check_target(self, url):
        key = hashlib.sha256(url.encode()).hexdigest()
        if self.cursor.setdefault("target", key) != key:
            raise ValueError("Training scope changed during range lookup")

    def reserve(self):
        # Leave room for a complete provider retry sequence and drill persistence.
        if not self.remaining or getattr(self.provider, "requests", 0) >= 32:
            raise RangePause(self.cursor)
        self.remaining -= 1
