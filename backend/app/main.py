from fastapi import APIRouter, FastAPI

from app.core.config import get_settings
from app.routers import auth, official, routes, submissions

settings = get_settings()

app = FastAPI(
    title=settings.app_name,
    version=settings.app_version,
    debug=settings.debug,
)

api_v1_router = APIRouter(prefix=settings.api_v1_prefix)


@app.get("/", tags=["Root"])
def read_root() -> dict[str, str]:
    """Basic root endpoint."""
    return {
        "message": f"Welcome to {settings.app_name}",
        "version": settings.app_version,
        "api_prefix": settings.api_v1_prefix,
    }


@api_v1_router.get("/health", tags=["Health"])
def health_check() -> dict[str, str]:
    """Basic health-check endpoint."""
    return {
        "status": "ok",
        "app": settings.app_name,
        "environment": settings.environment,
    }


api_v1_router.include_router(auth.router)
api_v1_router.include_router(submissions.router)
api_v1_router.include_router(official.router)
api_v1_router.include_router(routes.router)

app.include_router(api_v1_router)
