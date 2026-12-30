import os
from pathlib import Path
from typing import Optional
from pydantic_settings import BaseSettings, SettingsConfigDict


ROOT_ENV = Path(__file__).resolve().parents[2] / ".env"


class Settings(BaseSettings):
    app_name: str = "KairoDesk"
    app_version: str = "1.0.0"

    # Database: defaults to local SQLite for instant dev; overridden to MySQL in Docker Compose
    database_url: str = "sqlite:///./smartdesk.db"

    # Gemini AI
    gemini_api_key: Optional[str] = None
    gemini_model: str = "gemini-3.5-flash-lite"

    # n8n Automation Webhook
    n8n_webhook_url: Optional[str] = None

    # Security & Rate Limiting
    rate_limit_per_minute: int = 30
    admin_api_key: Optional[str] = None

    # CORS
    cors_origins: str = "http://localhost:5173,http://localhost:3000,http://127.0.0.1:5173"

    model_config = SettingsConfigDict(
        env_file=str(ROOT_ENV) if ROOT_ENV.exists() else ".env",
        env_file_encoding="utf-8",
        extra="ignore",
    )

    @property
    def cors_origin_list(self):
        return [o.strip() for o in self.cors_origins.split(",") if o.strip()]

    @property
    def has_gemini_key(self) -> bool:
        return bool(
            self.gemini_api_key
            and self.gemini_api_key.strip()
            and self.gemini_api_key.strip() != "your_gemini_api_key_here"
        )


settings = Settings()
