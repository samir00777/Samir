"""The assistant: only facts from the content files, with limits, a budget and a cache."""

import json
from collections.abc import AsyncIterator
from typing import Any

import httpx
import pytest
import respx
from fastapi import FastAPI
from httpx import ASGITransport, AsyncClient
from sqlmodel import Session, create_engine, select

from api._core.config import Settings
from api._core.db import AskLog, database_url
from api._core.main import create_app
from api._core.services import assistant, content_loader, llm
from tests.api.conftest import MakeSettings

LLM = "https://llm.example/v1"
QUESTION = {"question": "Has he used Razorpay?"}


@pytest.fixture
def ask_settings(make_settings: MakeSettings) -> Settings:
    return make_settings(
        ask_enabled=True,
        llm_provider="other",
        llm_base_url=LLM,
        llm_api_key="k",
        llm_model="small-model",
        ask_daily_budget=9,
    )


@pytest.fixture
async def asking(ask_settings: Settings) -> AsyncIterator[AsyncClient]:
    app: FastAPI = create_app(ask_settings)
    async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as http:
        yield http


def streamed(*parts: str) -> httpx.Response:
    chunks = [{"choices": [{"delta": {"content": part}}]} for part in parts]
    lines = [f"data: {json.dumps(chunk)}\n\n" for chunk in [*chunks, {"choices": []}]]
    return httpx.Response(200, text=": ping\n\n" + "".join(lines) + "data: [DONE]\n\n")


def events(response: httpx.Response) -> list[tuple[str, Any]]:
    blocks = [block.split("\n") for block in response.text.strip().split("\n\n")]
    return [(name[len("event: ") :], json.loads(data[len("data: ") :])) for name, data in blocks]


async def test_it_is_off_until_it_is_switched_on(client: AsyncClient) -> None:
    response = await client.post("/api/ask", json=QUESTION)
    assert (response.status_code, response.json()["error"]["code"]) == (503, "ask_disabled")


@respx.mock
async def test_an_answer_streams_names_its_sources_and_is_remembered(
    asking: AsyncClient, ask_settings: Settings
) -> None:
    route = respx.post(f"{LLM}/chat/completions").mock(
        return_value=streamed("Yes, in PreLoved ", "[preloved] [made-up] [preloved].")
    )
    response = await asking.post("/api/ask", json=QUESTION)
    assert response.headers["content-type"].startswith("text/event-stream")
    source = {"id": "preloved", "title": "PreLoved", "url": "/work/preloved"}
    assert events(response) == [
        ("token", {"text": "Yes, in PreLoved "}),
        ("token", {"text": "[preloved] [made-up] [preloved]."}),
        ("sources", {"sources": [source]}),
    ]

    sent = json.loads(route.calls.last.request.content)
    assert (sent["model"], sent["max_tokens"], sent["stream"]) == ("small-model", 300, True)
    assert sent["messages"][1] == {"role": "user", "content": QUESTION["question"]}

    again = await asking.post("/api/ask", json={"question": " has he used  RAZORPAY "})
    assert events(again)[-1] == ("sources", {"sources": [source]})
    assert route.call_count == 1

    with Session(create_engine(database_url(ask_settings) or "")) as session:
        rows = list(session.exec(select(AskLog)))
    assert [row.sources for row in rows] == [["preloved"], ["preloved"]]


@respx.mock
@pytest.mark.parametrize("failure", [httpx.Response(500), httpx.Response(200, text="data: {\n\n")])
async def test_a_failing_model_ends_calmly(asking: AsyncClient, failure: httpx.Response) -> None:
    respx.post(f"{LLM}/chat/completions").mock(return_value=failure)
    [(name, data)] = events(await asking.post("/api/ask", json=QUESTION))
    assert name == "error"
    assert data["message"] == "The assistant isn’t available right now. Email Samir instead."


@respx.mock
async def test_a_visitor_has_8_questions_and_everyone_shares_a_budget(
    ask_settings: Settings,
) -> None:
    respx.post(f"{LLM}/chat/completions").mock(return_value=streamed("Yes."))
    app = create_app(ask_settings)

    async def ask(visitor: str) -> httpx.Response:
        transport = ASGITransport(app=app, client=(visitor, 1))
        async with AsyncClient(transport=transport, base_url="http://test") as http:
            return await http.post("/api/ask", json=QUESTION)

    for _ in range(8):
        assert (await ask("10.0.0.1")).status_code == 200
    limited = await ask("10.0.0.1")
    assert (limited.status_code, limited.json()["error"]["code"]) == (429, "rate_limited")
    assert (await ask("10.0.0.2")).status_code == 200
    paused = await ask("10.0.0.2")
    assert (paused.status_code, paused.json()["error"]["code"]) == (503, "ask_paused")


@pytest.mark.parametrize("question", ["", "ab", "x" * 401])
async def test_questions_have_a_sensible_length(asking: AsyncClient, question: str) -> None:
    response = await asking.post("/api/ask", json={"question": question})
    assert response.status_code == 422
    assert list(response.json()["error"]["fields"]) == ["question"]


def test_the_model_sees_published_facts_and_no_phone_number() -> None:
    context = assistant.build_context()
    for project in content_loader.list_projects():
        assert f"[{project.slug}]" in context
    assert "[skystay]" not in context
    assert "[task-api]" not in context
    assert content_loader.load_profile().phone[-5:] not in context
    assert "<" not in assistant.SYSTEM_PROMPT


def test_every_source_leads_to_a_real_page() -> None:
    urls = {source.url.split("#")[0] for source in assistant.sources().values()}
    slugs = {project.slug for project in content_loader.list_projects()}
    assert urls == {"/", "/about"} | {f"/work/{slug}" for slug in slugs}


def test_an_unknown_provider_needs_an_address(make_settings: MakeSettings) -> None:
    with pytest.raises(ValueError, match="LLM_BASE_URL"):
        llm.LanguageModel(make_settings(llm_provider="unknown"))
    assert llm.LanguageModel(make_settings(llm_provider="gemini"))._url.startswith(
        "https://generativelanguage.googleapis.com/"
    )
