"""The database: contact messages and questions to the assistant."""

import uuid
from datetime import UTC, datetime, timedelta
from functools import cached_property

from sqlalchemy import JSON, Column, DateTime, Engine, Text, delete
from sqlalchemy.pool import NullPool
from sqlmodel import Field, Session, SQLModel, col, create_engine

from api._core.config import ROOT, Settings

KEEP = timedelta(days=365)
"""Messages and questions are deleted after this time."""


def _now() -> datetime:
    return datetime.now(UTC)


class ContactMessage(SQLModel, table=True):
    __tablename__ = "contact_message"

    id: uuid.UUID = Field(default_factory=uuid.uuid4, primary_key=True)
    created_at: datetime = Field(
        default_factory=_now, sa_column=Column(DateTime(timezone=True), index=True, nullable=False)
    )
    name: str
    email: str
    company: str = ""
    reason: str
    message: str = Field(sa_column=Column(Text, nullable=False))
    visitor_hash: str
    user_agent: str = ""
    status: str = "received"
    """received, then emailed or email_failed."""


class AskLog(SQLModel, table=True):
    __tablename__ = "ask_log"

    id: uuid.UUID = Field(default_factory=uuid.uuid4, primary_key=True)
    created_at: datetime = Field(
        default_factory=_now, sa_column=Column(DateTime(timezone=True), index=True, nullable=False)
    )
    question: str
    answer: str = Field(sa_column=Column(Text, nullable=False))
    sources: list[str] = Field(default_factory=list, sa_column=Column(JSON, nullable=False))
    visitor_hash: str
    latency_ms: int


def database_url(settings: Settings) -> str | None:
    """Postgres when it is set up. SQLite on a developer's machine. Nothing in production."""
    if settings.database_url is not None:
        url = settings.database_url.get_secret_value()
        for prefix in ("postgresql://", "postgres://"):
            if url.startswith(prefix):
                return "postgresql+psycopg://" + url.removeprefix(prefix)
        return url
    if settings.is_production:
        return None
    folder = ROOT / ".data"
    folder.mkdir(exist_ok=True)
    return f"sqlite:///{(folder / 'local.db').as_posix()}"


class Database:
    """Opens on first use and creates its two tables when they are missing."""

    def __init__(self, url: str) -> None:
        self._url = url

    @cached_property
    def _engine(self) -> Engine:
        # A serverless function lives too briefly for a pool. Neon does the pooling.
        pool = NullPool if self._url.startswith("postgresql") else None
        # Without hide_parameters, a failed query would put the whole message into the logs.
        engine = create_engine(self._url, poolclass=pool, hide_parameters=True)
        SQLModel.metadata.create_all(engine)
        return engine

    def save[Row: SQLModel](self, row: Row) -> Row:
        """Adds or updates one row and deletes the expired ones.

        It blocks, so call it from a worker thread.
        """
        with Session(self._engine, expire_on_commit=False) as session:
            for table in (ContactMessage, AskLog):
                session.execute(delete(table).where(col(table.created_at) < _now() - KEEP))
            saved = session.merge(row)
            session.commit()
            return saved
