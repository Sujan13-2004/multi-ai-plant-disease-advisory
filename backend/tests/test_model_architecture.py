"""
Unit Tests for Component 3: EfficientNet-B0 Model Architecture (PRJ-17 Phase 3 Step 1).

Validates:
1. Model initialization and custom 38-class classifier head.
2. Output tensor shape [batch_size, 38] across varied batch sizes.
3. CPU forward pass numerical validity (no NaN/Inf, softmax sum to 1.0).
4. Exact class-index alignment with datasets/metadata/class_to_idx.json.
5. Prediction interface structure (predicted_class, confidence, top-5 predictions).
6. Feature extraction layer dimension (1280-dim pooled embeddings).
7. Integration with DiseaseDetectionModel agent wrapper.
"""

from pathlib import Path
import pytest
import torch
import torch.nn as nn

from models.architecture.efficientnet_b0 import (
    PlantDiseaseEfficientNetB0,
    create_efficientnet_b0,
    load_model,
    predict_tensor,
    load_class_mapping,
    get_eval_transforms,
    get_device,
    NUM_PLANTVILLAGE_CLASSES
)
from agents.disease_detection_model import DiseaseDetectionModel


def test_model_initialization():
    """Verify model initialization, number of classes, and classifier head structure."""
    model = create_efficientnet_b0(num_classes=38, pretrained=False, dropout_rate=0.2)
    assert isinstance(model, PlantDiseaseEfficientNetB0)
    assert isinstance(model, nn.Module)
    assert model.num_classes == 38
    assert model.dropout_rate == 0.2
    assert model.input_size == (3, 224, 224)

    # Check classifier structure
    classifier = model.backbone.classifier
    assert isinstance(classifier, nn.Sequential)
    assert isinstance(classifier[0], nn.Dropout)
    assert classifier[0].p == 0.2
    assert isinstance(classifier[1], nn.Linear)
    assert classifier[1].in_features == 1280
    assert classifier[1].out_features == 38


@pytest.mark.parametrize("batch_size", [1, 2, 4, 8])
def test_model_output_shape(batch_size: int):
    """Verify forward pass returns exact tensor shape [batch_size, 38] for various batch sizes."""
    model = create_efficientnet_b0(num_classes=38, pretrained=False)
    model.eval()

    dummy_input = torch.randn(batch_size, 3, 224, 224)
    with torch.no_grad():
        output = model(dummy_input)

    assert isinstance(output, torch.Tensor)
    assert output.shape == (batch_size, 38)
    assert output.dtype == torch.float32


def test_cpu_forward_pass_numerical_validity():
    """Verify CPU forward pass produces finite logits and valid softmax probabilities."""
    model = create_efficientnet_b0(num_classes=38, pretrained=False, device=torch.device("cpu"))
    model.eval()

    dummy_input = torch.randn(3, 3, 224, 224, device="cpu")
    with torch.no_grad():
        logits = model(dummy_input)

    # Logits must be finite
    assert not torch.isnan(logits).any(), "Found NaN in model logits"
    assert not torch.isinf(logits).any(), "Found Inf in model logits"

    # Softmax probabilities must sum to 1.0 along class dimension
    probs = torch.softmax(logits, dim=1)
    sums = probs.sum(dim=1)
    for s in sums:
        assert abs(s.item() - 1.0) < 1e-5, f"Softmax sum deviates from 1.0: {s.item()}"


def test_class_mapping_consistency():
    """Verify exact 38-class mapping alignment with class_to_idx.json."""
    class_to_idx, idx_to_class = load_class_mapping()

    assert len(class_to_idx) == NUM_PLANTVILLAGE_CLASSES == 38
    assert len(idx_to_class) == 38

    # Indices must span exactly 0 through 37
    indices = sorted(list(idx_to_class.keys()))
    assert indices == list(range(38))

    # Test key classes from PlantVillage
    assert class_to_idx["Apple___Apple_scab"] == 0
    assert class_to_idx["Tomato___healthy"] == 37
    assert "Tomato___Early_blight" in class_to_idx
    assert "Potato___Late_blight" in class_to_idx

    # Invertibility check
    for c_name, idx in class_to_idx.items():
        assert idx_to_class[idx] == c_name


def test_prediction_interface_structure():
    """Verify predict_tensor returns predicted class, confidence, and top-5 ranked candidates."""
    model = create_efficientnet_b0(num_classes=38, pretrained=False)
    _, idx_to_class = load_class_mapping()

    dummy_input = torch.randn(1, 3, 224, 224)
    pred = predict_tensor(model, dummy_input, idx_to_class=idx_to_class, topk=5)

    assert "predicted_class" in pred
    assert "confidence" in pred
    assert "top_5_predictions" in pred
    assert "crop" in pred
    assert "disease_name" in pred
    assert "is_healthy" in pred

    top5 = pred["top_5_predictions"]
    assert len(top5) == 5

    # Check top candidate structure and ordering
    for item in top5:
        assert "class_index" in item
        assert "class_name" in item
        assert "crop" in item
        assert "disease_name" in item
        assert "is_healthy" in item
        assert "confidence" in item
        assert 0.0 <= item["confidence"] <= 1.0

    # Sorted descending by confidence
    confidences = [item["confidence"] for item in top5]
    assert confidences == sorted(confidences, reverse=True)
    assert pred["confidence"] == top5[0]["confidence"]
    assert pred["predicted_class"] == top5[0]["class_name"]


def test_feature_extraction_layer():
    """Verify extract_features returns pooled 1280-dimensional embeddings."""
    model = create_efficientnet_b0(num_classes=38, pretrained=False)
    model.eval()

    dummy_input = torch.randn(2, 3, 224, 224)
    with torch.no_grad():
        features = model.extract_features(dummy_input)

    assert features.shape == (2, 1280)
    assert not torch.isnan(features).any()


def test_eval_transforms():
    """Verify evaluation transforms produce correctly normalized 3x224x224 tensors."""
    from PIL import Image
    transforms_pipeline = get_eval_transforms()

    # Create dummy 500x300 RGB PIL image
    dummy_img = Image.new("RGB", (500, 300), color=(128, 200, 80))
    tensor = transforms_pipeline(dummy_img)

    assert tensor.shape == (3, 224, 224)
    assert tensor.dtype == torch.float32
    # Verify standard ImageNet range
    assert tensor.min() < 0.0
    assert tensor.max() > 0.0


def test_disease_detection_agent_integration():
    """Verify DiseaseDetectionModel agent wrapper executes cleanly."""
    agent = DiseaseDetectionModel()
    assert agent.name == "Disease Detection Model"
    assert agent.target_classes == 38

    # Test with dummy tensor
    dummy_tensor = torch.randn(1, 3, 224, 224)
    result = agent.predict(dummy_tensor, crop_hint="Tomato")

    assert "predicted_class" in result
    assert "confidence" in result
    assert "top_5_predictions" in result
    assert "top_candidates" in result
    assert len(result["top_5_predictions"]) == 5

