"""Shared fixtures: an app with its own settings, and a client that talks to it directly."""

from collections.abc import AsyncIterator, Callable
from pathlib import Path
from typing import Any

import pytest
from fastapi import FastAPI
from httpx import ASGITransport, AsyncClient

from api._core.config import Settings
from api._core.main import create_app
from api._core.services.container import Services
from api._core.services.mailer import Email


class FakeMailer:
    """Keeps emails instead of sending them. Set `error` to make sending fail."""

    def __init__(self) -> None:
        self.sent: list[Email] = []
        self.error: Exception | None = None

    async def send(self, email: Email) -> None:
        if self.error:
            raise self.error
        self.sent.append(email)


MakeSettings = Callable[..., Settings]


@pytest.fixture
def make_settings(tmp_path: Path) -> MakeSettings:
    """Settings that ignore the developer's .env and write to a temporary database."""

    def make(**values: Any) -> Settings:
        database = f"sqlite:///{(tmp_path / 'test.db').as_posix()}"
        defaults: dict[str, Any] = {"environment": "test", "database_url": database}
        return Settings(_env_file=None, **(defaults | values))

    return make


@pytest.fixture
def settings(make_settings: MakeSettings) -> Settings:
    return make_settings()


@pytest.fixture
def app(settings: Settings) -> FastAPI:
    app = create_app(settings)
    app.state.services.mailer = FakeMailer()
    return app


@pytest.fixture
def services(app: FastAPI) -> Services:
    services: Services = app.state.services
    return services


@pytest.fixture
def mailer(services: Services) -> FakeMailer:
    assert isinstance(services.mailer, FakeMailer)
    return services.mailer


@pytest.fixture
async def client(app: FastAPI) -> AsyncIterator[AsyncClient]:
    async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as http:
        yield http
