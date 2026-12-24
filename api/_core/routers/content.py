"""The facts of the website as JSON: profile, projects, skills and experience."""

from typing import Annotated

from fastapi import APIRouter, Depends, Query, Response
from pydantic import AfterValidator

from api._core.errors import ApiError, documented
from api._core.models.content import (
    ExperienceBundle,
    Project,
    ProjectSummary,
    ProjectTag,
    PublicProfile,
    SkillGroup,
)
from api._core.services import content_loader
from api._core.services.container import limit_api_calls

CACHE_CONTROL = "public, max-age=0, s-maxage=3600, stale-while-revalidate=86400"


def cache_for_an_hour(response: Response) -> None:
    response.headers["Cache-Control"] = CACHE_CONTROL


router = APIRouter(
    tags=["Content"],
    dependencies=[Depends(limit_api_calls), Depends(cache_for_an_hour)],
    responses=documented(429),
)

ShortSlug = Annotated[str, AfterValidator(lambda slug: slug[:60])]


@router.get("/profile", summary="Who Samir is and what he is open to")
async def read_profile() -> PublicProfile:
    return PublicProfile.from_profile(content_loader.load_profile())


@router.get("/projects", summary="All projects, with filters")
async def read_projects(
    tag: Annotated[ProjectTag | None, Query(description="Only projects with this topic")] = None,
    featured: Annotated[bool | None, Query(description="Only featured projects, or not")] = None,
) -> list[ProjectSummary]:
    projects = content_loader.list_projects(tag=tag, featured=featured)
    return [ProjectSummary.from_project(project) for project in projects]


@router.get("/projects/{slug}", summary="One project", responses=documented(404))
async def read_project(slug: ShortSlug) -> Project:
    project = content_loader.get_project(slug)
    if project is None:
        raise ApiError(404, "not_found", f"No project with the slug '{slug}'.")
    return project


@router.get("/skills", summary="Skills and the projects that prove them")
async def read_skills() -> list[SkillGroup]:
    return content_loader.load_skills().groups


@router.get("/experience", summary="Internship, education and certifications")
async def read_experience() -> ExperienceBundle:
    return content_loader.load_experience()
