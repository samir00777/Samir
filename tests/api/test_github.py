"""GitHub activity: what is shown, how long it is kept, and what happens when GitHub is down."""

from datetime import UTC, datetime, timedelta
from typing import Any

import httpx
import pytest
import respx
from httpx import AsyncClient

from api._core.services.cache import Cache
from api._core.services.container import Services
from api._core.services.github_client import API, CACHE_KEY, GitHubClient
from tests.api.conftest import MakeSettings


def commit(message: str, at: str, parents: int = 1) -> dict[str, Any]:
    return {
        "commit": {"message": message, "committer": {"date": at}},
        "html_url": "https://github.com/samir00777/x/commit/1",
        "parents": [{}] * parents,
    }


def answer_like_github() -> respx.Route:
    repos = respx.get(f"{API}/users/samir00777/repos").respond(
        json=[
            {"full_name": "samir00777/GYM", "fork": False},
            {"full_name": "samir00777/copy", "fork": True},
            {"full_name": "samir00777/Samir", "fork": False},
        ]
    )
    respx.get(f"{API}/repos/samir00777/GYM/commits").respond(
        json=[
            commit("Merge branch", "2026-12-20T10:00:00Z", parents=2),
            commit("Lock the row\n\nLong story", "2026-12-19T10:00:00Z"),
            commit("Second", "2026-12-18T10:00:00Z"),
            commit("Third", "2026-12-17T10:00:00Z"),
        ]
    )
    respx.get(f"{API}/repos/samir00777/Samir/commits").respond(
        json=[commit("Newest", "2026-12-21T10:00:00Z")]
    )
    respx.get(f"{API}/repos/samir00777/GYM/languages").respond(json={"Python": 700, "HTML": 100})
    respx.get(f"{API}/repos/samir00777/Samir/languages").respond(json={"Python": 200})
    return repos


@respx.mock
async def test_activity_shows_commits_and_languages(client: AsyncClient) -> None:
    repos = answer_like_github()
    response = await client.get("/api/github/activity")
    assert response.status_code == 200
    assert response.headers["cache-control"] == "public, max-age=0, s-maxage=600"

    body = response.json()
    assert [(item["repo"], item["message"]) for item in body["commits"]] == [
        ("Samir", "Newest"),
        ("GYM", "Lock the row"),
        ("GYM", "Second"),
    ]
    assert body["languages"] == [
        {"name": "Python", "percent": 90.0},
        {"name": "HTML", "percent": 10.0},
    ]
    assert body["contributions"] is None

    await client.get("/api/github/activity")
    assert repos.call_count == 1


@respx.mock
async def test_a_token_adds_the_calendar(make_settings: MakeSettings) -> None:
    answer_like_github()
    days = [{"date": "2026-12-20", "contributionCount": 4}]
    calendar = {"contributionCalendar": {"weeks": [{"contributionDays": days}]}}
    graphql = respx.post(f"{API}/graphql").respond(
        json={"data": {"user": {"contributionsCollection": calendar}}}
    )
    github = GitHubClient(make_settings(github_token="t"), Cache())
    activity = await github.activity()
    assert activity.contributions is not None
    assert [(str(day.date), day.count) for day in activity.contributions] == [("2026-12-20", 4)]
    assert graphql.calls.last.request.headers["authorization"] == "Bearer t"


@respx.mock
@pytest.mark.parametrize(
    "failure",
    [httpx.Response(403), httpx.Response(200, json={"message": "odd"}), httpx.ConnectError("x")],
)
async def test_an_old_answer_is_better_than_none(
    client: AsyncClient, services: Services, failure: Any
) -> None:
    mocked = (
        {"side_effect": failure} if isinstance(failure, Exception) else {"return_value": failure}
    )
    respx.get(f"{API}/users/samir00777/repos").mock(**mocked)

    nothing_known = await client.get("/api/github/activity")
    assert nothing_known.status_code == 502
    assert nothing_known.json()["error"]["code"] == "github_unavailable"

    yesterday = (datetime.now(UTC) - timedelta(days=1)).isoformat()
    old = {"updated_at": yesterday, "commits": [], "languages": [], "contributions": None}
    await services.cache.set(CACHE_KEY, old, 60)
    known = await client.get("/api/github/activity")
    assert known.status_code == 200
    assert known.json()["updated_at"][:10] == yesterday[:10]
