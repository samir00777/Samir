"""Every environment variable the API reads, typed and in one place."""

import secrets
from functools import lru_cache
from pathlib import Path
from typing import Literal

from pydantic import Field, SecretStr
from pydantic_settings import BaseSettings, SettingsConfigDict

ROOT = Path(__file__).resolve().parent.parent.parent


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=ROOT / ".env", extra="ignore", env_ignore_empty=True, hide_input_in_errors=True
    )

    environment: Literal["development", "test", "production"] = "development"
    vercel: bool = False
    vercel_git_commit_sha: str = ""

    site_url: str = "http://localhost:3000"

    contact_to_email: str = "karavadarasamir92@gmail.com"
    contact_from_email: str = ""
    resend_api_key: SecretStr | None = None
    smtp_host: str = ""
    smtp_port: int = 587
    smtp_user: str = ""
    smtp_password: SecretStr | None = None

    database_url: SecretStr | None = None

    upstash_redis_rest_url: str = ""
    upstash_redis_rest_token: SecretStr | None = None

    github_username: str = "samir00777"
    github_token: SecretStr | None = None

    ip_hash_salt: SecretStr = Field(default_factory=lambda: SecretStr(secrets.token_hex(32)))
    """Random when it is missing: a fixed value in public code would make the hashes reversible."""

    ask_enabled: bool = False
    llm_provider: str = "gemini"
    llm_base_url: str = ""
    llm_model: str = ""
    llm_api_key: SecretStr | None = None
    ask_daily_budget: int = 200

    sentry_dsn: SecretStr | None = None

    @property
    def is_production(self) -> bool:
        return self.environment == "production" or self.vercel

    @property
    def ask_is_on(self) -> bool:
        return self.ask_enabled and self.llm_api_key is not None and bool(self.llm_model)


@lru_cache
def get_settings() -> Settings:
    return Settings()
