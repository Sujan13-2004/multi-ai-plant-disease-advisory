from fastapi import APIRouter
from backend.app.schemas.health import HealthCheck
from backend.app.core.config import settings

router = APIRouter()


@router.get("/health", response_model=HealthCheck, summary="System Health & Components Status")
def check_health():
    """Returns the operational status of PRJ-17 and its 7 approved components."""
    approved_components = [
        "Image Processing Agent",
        "Feature Analysis Agent",
        "Disease Detection Model",
        "Multi-Image Comparison",
        "Decision Agent",
        "Advisory Agent",
        "Translation Layer"
    ]
    return {
        "status": "healthy",
        "project_id": settings.PROJECT_ID,
        "project_name": settings.PROJECT_NAME,
        "version": "1.0.0",
        "approved_components": approved_components,
        "details": {
            "fastapi": "running",
            "model_architecture": "EfficientNet-B0 (PyTorch stub)",
            "knowledge_base": "Curated agricultural guidelines active (no unsupported dosages)",
            "languages_supported": ["English (en)", "Kannada (kn)"],
            "database_target": "PostgreSQL"
        }
    }
