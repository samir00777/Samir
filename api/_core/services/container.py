"""Everything a route needs, built once from the settings."""

from dataclasses import dataclass
from typing import Annotated

from fastapi import Depends, Request

from api._core.config import Settings
from api._core.db import Database, database_url
from api._core.security import visitor_hash
from api._core.services.cache import Cache
from api._core.services.github_client import GitHubClient
from api._core.services.mailer import Mailer, create_mailer
from api._core.services.rate_limit import API_LIMIT, RateLimiter, too_many
from api._core.services.redis import connect_redis


@dataclass
class Services:
    settings: Settings
    cache: Cache
    limiter: RateLimiter
    github: GitHubClient
    mailer: Mailer
    database: Database | None


def build_services(settings: Settings) -> Services:
    redis = connect_redis(settings)
    cache = Cache(redis)
    url = database_url(settings)
    return Services(
        settings=settings,
        cache=cache,
        limiter=RateLimiter(redis),
        github=GitHubClient(settings, cache),
        mailer=create_mailer(settings),
        database=Database(url) if url else None,
    )


def get_services(request: Request) -> Services:
    services: Services = request.app.state.services
    return services


ServicesDep = Annotated[Services, Depends(get_services)]


def get_visitor(request: Request, services: ServicesDep) -> str:
    return visitor_hash(request, services.settings)


VisitorDep = Annotated[str, Depends(get_visitor)]


async def limit_api_calls(services: ServicesDep, visitor: VisitorDep) -> None:
    wait = await services.limiter.wait_seconds(API_LIMIT, visitor)
    if wait:
        raise too_many(wait, "requests")
