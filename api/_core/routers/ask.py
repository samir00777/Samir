"""POST /api/ask: an answer about Samir's work, as a stream of events."""

import json
import logging
import time
from collections.abc import AsyncIterator
from dataclasses import asdict
from typing import Any

import sentry_sdk
from fastapi import APIRouter
from fastapi.responses import StreamingResponse
from starlette.concurrency import run_in_threadpool

from api._core.db import AskLog
from api._core.errors import ApiError, documented
from api._core.models.requests import AskIn
from api._core.services.assistant import cited_sources, instructions, question_key
from api._core.services.container import Services, ServicesDep, VisitorDep
from api._core.services.llm import LanguageModel, LanguageModelError
from api._core.services.rate_limit import ASK_LIMIT, Limit, too_many

log = logging.getLogger("api")

router = APIRouter(tags=["Assistant"])

DAY = 24 * 3_600
UNAVAILABLE = "The assistant isn’t available right now. Email Samir instead."


def event(name: str, data: dict[str, Any]) -> str:
    return f"event: {name}\ndata: {json.dumps(data, ensure_ascii=False)}\n\n"


async def _answer(question: str, visitor: str, services: Services) -> AsyncIterator[str]:
    started = time.perf_counter()
    key = question_key(question)
    answer = await services.cache.get(key)
    if answer is not None:
        yield event("token", {"text": answer})
    else:
        parts: list[str] = []
        try:
            async for text in LanguageModel(services.settings).stream(instructions(), question):
                parts.append(text)
                yield event("token", {"text": text})
        except LanguageModelError:
            yield event("error", {"message": UNAVAILABLE})
            return
        answer = "".join(parts)
        await services.cache.set(key, answer, DAY)

    found = cited_sources(answer)
    yield event("sources", {"sources": [asdict(source) for source in found]})
    if services.database is None:
        return
    row = AskLog(
        question=question,
        answer=answer,
        sources=[source.id for source in found],
        visitor_hash=visitor,
        latency_ms=round((time.perf_counter() - started) * 1000),
    )
    try:
        await run_in_threadpool(services.database.save, row)
    except Exception as error:
        sentry_sdk.capture_exception(error)
        log.exception("question not stored")


@router.post(
    "/ask",
    summary="Ask about Samir's work",
    response_class=StreamingResponse,
    responses=documented(413, 415, 422, 429, 503)
    | {200: {"content": {"text/event-stream": {}}, "description": "Events: token, sources"}},
)
async def ask(ask_in: AskIn, services: ServicesDep, visitor: VisitorDep) -> StreamingResponse:
    if not services.settings.ask_is_on:
        raise ApiError(503, "ask_disabled", "The assistant is switched off.")
    wait = await services.limiter.wait_seconds(ASK_LIMIT, visitor)
    if wait:
        raise too_many(wait, "questions")
    budget = Limit("ask-day", services.settings.ask_daily_budget, DAY)
    if await services.limiter.wait_seconds(budget, "everyone"):
        raise ApiError(503, "ask_paused", "The assistant has answered enough for today.")
    return StreamingResponse(
        _answer(ask_in.question, visitor, services),
        media_type="text/event-stream",
        headers={"X-Accel-Buffering": "no"},
    )
