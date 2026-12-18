"""
Disease Prediction API Endpoints (PRJ-17).
Provides:
1. GET /model-info: Telemetry and status of the trained EfficientNet-B0 model.
2. POST /classify: Protected single-image classification with top-5 candidate rankings (Requires JWT).
3. POST /predict: Protected full 7-component multi-agent pipeline analysis for 1 to 3 images (Requires JWT).
"""

import io
import logging
from typing import Optional, List, Dict, Any
from PIL import Image

from fastapi import APIRouter, UploadFile, File, Form, HTTPException, status, Depends, Query

from agents.pipeline import pipeline
from backend.app.api.deps import get_current_farmer
from backend.app.db.database import (
    create_diagnosis_record,
    get_farmer_diagnosis_history,
)
from backend.app.schemas.disease import (
    DiseaseClassificationResponse,
    ModelInfoResponse,
    TopCandidatePrediction,
    DiagnosisHistoryResponse,
    DiagnosisHistoryItem,
)

logger = logging.getLogger(__name__)
router = APIRouter()

SUPPORTED_IMAGE_TYPES = {"image/jpeg", "image/png", "image/webp", "application/octet-stream"}


async def _validate_and_read_image(file: UploadFile) -> bytes:
    """
    Validates uploaded file MIME type, decodability, and non-empty byte stream.
    Rejects corrupted, truncated, or non-image payloads with HTTP 400 Bad Request.
    """
    if file.content_type not in SUPPORTED_IMAGE_TYPES:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Unsupported format '{file.content_type}' for {file.filename}. Supported formats: JPEG, PNG, WEBP."
        )

    content = await file.read()
    if len(content) == 0:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"File '{file.filename}' is empty."
        )

    try:
        # Validate that bytes represent a genuine decodable image
        pil_img = Image.open(io.BytesIO(content))
        pil_img.verify()
        if pil_img.size[0] <= 0 or pil_img.size[1] <= 0:
            raise ValueError("Image dimensions must be greater than zero.")
    except Exception as e:
        logger.warning(f"Image validation failed for '{file.filename}': {e}")
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Invalid or corrupted image in file '{file.filename}'. Please provide a valid JPEG, PNG, or WEBP photograph."
        ) from e

    return content


@router.get(
    "/model-info",
    response_model=ModelInfoResponse,
    summary="Get trained EfficientNet-B0 model metadata and status"
)
def get_model_info():
    """
    Returns telemetry for the loaded Component 3 Disease Detection Model:
    - Architecture name and version
    - Whether trained weights are loaded from disk
    - Weight file path
    - Execution device (CPU or CUDA)
    - Output class count (38)
    - Total parameters (4,056,226)
    - Full list of target classes
    """
    detection_model = pipeline.detection_model
    total_params = sum(p.numel() for p in detection_model.model.parameters())
    classes = sorted(list(detection_model.class_to_idx.keys())) if detection_model.class_to_idx else []

    return {
        "model_name": "EfficientNet-B0",
        "version": detection_model.model_version,
        "weights_loaded": detection_model.is_weights_loaded,
        "weights_path": detection_model.weights_path,
        "device": str(detection_model.device),
        "num_classes": detection_model.target_classes,
        "parameters": total_params,
        "input_size": [3, 224, 224],
        "classes": classes
    }


@router.post(
    "/classify",
    response_model=DiseaseClassificationResponse,
    summary="Classify a single leaf photograph using trained EfficientNet-B0 (Protected: Farmer JWT Required)"
)
async def classify_single_leaf(
    file: UploadFile = File(..., description="Single leaf photograph (JPEG/PNG/WEBP)"),
    crop_hint: Optional[str] = Form(None, description="Optional crop hint (omitted during automatic EfficientNet-B0 38-class detection)"),
    current_farmer: Dict[str, Any] = Depends(get_current_farmer),
):
    """
    Direct model classification endpoint for a single leaf image.
    PROTECTED: Requires a valid Farmer JWT bearer token in Authorization header.
    1. Validates and decodes image bytes.
    2. Applies deterministic ImageNet normalization (3 x 224 x 224).
    3. Executes forward pass on the trained EfficientNet-B0 model.
    4. Returns predicted disease class, confidence score, and top-5 ranked candidates.
    """
    content = await _validate_and_read_image(file)

    try:
        prediction = pipeline.detection_model.predict(content, crop_hint=crop_hint)
    except Exception as e:
        logger.error(f"Inference failed on uploaded file '{file.filename}': {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Inference error during model execution: {str(e)}"
        ) from e

    top_5 = [
        TopCandidatePrediction(
            class_index=c["class_index"],
            class_name=c["class_name"],
            crop=c["crop"],
            disease_name=c["disease_name"],
            is_healthy=c["is_healthy"],
            confidence=c["confidence"]
        )
        for c in prediction.get("top_5_predictions", [])
    ]

    return DiseaseClassificationResponse(
        model_version=prediction.get("model_version", "EfficientNet-B0-PlantVillage-v1.0"),
        predicted_class=prediction["predicted_class"],
        plantvillage_label=prediction.get("plantvillage_label", prediction["predicted_class"]),
        crop=prediction["crop"],
        disease_name=prediction["disease_name"],
        is_healthy=prediction["is_healthy"],
        confidence=prediction["confidence"],
        top_5_predictions=top_5,
        device=prediction.get("device", str(pipeline.detection_model.device)),
        weights_loaded=prediction.get("weights_loaded", pipeline.detection_model.is_weights_loaded)
    )


@router.post(
    "/predict",
    summary="Analyze 1 to 3 leaf photographs through the 7-component pipeline (Protected: Farmer JWT Required)"
)
async def analyze_plant_disease(
    files: List[UploadFile] = File(..., description="1 to 3 leaf photographs (JPEG/PNG/WEBP)"),
    crop_hint: Optional[str] = Form(None, description="Optional crop hint (omitted during automatic EfficientNet-B0 38-class detection)"),
    language: Optional[str] = Form("en", description="Target language ('en' for English, 'kn' for Kannada)"),
    current_farmer: Dict[str, Any] = Depends(get_current_farmer),
):
    """
    Submits 1 to 3 leaf images through the 7 approved cooperating components:
    PROTECTED: Requires a valid Farmer JWT bearer token in Authorization header.
    1. Image Processing Agent (validates blur/brightness/contrast & enhances)
    2. Feature Analysis Agent (leaf segmentation & quantitative metrics)
    3. Disease Detection Model (Trained EfficientNet-B0 inference)
    4. Multi-Image Comparison (evaluates cross-image consensus or conflicts)
    5. Decision Agent (synthesizes evidence & uncertainty level)
    6. Advisory Agent (curated knowledge base lookup - no unsupported dosages)
    7. Translation Layer (localizes output into English or Kannada)
    """
    if not files:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="At least one leaf image is required (1 to 3 images)."
        )

    # Restrict to maximum 3 images as approved in architecture
    submitted_files = files[:3]
    images_bytes: List[bytes] = []

    for file in submitted_files:
        content = await _validate_and_read_image(file)
        images_bytes.append(content)

    # Run the 7-component multi-agent pipeline
    result = pipeline.process_submission(
        images_bytes=images_bytes,
        crop_hint=crop_hint,
        language=language if language else "en"
    )

    localized_result = result["localized_result"]

    # Save diagnosis history if prediction was successful
    try:
        decision = localized_result.get("decision", {})
        pipeline_status = localized_result.get("pipeline_status")
        decision_type = decision.get("decision", "conclusive_diagnosis")
        needs_reupload = decision.get("needs_reupload", False)

        logger.info(
            f"Prediction completed: farmer_id={current_farmer.get('id')}, "
            f"pipeline_status={pipeline_status}, decision_type={decision_type}, needs_reupload={needs_reupload}"
        )

        # Record diagnosis if pipeline completed and not an unusable image request
        if pipeline_status == "completed" and decision_type != "request_another_image":
            crop_name = decision.get("crop") or localized_result.get("crop") or crop_hint or "Unknown"
            disease_name = decision.get("disease_category") or localized_result.get("disease") or "Unknown"
            conf_raw = decision.get("confidence_level")
            confidence = float(conf_raw) if conf_raw is not None else 0.0
            image_count = int(localized_result.get("images_processed", len(images_bytes)))
            pref_lang = language if language else "en"

            created_rec = create_diagnosis_record(
                farmer_id=current_farmer["id"],
                crop_name=crop_name,
                disease_name=disease_name,
                confidence=confidence,
                prediction_result=decision_type,
                image_count=image_count,
                preferred_language=pref_lang
            )
            logger.info(
                f"Successfully recorded diagnosis_history id={created_rec.get('id')} for farmer_id={current_farmer.get('id')}"
            )
        else:
            logger.warning(
                f"Diagnosis history skipped: pipeline_status={pipeline_status}, decision_type={decision_type}, needs_reupload={needs_reupload}"
            )
    except Exception as e:
        logger.exception(f"Failed to record diagnosis history for farmer {current_farmer.get('id')}: {e}")

    return localized_result


@router.get(
    "/history",
    response_model=DiagnosisHistoryResponse,
    summary="Retrieve authenticated farmer diagnosis history (Protected: Farmer JWT Required)"
)
def get_diagnosis_history(
    limit: int = Query(default=10, ge=1, le=100, description="Number of history records to return"),
    offset: int = Query(default=0, ge=0, description="Offset for pagination"),
    current_farmer: Dict[str, Any] = Depends(get_current_farmer),
):
    """
    Retrieves paginated diagnosis history records for the authenticated farmer.
    - PROTECTED: Requires valid Farmer JWT bearer token in Authorization header.
    - Farmer data isolation: Strictly scoped to current_farmer['id'].
    - Sort: Newest first (created_at DESC, id DESC).
    - Returns total count, paginated items list, limit and offset.
    """
    history_data = get_farmer_diagnosis_history(
        farmer_id=current_farmer["id"],
        limit=limit,
        offset=offset
    )

    items = []
    for r in history_data["items"]:
        dis_name = r.get("disease_name") or ""
        pred_res = r.get("prediction_result") or ""
        is_healthy = "healthy" in dis_name.lower() or pred_res.lower() == "healthy"
        items.append(
            DiagnosisHistoryItem(
                id=r["id"],
                farmer_id=r["farmer_id"],
                crop_name=r.get("crop_name"),
                disease_name=dis_name,
                confidence=r.get("confidence"),
                prediction_result=pred_res,
                is_healthy=is_healthy,
                image_count=r.get("image_count", 1),
                preferred_language=r.get("preferred_language", "en"),
                created_at=r.get("created_at")
            )
        )

    return DiagnosisHistoryResponse(
        total=history_data["total"],
        items=items,
        limit=limit,
        offset=offset
    )
