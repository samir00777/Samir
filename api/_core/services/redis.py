"""A small client for Upstash Redis, which speaks JSON over HTTPS."""

from typing import Any

import httpx

from api._core.config import Settings


class RedisError(Exception):
    """Redis did not answer, or it refused the command."""


class Redis:
    def __init__(self, url: str, token: str) -> None:
        self._url = url
        self._headers = {"Authorization": f"Bearer {token}"}

    async def command(self, *parts: str | int) -> Any:
        try:
            async with httpx.AsyncClient(timeout=3) as http:
                response = await http.post(self._url, headers=self._headers, json=list(parts))
                response.raise_for_status()
                answer = response.json()
        except (httpx.HTTPError, ValueError) as error:
            raise RedisError(type(error).__name__) from error
        if "error" in answer:
            raise RedisError(str(answer["error"]))
        return answer.get("result")


def connect_redis(settings: Settings) -> Redis | None:
    token = settings.upstash_redis_rest_token
    if not settings.upstash_redis_rest_url or token is None:
        return None
    return Redis(settings.upstash_redis_rest_url, token.get_secret_value())
