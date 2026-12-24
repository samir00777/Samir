"""GET /api/health: is the service up, and which version is it?"""

from datetime import UTC, datetime
from typing import Literal

from fastapi import APIRouter, Response
from pydantic import BaseModel

from api._core.services.container import ServicesDep

VERSION = "1.0.0"

router = APIRouter(tags=["Health"])


class Health(BaseModel):
    status: Literal["ok"] = "ok"
    version: str
    commit: str
    time: datetime


@router.get("/health", summary="Service status")
async def read_health(response: Response, services: ServicesDep) -> Health:
    response.headers["Cache-Control"] = "no-store"
    commit = services.settings.vercel_git_commit_sha[:7] or "local"
    return Health(version=VERSION, commit=commit, time=datetime.now(UTC))
