"""Talks to a language model. The provider is a setting, not code."""

import json
import logging
from collections.abc import AsyncIterator
from typing import Any

import httpx

from api._core.config import Settings

log = logging.getLogger("api")

MAX_OUTPUT_TOKENS = 300
TIMEOUT_SECONDS = 20

BASE_URLS = {
    "gemini": "https://generativelanguage.googleapis.com/v1beta/openai",
    "openai": "https://api.openai.com/v1",
}
"""Any other service that speaks the same protocol works through LLM_BASE_URL."""


class LanguageModelError(Exception):
    """The language model did not answer."""


class LanguageModel:
    """Streams an answer from any service that speaks the OpenAI chat protocol."""

    def __init__(self, settings: Settings) -> None:
        provider = settings.llm_provider.lower()
        base = settings.llm_base_url or BASE_URLS.get(provider, "")
        if not base:
            raise ValueError(f"Set LLM_BASE_URL for the provider {provider!r}")
        self._url = f"{base.rstrip('/')}/chat/completions"
        self._model = settings.llm_model
        self._limit = "max_completion_tokens" if provider == "openai" else "max_tokens"
        key = settings.llm_api_key
        self._headers = {"Authorization": f"Bearer {key.get_secret_value() if key else ''}"}

    async def stream(self, system: str, question: str) -> AsyncIterator[str]:
        body: dict[str, Any] = {
            "model": self._model,
            "stream": True,
            self._limit: MAX_OUTPUT_TOKENS,
            "messages": [
                {"role": "system", "content": system},
                {"role": "user", "content": question},
            ],
        }
        try:
            async with (
                httpx.AsyncClient(timeout=TIMEOUT_SECONDS) as http,
                http.stream("POST", self._url, headers=self._headers, json=body) as response,
            ):
                response.raise_for_status()
                async for line in response.aiter_lines():
                    text = _delta(line)
                    if text:
                        yield text
        except (httpx.HTTPError, ValueError, KeyError) as error:
            log.warning("assistant unavailable", extra={"detail": type(error).__name__})
            raise LanguageModelError from error


def _delta(line: str) -> str:
    """The new words in one line of the stream."""
    data = line.removeprefix("data:").strip()
    if not line.startswith("data:") or data == "[DONE]":
        return ""
    choices = json.loads(data).get("choices") or [{}]
    return str((choices[0].get("delta") or {}).get("content") or "")
