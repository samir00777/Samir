"""Application factory: settings, services, protection, routes and API docs."""

import sentry_sdk
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from api._core.config import Settings, get_settings
from api._core.errors import install_error_handlers
from api._core.routers import ask, contact, content, github, health
from api._core.security import (
    ETagMiddleware,
    RequestRulesMiddleware,
    SafetyMiddleware,
    configure_logging,
)
from api._core.services.container import build_services

DESCRIPTION = """\
The Python backend of [Samir Karavadara's portfolio](https://github.com/samir00777/Samir).
Every fact on the website comes from the same typed content files that this API serves.

- 60 requests a minute per visitor, 5 messages an hour.
- Every GET answers `304` when you send back its `ETag`.
- Every error has one shape: `{"error": {"code", "message"}}`.
"""


def start_error_tracking(settings: Settings) -> None:
    if settings.sentry_dsn is None:
        return
    sentry_sdk.init(
        dsn=settings.sentry_dsn.get_secret_value(),
        environment="production" if settings.is_production else settings.environment,
        release=settings.vercel_git_commit_sha or None,
        max_request_body_size="never",
        # Sentry collects all of this unless it is told not to.
        data_collection={
            "user_info": False,
            "cookies": {"mode": "off"},
            "http_headers": {"request": {"mode": "off"}},
            "http_bodies": [],
            "url_query_params": {"mode": "off"},
            "database_query_data": False,
            "stack_frame_variables": False,
        },
    )


def create_app(settings: Settings | None = None) -> FastAPI:
    settings = settings or get_settings()
    configure_logging()
    start_error_tracking(settings)

    app = FastAPI(
        title="Samir Karavadara portfolio API",
        summary="Typed, tested and rate-limited.",
        description=DESCRIPTION,
        version=health.VERSION,
        docs_url="/api/docs",
        redoc_url="/api/redoc",
        openapi_url="/api/openapi.json",
    )
    app.state.services = build_services(settings)
    install_error_handlers(app)
    for module in (health, content, github, contact, ask):
        app.include_router(module.router, prefix="/api")

    # The last one added is the first one a request meets.
    app.add_middleware(ETagMiddleware)
    app.add_middleware(RequestRulesMiddleware)
    app.add_middleware(
        CORSMiddleware,
        allow_origins=[settings.site_url],
        allow_methods=["GET", "POST"],
        allow_headers=["Content-Type"],
    )
    app.add_middleware(SafetyMiddleware)
    return app


app = create_app()
