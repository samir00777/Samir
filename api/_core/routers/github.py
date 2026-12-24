"""GET /api/github/activity: what Samir is building right now."""

from fastapi import APIRouter, Depends, Response

from api._core.errors import documented
from api._core.models.github import Activity
from api._core.services.container import ServicesDep, limit_api_calls

router = APIRouter(
    prefix="/github",
    tags=["GitHub"],
    dependencies=[Depends(limit_api_calls)],
    responses=documented(429, 502),
)


@router.get("/activity", summary="Latest commits, languages and contributions")
async def read_activity(response: Response, services: ServicesDep) -> Activity:
    activity = await services.github.activity()
    response.headers["Cache-Control"] = "public, max-age=0, s-maxage=600"
    return activity
