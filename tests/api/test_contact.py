"""The contact form: stored, emailed, and protected from bots."""

import asyncio
import logging
from datetime import UTC, datetime, timedelta
from typing import Any

import pytest
from fastapi import FastAPI
from httpx import AsyncClient
from sqlalchemy import text
from sqlmodel import Session, create_engine, select

from api._core.config import Settings
from api._core.db import AskLog, ContactMessage, database_url
from api._core.routers import contact
from api._core.security import JsonLogFormatter
from api._core.services.container import Services
from tests.api.conftest import FakeMailer

FORM: dict[str, Any] = {
    "name": "Asha",
    "email": "asha@example.com",
    "company": "Example Ltd",
    "reason": "internship",
    "message": "We have a Django internship open.",
    "website": "",
    "elapsed_ms": 9_000,
}


def stored(settings: Settings) -> list[ContactMessage]:
    engine = create_engine(database_url(settings) or "")
    ContactMessage.metadata.create_all(engine)
    with Session(engine) as session:
        return list(session.exec(select(ContactMessage)))


async def test_a_message_is_stored_and_emailed(
    client: AsyncClient, settings: Settings, mailer: FakeMailer
) -> None:
    response = await client.post("/api/contact", json=FORM, headers={"User-Agent": "test"})
    assert (response.status_code, response.json()) == (201, {"status": "sent"})

    [row] = stored(settings)
    assert (row.name, row.reason, row.status, row.user_agent) == (
        "Asha",
        "internship",
        "emailed",
        "test",
    )
    assert len(row.visitor_hash) == 64
    assert "127.0.0.1" not in row.visitor_hash

    to_samir, to_sender = mailer.sent
    assert to_samir.to == settings.contact_to_email
    assert to_samir.reply_to == "asha@example.com"
    assert to_samir.subject == "New message from Asha (Internship)"
    assert "Example Ltd" in to_samir.text
    assert to_sender.to == "asha@example.com"
    assert FORM["message"] not in to_sender.text


async def test_a_new_message_deletes_everything_older_than_a_year(
    client: AsyncClient, settings: Settings
) -> None:
    def written(days_ago: int) -> dict[str, Any]:
        return {"created_at": datetime.now(UTC) - timedelta(days=days_ago), "visitor_hash": "x"}

    url = database_url(settings) or ""
    engine = create_engine(url)
    ContactMessage.metadata.create_all(engine)
    with Session(engine) as session:
        for name, days_ago in (("old", 366), ("recent", 364)):
            session.add(
                ContactMessage(
                    name=name, email="a@b.co", reason="other", message="m", **written(days_ago)
                )
            )
            session.add(AskLog(question=name, answer="a", latency_ms=1, **written(days_ago)))
        session.commit()

    assert (await client.post("/api/contact", json=FORM)).status_code == 201

    assert {row.name for row in stored(settings)} == {"recent", "Asha"}
    with Session(engine) as session:
        assert [row.question for row in session.exec(select(AskLog))] == ["recent"]


async def test_a_bot_that_fills_the_trap_learns_nothing(
    client: AsyncClient, settings: Settings, mailer: FakeMailer
) -> None:
    response = await client.post("/api/contact", json=FORM | {"website": "https://spam.example"})
    assert (response.status_code, response.json()) == (201, {"status": "sent"})
    assert stored(settings) == []
    assert mailer.sent == []


async def test_a_form_sent_too_fast_is_refused(client: AsyncClient, mailer: FakeMailer) -> None:
    response = await client.post("/api/contact", json=FORM | {"elapsed_ms": 2_999})
    assert response.status_code == 422
    assert response.json()["error"]["code"] == "too_fast"
    assert mailer.sent == []


@pytest.mark.parametrize(
    ("change", "message"),
    [
        ({"email": "asha@"}, "Enter an email address like name@example.com."),
        ({"name": "A"}, "Enter your name, between 2 and 80 characters."),
        ({"name": "Asha\nBcc: x@example.com"}, "Enter your name, between 2 and 80 characters."),
        ({"message": " short             "}, "Write between 20 and 4,000 characters."),
        ({"reason": "spam"}, "Choose a reason."),
        ({"company": "x" * 121}, "Keep the company under 120 characters."),
    ],
)
async def test_each_field_explains_what_is_wrong(
    client: AsyncClient, change: dict[str, str], message: str
) -> None:
    response = await client.post("/api/contact", json=FORM | change)
    assert response.status_code == 422
    assert response.json()["error"]["fields"] == {next(iter(change)): message}


async def test_the_sixth_message_in_an_hour_has_to_wait(client: AsyncClient) -> None:
    for _ in range(5):
        assert (await client.post("/api/contact", json=FORM)).status_code == 201
    response = await client.post("/api/contact", json=FORM)
    assert response.status_code == 429
    assert response.json()["error"]["message"] == "Too many messages. Try again in 60 minutes."


async def test_a_failed_email_is_not_called_sent(
    client: AsyncClient, settings: Settings, mailer: FakeMailer
) -> None:
    mailer.error = RuntimeError("no service")
    response = await client.post("/api/contact", json=FORM)
    assert (response.status_code, response.json()["error"]["code"]) == (502, "email_failed")
    [row] = stored(settings)
    assert row.status == "email_failed"


async def test_a_silent_email_service_is_not_waited_for(
    client: AsyncClient, mailer: FakeMailer, monkeypatch: pytest.MonkeyPatch
) -> None:
    async def hang(_: object) -> None:
        await asyncio.sleep(30)

    monkeypatch.setattr(contact, "SEND_SECONDS", 0.05)
    monkeypatch.setattr(mailer, "send", hang)
    assert (await client.post("/api/contact", json=FORM)).status_code == 502


async def test_a_broken_database_does_not_stop_the_email(
    client: AsyncClient, services: Services, mailer: FakeMailer, monkeypatch: pytest.MonkeyPatch
) -> None:
    def fail(_: object) -> None:
        raise OSError("database is down")

    monkeypatch.setattr(services.database, "save", fail)
    assert (await client.post("/api/contact", json=FORM)).status_code == 201
    assert len(mailer.sent) == 2


async def test_a_failed_query_keeps_the_message_out_of_the_logs(
    client: AsyncClient, services: Services, caplog: pytest.LogCaptureFixture
) -> None:
    assert services.database is not None
    with services.database._engine.begin() as connection:
        connection.execute(text("DROP TABLE contact_message"))
    logger = logging.getLogger("api")
    logger.addHandler(caplog.handler)
    try:
        assert (await client.post("/api/contact", json=FORM)).status_code == 201
    finally:
        logger.removeHandler(caplog.handler)
    lines = "\n".join(JsonLogFormatter().format(record) for record in caplog.records)
    assert "message not stored" in lines
    for private in (FORM["name"], FORM["email"], FORM["message"]):
        assert private not in lines


async def test_it_works_without_a_database_and_without_a_confirmation(
    client: AsyncClient, app: FastAPI, mailer: FakeMailer, monkeypatch: pytest.MonkeyPatch
) -> None:
    app.state.services.database = None
    send = mailer.send

    async def only_the_first(email: Any) -> None:
        if mailer.sent:
            raise RuntimeError("the sender's address bounced")
        await send(email)

    monkeypatch.setattr(mailer, "send", only_the_first)
    assert (await client.post("/api/contact", json=FORM)).status_code == 201
