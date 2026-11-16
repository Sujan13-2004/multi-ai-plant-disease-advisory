from fastapi import APIRouter
from backend.app.api.v1.endpoints import health, auth, disease, advisory, dataset

api_router = APIRouter()

# Mount endpoints
api_router.include_router(health.router, tags=["Health"])
api_router.include_router(auth.router, prefix="/auth", tags=["Authentication"])
api_router.include_router(disease.router, prefix="/disease", tags=["Plant Disease Prediction"])
api_router.include_router(advisory.router, prefix="/advisory", tags=["Multi-AI Advisory"])
api_router.include_router(dataset.router, prefix="/dataset", tags=["Phase 2 Dataset Preparation"])

