from functools import lru_cache
from pathlib import Path
from typing import Literal

from pydantic import field_validator
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore",
        case_sensitive=False,
    )

    app_env: Literal["development", "testing", "production"] = "development"
    app_name: str = "Ajmal Portfolio CMS API"
    debug: bool = False

    database_url: str = "sqlite:///./portfolio_dev.db"

    secret_key: str = "dev-only-override-in-env-min-32-characters-long"
    session_cookie_name: str = "portfolio_admin_session"
    session_ttl_hours: int = 24
    cookie_secure: bool = False
    cookie_samesite: Literal["lax", "strict", "none"] = "lax"

    cors_origins: str = (
        "http://localhost:5173,http://127.0.0.1:5173,"
        "http://localhost:4173,http://127.0.0.1:4173"
    )

    upload_dir: str = "./uploads"
    max_image_size_mb: int = 5
    max_pdf_size_mb: int = 10

    login_rate_limit_max_attempts: int = 8
    login_rate_limit_window_seconds: int = 300

    smtp_host: str = ""
    smtp_port: int = 587
    smtp_user: str = ""
    smtp_password: str = ""
    smtp_from_email: str = ""
    contact_notify_email: str = ""
    smtp_use_tls: bool = True

    analytics_salt: str = "dev-analytics-salt-change-in-production"

    @field_validator("database_url")
    @classmethod
    def normalize_database_url(cls, value: str) -> str:
        # Handle common postgres:// shorthand cleanly for SQLAlchemy + psycopg3
        if value.startswith("postgres://"):
            return value.replace("postgres://", "postgresql+psycopg://", 1)
        if value.startswith("postgresql://") and "+psycopg" not in value:
            return value.replace("postgresql://", "postgresql+psycopg://", 1)
        return value

    @property
    def cors_origin_list(self) -> list[str]:
        return [o.strip() for o in self.cors_origins.split(",") if o.strip()]

    @property
    def upload_path(self) -> Path:
        return Path(self.upload_dir).resolve()

    @property
    def max_image_bytes(self) -> int:
        return self.max_image_size_mb * 1024 * 1024

    @property
    def max_pdf_bytes(self) -> int:
        return self.max_pdf_size_mb * 1024 * 1024

    @property
    def is_production(self) -> bool:
        return self.app_env == "production"

    @property
    def smtp_configured(self) -> bool:
        return bool(
            self.smtp_host
            and self.smtp_from_email
            and self.contact_notify_email
        )


@lru_cache
def get_settings() -> Settings:
    return Settings()
