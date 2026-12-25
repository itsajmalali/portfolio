from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

from app.core.config import get_settings
from app.routes import admin_content, admin_dashboard, auth, public
from app.services.uploads import ensure_upload_dirs


@asynccontextmanager
async def lifespan(_app: FastAPI):
    ensure_upload_dirs()
    yield


def create_app() -> FastAPI:
    settings = get_settings()
    app = FastAPI(
        title=settings.app_name,
        version="1.0.0",
        description="Database-driven portfolio API and private Admin CMS backend.",
        lifespan=lifespan,
    )

    app.add_middleware(
        CORSMiddleware,
        allow_origins=settings.cors_origin_list,
        allow_credentials=True,
        allow_methods=["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
        allow_headers=["Content-Type", "Authorization", "Accept"],
    )

    # Static serving for validated uploaded images/PDFs
    upload_root = ensure_upload_dirs()
    app.mount("/uploads", StaticFiles(directory=str(upload_root)), name="uploads")

    @app.get("/api/health", tags=["Health"])
    def health_check() -> dict[str, str]:
        return {"status": "ok", "environment": settings.app_env}

    app.include_router(auth.router)
    app.include_router(public.router)
    app.include_router(admin_dashboard.router)
    app.include_router(admin_content.router)

    return app


app = create_app()
