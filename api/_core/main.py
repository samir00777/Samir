"""Application factory: settings, routers and API docs."""

from fastapi import FastAPI

from api._core.routers import health


def create_app() -> FastAPI:
    app = FastAPI(
        title="Samir Karavadara portfolio API",
        description="The Python backend of Samir Karavadara's portfolio website.",
        version=health.VERSION,
        docs_url="/api/docs",
        redoc_url="/api/redoc",
        openapi_url="/api/openapi.json",
    )
    app.include_router(health.router, prefix="/api")
    return app


app = create_app()
