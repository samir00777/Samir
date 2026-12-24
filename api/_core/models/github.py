"""What GET /api/github/activity returns."""

from datetime import date, datetime

from pydantic import BaseModel


class Commit(BaseModel):
    repo: str
    message: str
    """The first line of the commit message."""
    url: str
    at: datetime


class Language(BaseModel):
    name: str
    percent: float


class ContributionDay(BaseModel):
    date: date
    count: int


class Activity(BaseModel):
    updated_at: datetime
    commits: list[Commit]
    languages: list[Language]
    contributions: list[ContributionDay] | None
    """The last 26 weeks. None without a GitHub token, because only GraphQL has them."""
