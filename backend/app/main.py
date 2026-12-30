import asyncio
import logging
from contextlib import asynccontextmanager
from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import inspect, text

from .config import settings
from .database import Base, SessionLocal, engine
from .routers import analytics, knowledge, tickets
from .seed import seed_database

logger = logging.getLogger("smartdesk")


def _ensure_schema_migrations() -> None:
    """Safely add newly introduced columns on existing SQLite/MySQL databases without crashing."""
    inspector = inspect(engine)
    if "tickets" not in inspector.get_table_names():
        return

    existing_cols = {col["name"] for col in inspector.get_columns("tickets")}
    is_mysql = engine.dialect.name.startswith("mysql")

    with engine.begin() as conn:
        if "prompt_injection_suspected" not in existing_cols:
            if is_mysql:
                conn.execute(
                    text(
                        "ALTER TABLE tickets ADD COLUMN prompt_injection_suspected TINYINT(1) NOT NULL DEFAULT 0"
                    )
                )
            else:
                conn.execute(
                    text(
                        "ALTER TABLE tickets ADD COLUMN prompt_injection_suspected BOOLEAN NOT NULL DEFAULT 0"
                    )
                )

        if "security_flags" not in existing_cols:
            if is_mysql:
                conn.execute(
                    text("ALTER TABLE tickets ADD COLUMN security_flags TEXT NULL")
                )
                conn.execute(
                    text(
                        "UPDATE tickets SET security_flags = '[]' WHERE security_flags IS NULL"
                    )
                )
            else:
                conn.execute(
                    text(
                        "ALTER TABLE tickets ADD COLUMN security_flags TEXT NOT NULL DEFAULT '[]'"
                    )
                )


async def _init_db_with_retry(retries: int = 12, delay_seconds: float = 2.0):
    for attempt in range(retries):
        try:
            Base.metadata.create_all(bind=engine)
            _ensure_schema_migrations()
            db = SessionLocal()
            try:
                seed_database(db)
            finally:
                db.close()
            return
        except Exception as exc:
            logger.warning(
                "DB init attempt %d/%d failed: %s", attempt + 1, retries, exc
            )
            if attempt == retries - 1:
                raise
            await asyncio.sleep(delay_seconds)


@asynccontextmanager
async def lifespan(_app: FastAPI):
    await _init_db_with_retry()
    yield


app = FastAPI(
    title=settings.app_name,
    version=settings.app_version,
    description="Sistema inteligente de automatización de consultas empresariales con IA, Mini-RAG, n8n y revisión humana.",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origin_list,
    allow_credentials=False,
    allow_methods=["GET", "POST", "PATCH", "DELETE", "OPTIONS"],
    allow_headers=["Content-Type", "X-Admin-Key", "Accept", "Origin"],
)


@app.middleware("http")
async def add_security_headers(request: Request, call_next):
    response = await call_next(request)
    response.headers.setdefault("X-Content-Type-Options", "nosniff")
    response.headers.setdefault("X-Frame-Options", "DENY")
    response.headers.setdefault("Referrer-Policy", "no-referrer")
    return response

app.include_router(tickets.router)
app.include_router(analytics.router)
app.include_router(knowledge.router)


@app.get("/api/health", tags=["Health"])
def health():
    return {
        "status": "ok",
        "app": settings.app_name,
        "version": settings.app_version,
        "ai_configured": settings.has_gemini_key,
        "ai_model": settings.gemini_model,
        "database": "mysql" if "mysql" in settings.database_url.lower() else "sqlite",
    }
