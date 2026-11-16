from pydantic import BaseModel
from typing import List, Optional, Dict, Any
from datetime import datetime


class ImageQualityAssessment(BaseModel):
    status: str
    reason: str
    request_new_image: bool
    enhanced: Optional[bool] = False
    metrics: Dict[str, Any]


class FeatureStatistics(BaseModel):
    status: str
    leaf_coverage_ratio: float
    estimated_lesion_area_pct: float
    healthy_tissue_pct: float
    color_statistics: Dict[str, Any]
    texture_statistics: Dict[str, Any]
    support_note: Optional[str] = None


class DiseaseClassCandidate(BaseModel):
    label: str
    confidence: float


class TopCandidatePrediction(BaseModel):
    class_index: int
    class_name: str
    crop: str
    disease_name: str
    is_healthy: bool
    confidence: float


class DiseaseClassificationResponse(BaseModel):
    model_version: str
    predicted_class: str
    plantvillage_label: str
    crop: str
    disease_name: str
    is_healthy: bool
    confidence: float
    top_5_predictions: List[TopCandidatePrediction]
    device: str
    weights_loaded: bool


class ModelInfoResponse(BaseModel):
    model_name: str
    version: str
    weights_loaded: bool
    weights_path: Optional[str] = None
    device: str
    num_classes: int
    parameters: int
    input_size: List[int]
    classes: List[str]


class SingleImageEvaluation(BaseModel):
    image_index: int
    quality: ImageQualityAssessment
    features: FeatureStatistics
    prediction: Dict[str, Any]


class MultiImageComparisonSummary(BaseModel):
    total_images: int
    status: str
    consensus: bool
    uncertainty_triggered: bool
    primary_label: Optional[str] = None
    mean_confidence: float
    agreement_ratio: float
    summary: str


class DecisionResult(BaseModel):
    decision: str
    final_conclusion: str
    crop: Optional[str] = None
    disease_category: Optional[str] = None
    plantvillage_label: Optional[str] = None
    is_healthy: Optional[bool] = None
    confidence_level: float
    uncertainty_level: str
    needs_reupload: bool
    multi_image_consensus: Optional[bool] = None
    recommendation: str
    crop_localized: Optional[str] = None
    disease_category_localized: Optional[str] = None
    uncertainty_level_localized: Optional[str] = None


class DiseaseAnalysisResponse(BaseModel):
    project_id: str
    pipeline_status: str
    images_processed: int
    language: str
    language_name: Optional[str] = None
    per_image_evaluations: List[SingleImageEvaluation]
    multi_image_comparison: MultiImageComparisonSummary
    decision: DecisionResult
    advisory: Dict[str, Any]


class DiagnosisHistoryItem(BaseModel):
    id: int
    farmer_id: int
    crop_name: Optional[str] = None
    disease_name: Optional[str] = None
    confidence: Optional[float] = None
    prediction_result: Optional[str] = None
    is_healthy: Optional[bool] = None
    image_count: int = 1
    preferred_language: str = "en"
    created_at: Optional[datetime] = None


class DiagnosisHistoryResponse(BaseModel):
    total: int
    items: List[DiagnosisHistoryItem]
    limit: int
    offset: int
