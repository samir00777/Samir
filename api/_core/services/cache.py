"""Keeps JSON values for a while: in Redis when it is set up, otherwise in memory."""

import json
import logging
import time
from typing import Any

from api._core.services.redis import Redis, RedisError

log = logging.getLogger("api")

MAX_ENTRIES = 500


class Cache:
    def __init__(self, redis: Redis | None = None) -> None:
        self._redis = redis
        self._memory: dict[str, tuple[float, str]] = {}

    async def get(self, key: str) -> Any | None:
        """The value, or None when it is unknown, too old or out of reach."""
        if self._redis:
            try:
                raw = await self._redis.command("GET", key)
                return None if raw is None else json.loads(raw)
            except RedisError as error:
                log.warning("cache unavailable", extra={"detail": str(error)})
        expires, text = self._memory.get(key, (0.0, ""))
        return json.loads(text) if expires > time.monotonic() else None

    async def set(self, key: str, value: Any, seconds: int) -> None:
        text = json.dumps(value)
        if self._redis:
            try:
                await self._redis.command("SET", key, text, "EX", seconds)
            except RedisError as error:
                log.warning("cache unavailable", extra={"detail": str(error)})
        if len(self._memory) >= MAX_ENTRIES:
            self._memory.pop(next(iter(self._memory)))
        self._memory[key] = (time.monotonic() + seconds, text)
