"""Email, database, Redis, limits, cache, visitor hashing and error tracking."""

import json
from collections.abc import Iterator
from typing import Any

import aiosmtplib
import httpx
import pytest
import resend
import respx
import sentry_sdk
from pydantic import SecretStr
from starlette.requests import HTTPConnection

from api._core import db
from api._core.main import create_app
from api._core.models.requests import ContactIn
from api._core.security import client_ip, visitor_hash
from api._core.services import mailer as mail
from api._core.services import rate_limit
from api._core.services.cache import MAX_ENTRIES, Cache
from api._core.services.rate_limit import Limit, RateLimiter
from api._core.services.redis import connect_redis
from tests.api.conftest import MakeSettings
from tests.api.test_contact import FORM

REDIS = "https://redis.example"
# Up here, because an error report quotes the source lines around the error.
VISITOR_IP = "203.0.113.9"
VISITOR_HEADERS = {"User-Agent": "visitor-browser", "Cookie": "id=visitor-cookie"}
VISITOR_PATH = "/api/contact?q=visitor-query"
CONTACT = ContactIn.model_validate(FORM | {"name": "<b>Asha</b>"})


def connection(ip: str, forwarded: str = "") -> HTTPConnection:
    headers = [(b"x-forwarded-for", forwarded.encode())] if forwarded else []
    return HTTPConnection({"type": "http", "client": (ip, 1), "headers": headers})


# --- email ---


def test_the_right_mailer_is_chosen(make_settings: MakeSettings) -> None:
    resend_keys = {"resend_api_key": "re_x", "contact_from_email": "site@example.com"}
    smtp = {"smtp_host": "smtp.example.com", "smtp_user": "me@example.com", "smtp_password": "x"}
    assert isinstance(mail.create_mailer(make_settings(**resend_keys)), mail.ResendMailer)
    assert isinstance(mail.create_mailer(make_settings(**smtp)), mail.SmtpMailer)
    assert isinstance(mail.create_mailer(make_settings()), mail.LogMailer)
    production = make_settings(environment="production")
    assert isinstance(mail.create_mailer(production), mail.NoMailer)


async def test_without_a_service_only_development_pretends_to_send() -> None:
    email = mail.notification(CONTACT, "samir@example.com")
    await mail.LogMailer().send(email)
    with pytest.raises(mail.MailerNotReady):
        await mail.NoMailer().send(email)


async def test_resend_gets_text_and_harmless_html(monkeypatch: pytest.MonkeyPatch) -> None:
    calls: list[Any] = []
    monkeypatch.setattr(resend.Emails, "send", calls.append)
    sender = mail.ResendMailer("re_x", "site@example.com")
    await sender.send(mail.notification(CONTACT, "samir@example.com"))
    [params] = calls
    assert params["from"] == "site@example.com"
    assert params["reply_to"] == "asha@example.com"
    assert "<b>" not in params["html"]
    assert "&lt;b&gt;Asha" in params["html"]


@pytest.mark.parametrize(("port", "use_tls"), [(465, True), (587, False)])
async def test_smtp_always_encrypts(
    monkeypatch: pytest.MonkeyPatch, port: int, use_tls: bool
) -> None:
    calls: list[tuple[Any, dict[str, Any]]] = []

    async def send(message: Any, **options: Any) -> None:
        calls.append((message, options))

    monkeypatch.setattr(aiosmtplib, "send", send)
    smtp = mail.SmtpMailer("smtp.example.com", port, "me", "secret", "me@example.com")
    await smtp.send(mail.confirmation(CONTACT, "samir@example.com"))
    [(message, options)] = calls
    assert message["Reply-To"] == "samir@example.com"
    assert (options["use_tls"], options["start_tls"]) == (use_tls, not use_tls)


# --- database ---


def test_the_database_address_fits_the_place(make_settings: MakeSettings) -> None:
    neon = make_settings(database_url="postgres://me:pw@neon.example/site?sslmode=require")
    assert db.database_url(neon) == "postgresql+psycopg://me:pw@neon.example/site?sslmode=require"
    assert db.database_url(make_settings(database_url=None, vercel=True)) is None
    local = db.database_url(make_settings(database_url=None))
    assert local is not None
    assert local.endswith("/.data/local.db")


# --- visitors ---


def test_visitors_are_told_apart_but_not_known(make_settings: MakeSettings) -> None:
    local, vercel = make_settings(), make_settings(vercel=True)
    visitor = connection("10.0.0.1", forwarded="203.0.113.9, 10.0.0.1")
    assert client_ip(visitor, local) == "10.0.0.1"  # anyone can send this header
    assert client_ip(visitor, vercel) == "203.0.113.9"
    assert client_ip(connection("10.0.0.1"), vercel) == "10.0.0.1"

    first = visitor_hash(visitor, vercel)
    assert first == visitor_hash(visitor, vercel)
    assert first != visitor_hash(visitor, make_settings(vercel=True, ip_hash_salt="other"))
    assert "203" not in first[:3] or len(first) == 64


# --- limits and cache ---


async def test_the_window_slides(monkeypatch: pytest.MonkeyPatch) -> None:
    now = 1000.0
    monkeypatch.setattr(rate_limit.time, "monotonic", lambda: now)
    limiter, limit = RateLimiter(), Limit("test", 2, 60)
    assert await limiter.wait_seconds(limit, "a") == 0
    now += 30
    assert await limiter.wait_seconds(limit, "a") == 0
    assert await limiter.wait_seconds(limit, "a") == 30
    assert await limiter.wait_seconds(limit, "b") == 0
    now += 31
    assert await limiter.wait_seconds(limit, "a") == 0
    assert await limiter.wait_seconds(limit, "a") == 29


async def test_memory_stays_small(monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.setattr(rate_limit, "MAX_VISITORS", 3)
    limiter, limit = RateLimiter(), Limit("test", 1, 60)
    for visitor in "abcdef":
        await limiter.wait_seconds(limit, visitor)
    assert len(limiter._memory) <= 4
    cache = Cache()
    for number in range(MAX_ENTRIES + 5):
        await cache.set(str(number), number, 60)
    assert len(cache._memory) == MAX_ENTRIES
    assert await cache.get("0") is None
    assert await cache.get(str(MAX_ENTRIES)) == MAX_ENTRIES


@pytest.fixture
def redis_settings(make_settings: MakeSettings) -> Any:
    return make_settings(upstash_redis_rest_url=REDIS, upstash_redis_rest_token="t")


@respx.mock
async def test_redis_counts_and_remembers(redis_settings: Any) -> None:
    route = respx.post(REDIS)
    redis = connect_redis(redis_settings)
    limiter, cache = RateLimiter(redis), Cache(redis)

    route.respond(json={"result": 0})
    assert await limiter.wait_seconds(Limit("test", 5, 60), "a") == 0
    command = json.loads(route.calls.last.request.content)
    assert command[0] == "EVAL"
    assert (command[2:4], command[5:7]) == ([1, "limit:test:a"], [60_000, 5])
    assert route.calls.last.request.headers["authorization"] == "Bearer t"

    route.respond(json={"result": 12_400})
    assert await limiter.wait_seconds(Limit("test", 5, 60), "a") == 13

    route.respond(json={"result": '{"a": 1}'})
    assert await cache.get("key") == {"a": 1}
    route.respond(json={"result": None})
    assert await cache.get("key") is None


@respx.mock
@pytest.mark.parametrize(
    "answer",
    [httpx.Response(500), httpx.Response(200, json={"error": "ERR"}), httpx.ConnectError("x")],
)
async def test_without_redis_memory_takes_over(redis_settings: Any, answer: Any) -> None:
    if isinstance(answer, Exception):
        respx.post(REDIS).mock(side_effect=answer)
    else:
        respx.post(REDIS).mock(return_value=answer)
    redis = connect_redis(redis_settings)
    limiter, cache, limit = RateLimiter(redis), Cache(redis), Limit("test", 1, 60)
    assert await limiter.wait_seconds(limit, "a") == 0
    assert await limiter.wait_seconds(limit, "a") == 60
    await cache.set("key", [1], 60)
    assert await cache.get("key") == [1]


# --- error tracking ---


class Trap(sentry_sdk.transport.Transport):
    """Catches reports before they leave the computer."""

    caught: list[str] = []  # noqa: RUF012 - Sentry builds the object itself

    def capture_envelope(self, envelope: Any) -> None:
        self.caught.append(envelope.serialize().decode("utf-8", "replace"))


@pytest.fixture
def sentry_reports(monkeypatch: pytest.MonkeyPatch) -> Iterator[list[str]]:
    start = sentry_sdk.init
    Trap.caught.clear()
    monkeypatch.setattr(sentry_sdk, "init", lambda **options: start(transport=Trap, **options))
    yield Trap.caught
    start(dsn=None)


async def test_an_error_report_holds_nothing_about_the_visitor(
    make_settings: MakeSettings, sentry_reports: list[str]
) -> None:
    app = create_app(make_settings(sentry_dsn=SecretStr("https://key@sentry.example/1")))

    class Broken:
        async def send(self, email: mail.Email) -> None:
            raise RuntimeError("mail service is down")

    app.state.services.mailer = Broken()
    transport = httpx.ASGITransport(app=app, client=(VISITOR_IP, 1))
    async with httpx.AsyncClient(transport=transport, base_url="http://test") as http:
        response = await http.post(VISITOR_PATH, json=FORM, headers=VISITOR_HEADERS)
    assert response.status_code == 502
    sentry_sdk.flush()

    report = "\n".join(sentry_reports)
    assert "mail service is down" in report
    for private in (FORM["email"], FORM["message"], VISITOR_IP, "visitor-"):
        assert private not in report
