"""Reads public activity from GitHub and remembers it, also for when GitHub is down."""

import asyncio
import logging
from collections import Counter
from datetime import UTC, datetime, timedelta
from typing import Any

import httpx

from api._core.config import Settings
from api._core.errors import ApiError
from api._core.models.github import Activity, Commit, ContributionDay, Language
from api._core.services.cache import Cache

log = logging.getLogger("api")

API = "https://api.github.com"
FRESH = timedelta(hours=1)
KEEP_SECONDS = 7 * 24 * 3_600
"""An old answer is better than none, so it stays for a week."""
CACHE_KEY = "github:activity:v1"

COMMITS = 5
COMMITS_PER_REPO = 2
"""One busy day in one repository would otherwise fill the whole list."""
LANGUAGES = 6
WEEKS = 26

CALENDAR_QUERY = """
query ($login: String!, $from: DateTime!) {
  user(login: $login) {
    contributionsCollection(from: $from) {
      contributionCalendar {
        weeks { contributionDays { date contributionCount } }
      }
    }
  }
}
"""


class GitHubClient:
    def __init__(self, settings: Settings, cache: Cache) -> None:
        self._user = settings.github_username
        self._token = settings.github_token
        self._cache = cache

    async def activity(self) -> Activity:
        """At most an hour old. When GitHub fails, the last answer is used again."""
        saved = await self._cache.get(CACHE_KEY)
        known = Activity.model_validate(saved) if saved else None
        if known and datetime.now(UTC) - known.updated_at < FRESH:
            return known
        try:
            activity = await self._fetch()
        except (httpx.HTTPError, KeyError, TypeError, ValueError) as error:
            log.warning("github unavailable", extra={"detail": type(error).__name__})
            if known:
                return known
            raise ApiError(
                502, "github_unavailable", "GitHub isn’t answering right now. Try again later."
            ) from error
        await self._cache.set(CACHE_KEY, activity.model_dump(mode="json"), KEEP_SECONDS)
        return activity

    def _http(self) -> httpx.AsyncClient:
        headers = {"Accept": "application/vnd.github+json", "User-Agent": "portfolio-api"}
        if self._token:
            headers["Authorization"] = f"Bearer {self._token.get_secret_value()}"
        return httpx.AsyncClient(base_url=API, headers=headers, timeout=6)

    async def _fetch(self) -> Activity:
        async with self._http() as http:
            repos = await self._get(
                http, f"/users/{self._user}/repos", sort="pushed", per_page=100, type="owner"
            )
            own = [repo["full_name"] for repo in repos if not repo["fork"]]
            commits, languages, contributions = await asyncio.gather(
                self._commits(http, own[:COMMITS]),
                self._languages(http, own),
                self._contributions(http),
            )
        return Activity(
            updated_at=datetime.now(UTC),
            commits=commits,
            languages=languages,
            contributions=contributions,
        )

    @staticmethod
    async def _get(http: httpx.AsyncClient, path: str, **params: str | int) -> Any:
        response = await http.get(path, params=params)
        response.raise_for_status()
        return response.json()

    async def _commits(self, http: httpx.AsyncClient, repos: list[str]) -> list[Commit]:
        async def latest(repo: str) -> list[Commit]:
            found = await self._get(http, f"/repos/{repo}/commits", per_page=10)
            return [
                Commit(
                    repo=repo.split("/")[1],
                    message=item["commit"]["message"].split("\n")[0],
                    url=item["html_url"],
                    at=item["commit"]["committer"]["date"],
                )
                for item in found
                if len(item["parents"]) < 2
            ][:COMMITS_PER_REPO]

        lists = await asyncio.gather(*(latest(repo) for repo in repos))
        commits = [commit for commits in lists for commit in commits]
        return sorted(commits, key=lambda commit: commit.at, reverse=True)[:COMMITS]

    async def _languages(self, http: httpx.AsyncClient, repos: list[str]) -> list[Language]:
        lists = await asyncio.gather(
            *(self._get(http, f"/repos/{repo}/languages") for repo in repos)
        )
        total: Counter[str] = Counter()
        for languages in lists:
            total.update(languages)
        size = total.total()
        return [
            Language(name=name, percent=round(100 * count / size, 1))
            for name, count in total.most_common(LANGUAGES)
        ]

    async def _contributions(self, http: httpx.AsyncClient) -> list[ContributionDay] | None:
        if self._token is None:
            return None
        start = datetime.now(UTC) - timedelta(weeks=WEEKS)
        variables = {"login": self._user, "from": start.isoformat()}
        response = await http.post(
            "/graphql", json={"query": CALENDAR_QUERY, "variables": variables}
        )
        response.raise_for_status()
        user = response.json()["data"]["user"]
        weeks = user["contributionsCollection"]["contributionCalendar"]["weeks"]
        return [
            ContributionDay(date=day["date"], count=day["contributionCount"])
            for week in weeks
            for day in week["contributionDays"]
        ]
