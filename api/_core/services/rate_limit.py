"""A sliding window per visitor: in Redis when it is set up, otherwise in memory."""

import logging
import math
import secrets
import time
from collections import deque
from dataclasses import dataclass

from api._core.errors import ApiError
from api._core.services.redis import Redis, RedisError

log = logging.getLogger("api")

MAX_VISITORS = 5_000

# Counting and adding happen in one step, so two requests at once cannot both take the last place.
SLIDING_WINDOW = """
local now, window, limit = tonumber(ARGV[1]), tonumber(ARGV[2]), tonumber(ARGV[3])
redis.call('ZREMRANGEBYSCORE', KEYS[1], 0, now - window)
local count = redis.call('ZCARD', KEYS[1])
if count >= limit then
  local oldest = redis.call('ZRANGE', KEYS[1], 0, 0, 'WITHSCORES')
  return math.max(1, tonumber(oldest[2]) + window - now)
end
redis.call('ZADD', KEYS[1], now, ARGV[4])
redis.call('PEXPIRE', KEYS[1], window)
return 0
"""


@dataclass(frozen=True)
class Limit:
    name: str
    requests: int
    seconds: int


API_LIMIT = Limit("api", 60, 60)
CONTACT_LIMIT = Limit("contact", 5, 3_600)
ASK_LIMIT = Limit("ask", 8, 3_600)


class RateLimiter:
    def __init__(self, redis: Redis | None = None) -> None:
        self._redis = redis
        self._memory: dict[str, deque[float]] = {}

    async def wait_seconds(self, limit: Limit, visitor: str) -> int:
        """0 when the request may pass, otherwise the seconds until the next one may."""
        key = f"limit:{limit.name}:{visitor}"
        if self._redis:
            now = int(time.time() * 1000)
            member = f"{now}-{secrets.token_hex(4)}"
            window = limit.seconds * 1000
            try:
                wait = await self._redis.command(
                    "EVAL", SLIDING_WINDOW, 1, key, now, window, limit.requests, member
                )
                return math.ceil(int(wait) / 1000)
            except RedisError as error:
                log.warning("rate limit uses memory", extra={"detail": str(error)})
        return self._wait_in_memory(key, limit)

    def _wait_in_memory(self, key: str, limit: Limit) -> int:
        now = time.monotonic()
        times = self._memory.setdefault(key, deque())
        while times and times[0] <= now - limit.seconds:
            times.popleft()
        if len(times) >= limit.requests:
            return max(1, math.ceil(times[0] + limit.seconds - now))
        times.append(now)
        if len(self._memory) > MAX_VISITORS:
            self._memory.pop(next(iter(self._memory)))
        return 0


def too_many(wait: int, what: str) -> ApiError:
    minutes = math.ceil(wait / 60)
    unit = "minute" if minutes == 1 else "minutes"
    message = f"Too many {what}. Try again in {minutes} {unit}."
    return ApiError(429, "rate_limited", message, headers={"Retry-After": str(wait)})
