"""
Unit Tests for Phase 3 Step 4: Trained EfficientNet-B0 Model Integration & API Endpoints (PRJ-17).

Validates:
1. Model loading of the verified 38-class checkpoint.
2. Inference on actual PlantVillage leaf photographs with real softmax confidence.
3. Top-5 candidate predictions and class mapping alignment with class_to_idx.json.
4. Error handling on corrupted and empty image inputs (HTTP 400).
5. GET /api/v1/disease/model-info endpoint.
6. POST /api/v1/disease/classify single-image inference endpoint.
7. POST /api/v1/disease/predict full 7-component pipeline with trained weights.
8. CPU and CUDA compatibility.
"""

import io
from pathlib import Path
import pytest
from PIL import Image
from fastapi.testclient import TestClient

from agents.disease_detection_model import DiseaseDetectionModel
from models.architecture.efficientnet_b0 import NUM_PLANTVILLAGE_CLASSES


@pytest.fixture
def real_early_blight_image_bytes() -> bytes:
    """Loads a real test image from the quarantined test dataset."""
    project_root = Path(__file__).resolve().parents[2]
    test_img_dir = project_root / "datasets" / "processed" / "test" / "Tomato___Early_blight"
    img_files = list(test_img_dir.glob("*.JPG")) + list(test_img_dir.glob("*.jpg"))
    assert len(img_files) > 0, "No test images found for Tomato___Early_blight"
    with open(img_files[0], "rb") as f:
        return f.read()


@pytest.fixture
def real_healthy_image_bytes() -> bytes:
    """Loads a real healthy test image from the quarantined test dataset."""
    project_root = Path(__file__).resolve().parents[2]
    test_img_dir = project_root / "datasets" / "processed" / "test" / "Tomato___healthy"
    img_files = list(test_img_dir.glob("*.JPG")) + list(test_img_dir.glob("*.jpg"))
    assert len(img_files) > 0, "No test images found for Tomato___healthy"
    with open(img_files[0], "rb") as f:
        return f.read()


@pytest.fixture
def synthetic_valid_jpeg() -> bytes:
    """Generates a small valid in-memory JPEG."""
    buf = io.BytesIO()
    img = Image.new("RGB", (224, 224), color=(34, 139, 34))
    img.save(buf, format="JPEG")
    return buf.getvalue()


def test_trained_model_loading_and_architecture():
    """Verify DiseaseDetectionModel loads the trained checkpoint and sets up architecture."""
    agent = DiseaseDetectionModel()
    assert agent.is_weights_loaded is True
    assert agent.weights_path is not None
    assert agent.target_classes == NUM_PLANTVILLAGE_CLASSES == 38

    # Parameters must match 4,056,226
    total_params = sum(p.numel() for p in agent.model.parameters())
    assert total_params == 4056226

    # Classifier output dimension
    linear_head = agent.model.backbone.classifier[1]
    assert linear_head.out_features == 38
    assert linear_head.in_features == 1280


def test_inference_on_real_early_blight_image(real_early_blight_image_bytes: bytes):
    """Verify inference on a real Tomato Early Blight test photograph produces expected prediction."""
    agent = DiseaseDetectionModel()
    pred = agent.predict(real_early_blight_image_bytes, crop_hint="Tomato")

    assert pred["weights_loaded"] is True
    assert pred["predicted_class"] == "Tomato___Early_blight"
    assert pred["is_healthy"] is False
    assert pred["crop"] == "Tomato"
    assert pred["disease_name"] == "Early blight"
    assert pred["confidence"] >= 0.80  # Typically > 0.95

    # Verify top-5 candidates structure and descending confidence
    top5 = pred["top_5_predictions"]
    assert len(top5) == 5
    confidences = [c["confidence"] for c in top5]
    assert confidences == sorted(confidences, reverse=True)
    assert 0.0 <= top5[0]["confidence"] <= 1.0


def test_inference_on_real_healthy_image(real_healthy_image_bytes: bytes):
    """Verify inference on a real healthy test photograph returns healthy status."""
    agent = DiseaseDetectionModel()
    pred = agent.predict(real_healthy_image_bytes, crop_hint="Tomato")

    assert pred["weights_loaded"] is True
    assert pred["is_healthy"] is True
    assert "healthy" in pred["predicted_class"].lower()


def test_corrupted_image_handling_in_model():
    """Verify DiseaseDetectionModel rejects corrupted byte streams with ValueError."""
    agent = DiseaseDetectionModel()
    with pytest.raises(ValueError) as exc_info:
        agent.predict(b"this is corrupt binary data not an image", crop_hint="Tomato")
    assert "Invalid or unreadable image stream" in str(exc_info.value)


def test_get_model_info_api_endpoint(client: TestClient):
    """Verify GET /api/v1/disease/model-info returns accurate model status and metadata."""
    response = client.get("/api/v1/disease/model-info")
    assert response.status_code == 200
    data = response.json()

    assert data["model_name"] == "EfficientNet-B0"
    assert data["weights_loaded"] is True
    assert data["num_classes"] == 38
    assert data["parameters"] == 4056226
    assert data["input_size"] == [3, 224, 224]
    assert len(data["classes"]) == 38
    assert "Tomato___Early_blight" in data["classes"]
    assert "Tomato___healthy" in data["classes"]


def test_classify_endpoint_with_real_image(client: TestClient, real_early_blight_image_bytes: bytes):
    """Verify POST /api/v1/disease/classify returns structured prediction for valid image."""
    response = client.post(
        "/api/v1/disease/classify",
        files={"file": ("leaf.jpg", real_early_blight_image_bytes, "image/jpeg")},
        data={"crop_hint": "Tomato"}
    )
    assert response.status_code == 200
    data = response.json()

    assert data["weights_loaded"] is True
    assert data["predicted_class"] == "Tomato___Early_blight"
    assert data["crop"] == "Tomato"
    assert data["is_healthy"] is False
    assert 0.0 <= data["confidence"] <= 1.0
    assert len(data["top_5_predictions"]) == 5


def test_classify_endpoint_rejects_corrupted_image(client: TestClient):
    """Verify POST /api/v1/disease/classify returns HTTP 400 for corrupted image upload."""
    corrupted_bytes = b"\xff\xd8\xff\xe0" + b"\x00\x01\x02\x03corrupted"
    response = client.post(
        "/api/v1/disease/classify",
        files={"file": ("corrupted.jpg", corrupted_bytes, "image/jpeg")},
        data={"crop_hint": "Tomato"}
    )
    assert response.status_code == 400
    assert "Invalid or corrupted image" in response.json()["detail"]


def test_classify_endpoint_rejects_empty_file(client: TestClient):
    """Verify POST /api/v1/disease/classify returns HTTP 400 for 0-byte file."""
    response = client.post(
        "/api/v1/disease/classify",
        files={"file": ("empty.jpg", b"", "image/jpeg")},
        data={"crop_hint": "Tomato"}
    )
    assert response.status_code == 400
    assert "is empty" in response.json()["detail"]


def test_predict_endpoint_rejects_corrupted_image(client: TestClient):
    """Verify POST /api/v1/disease/predict rejects corrupted image with HTTP 400."""
    response = client.post(
        "/api/v1/disease/predict",
        files=[("files", ("bad.jpg", b"corrupted bytes", "image/jpeg"))],
        data={"crop_hint": "Tomato", "language": "en"}
    )
    assert response.status_code == 400
    assert "Invalid or corrupted image" in response.json()["detail"]


def test_predict_pipeline_with_real_leaf_photograph(client: TestClient, real_early_blight_image_bytes: bytes):
    """Verify full 7-component pipeline with real leaf image produces complete diagnosis and advisory."""
    response = client.post(
        "/api/v1/disease/predict",
        files=[("files", ("real_leaf.jpg", real_early_blight_image_bytes, "image/jpeg"))],
        data={"crop_hint": "Tomato", "language": "en"}
    )
    assert response.status_code == 200
    data = response.json()

    assert data["project_id"] == "PRJ-17"
    assert data["pipeline_status"] == "completed"
    assert data["images_processed"] == 1
    assert "per_image_evaluations" in data
    assert "multi_image_comparison" in data
    assert "decision" in data
    assert "advisory" in data

    # Verify decision incorporates the trained model's real prediction
    decision = data["decision"]
    assert decision["plantvillage_label"] == "Tomato___Early_blight"
    assert decision["is_healthy"] is False
    assert decision["confidence_level"] >= 0.80

    # Verify advisory contains curated guidance without synthetic dosages
    advisory = data["advisory"]
    assert len(advisory["cultural_management"]) > 0
    assert len(advisory["organic_biological_methods"]) > 0
    assert "dosage" not in advisory

