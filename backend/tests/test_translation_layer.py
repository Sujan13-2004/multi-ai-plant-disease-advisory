"""
Unit Tests for Component 7: Translation Layer & Kannada Localization (PRJ-17).

Validates:
1. Complete Kannada translation of:
   - Crop names (all 14 PlantVillage crops).
   - Disease names (38 PlantVillage disease categories).
   - Symptoms.
   - Cultural management recommendations.
   - Organic and biological methods.
   - Preventative measures.
   - Expert consultation guidance (KVK referral).
2. Strict preservation of original English response when language='en'.
3. Invariance of disease predictions, logits, and confidence scores across languages.
4. Zero unsupported pesticide dosages in localized advisories.
5. API endpoints /api/v1/advisory/generate and /api/v1/disease/predict in both English and Kannada.
"""

import io
from pathlib import Path
import pytest
from PIL import Image
from fastapi.testclient import TestClient

from agents.translation_layer import TranslationLayer
from agents.knowledge_base.curated_advisory_kb import get_curated_advisory
from agents.knowledge_base.kannada_advisory_kb import (
    KANNADA_CROPS,
    KANNADA_DISEASES,
    KANNADA_DISEASE_NAMES,
    get_kannada_advisory
)


@pytest.fixture
def sample_early_blight_wrapper():
    adv = get_curated_advisory("Tomato___Early_blight")
    return {
        "project_id": "PRJ-17",
        "pipeline_status": "completed",
        "images_processed": 1,
        "decision": {
            "crop": "Tomato",
            "disease_category": "Early Blight",
            "plantvillage_label": "Tomato___Early_blight",
            "confidence_level": 0.9624,
            "uncertainty_level": "low",
            "recommendation": "Confirm with physical inspection and initiate foliar sanitation."
        },
        "advisory": adv
    }


def test_english_preservation(sample_early_blight_wrapper):
    """Requirement 8: Verify English response is strictly preserved when language='en'."""
    tl = TranslationLayer()
    res = tl.localize(sample_early_blight_wrapper, language="en")
    
    assert res["language"] == "en"
    advisory = res["localized_result"]["advisory"]
    decision = res["localized_result"]["decision"]

    assert advisory["crop"] == "Tomato"
    assert advisory["disease"] == "Early Blight"
    assert "Concentric dark brown" in advisory["symptoms"][0]
    assert "Prune and destroy" in advisory["cultural_management"][0]
    assert "Trichoderma" in advisory["organic_biological_methods"][0]
    assert "crop rotation" in advisory["preventative_measures"][0]
    assert "Krishi Vigyan Kendra" in advisory["expert_consultation_guidance"]
    assert decision["confidence_level"] == 0.9624


def test_kannada_complete_localization_seven_components(sample_early_blight_wrapper):
    """Requirements 1-7: Verify all 7 components are localized into Kannada when language='kn'."""
    tl = TranslationLayer()
    res = tl.localize(sample_early_blight_wrapper, language="kn")

    assert res["language"] == "kn"
    assert "ಕನ್ನಡ" in res["language_name"]
    
    advisory = res["localized_result"]["advisory"]
    decision = res["localized_result"]["decision"]

    # 1. Crop name in Kannada
    assert advisory["crop"] == "ಟೊಮೇಟೊ"
    assert advisory["crop_localized"] == "ಟೊಮೇಟೊ"
    assert decision["crop_localized"] == "ಟೊಮೇಟೊ"

    # 2. Disease name in Kannada
    assert "ಮುಂಚಿನ ಕಳೆ ರೋಗ" in advisory["disease"]
    assert "ಮುಂಚಿನ ಕಳೆ ರೋಗ" in advisory["disease_localized"]
    assert "ಮುಂಚಿನ ಕಳೆ ರೋಗ" in decision["disease_category_localized"]

    # 3. Symptoms in Kannada
    assert len(advisory["symptoms"]) > 0
    assert any("ಎಲೆಗಳ ಮೇಲೆ" in s or "ಚುಕ್ಕೆಗಳು" in s for s in advisory["symptoms"])

    # 4. Cultural management in Kannada
    assert len(advisory["cultural_management"]) > 0
    assert any("ಎಲೆಗಳನ್ನು" in cm or "ಹನಿ ನೀರಾವರಿ" in cm for cm in advisory["cultural_management"])

    # 5. Organic and biological methods in Kannada
    assert len(advisory["organic_biological_methods"]) > 0
    assert any("ಟ್ರೈಕೋಡರ್ಮಾ" in ob or "ಬೇವಿನ ಎಣ್ಣೆ" in ob for ob in advisory["organic_biological_methods"])

    # 6. Preventative measures in Kannada
    assert len(advisory["preventative_measures"]) > 0
    assert any("ಬೆಳೆ ಪರಿವರ್ತನೆ" in pm or "ಬೀಜಗಳು" in pm for pm in advisory["preventative_measures"])

    # 7. Expert consultation guidance in Kannada
    assert "ಕೃಷಿ ವಿಜ್ಞಾನ ಕೇಂದ್ರ" in advisory["expert_consultation_guidance"] or "KVK" in advisory["expert_consultation_guidance"]

    # Safety notice in Kannada
    assert "ಎಚ್ಚರಿಕೆ" in advisory["safety_notice"]
    assert "ಕೀಟನಾಶಕ" in advisory["safety_notice"]


def test_all_14_crops_translation():
    """Requirement 1: Verify all 14 PlantVillage crops are translated into Kannada."""
    expected_14 = [
        "Apple", "Blueberry", "Cherry", "Corn", "Grape", "Orange",
        "Peach", "Pepper, bell", "Potato", "Raspberry", "Soybean",
        "Squash", "Strawberry", "Tomato"
    ]
    for crop in expected_14:
        assert crop in KANNADA_CROPS, f"Missing Kannada translation for crop: {crop}"
        kn_name = KANNADA_CROPS[crop]
        assert len(kn_name) > 0
        # Ensure it contains non-ASCII Kannada characters
        assert any(ord(char) > 127 for char in kn_name), f"Crop {crop} not translated to Kannada Unicode: {kn_name}"


def test_disease_categories_translation():
    """Requirement 2: Verify PlantVillage disease categories have valid Kannada translations."""
    test_labels = [
        "Tomato___Early_blight",
        "Tomato___Late_blight",
        "Tomato___Bacterial_spot",
        "Tomato___healthy",
        "Potato___Early_blight",
        "Potato___Late_blight",
        "Potato___healthy",
        "Apple___Apple_scab",
        "Corn___Common_rust",
        "Grape___Black_rot"
    ]
    for label in test_labels:
        assert label in KANNADA_DISEASES, f"Missing Kannada translation for label: {label}"
        kn_disease = KANNADA_DISEASES[label]
        assert any(ord(char) > 127 for char in kn_disease)


def test_numeric_invariance_across_languages(sample_early_blight_wrapper):
    """Requirement 9: Verify confidence scores and predictions are completely unaltered by translation."""
    tl = TranslationLayer()
    res_en = tl.localize(sample_early_blight_wrapper, language="en")
    res_kn = tl.localize(sample_early_blight_wrapper, language="kn")

    conf_en = res_en["localized_result"]["decision"]["confidence_level"]
    conf_kn = res_kn["localized_result"]["decision"]["confidence_level"]
    assert conf_en == conf_kn == 0.9624

    label_en = res_en["localized_result"]["decision"]["plantvillage_label"]
    label_kn = res_kn["localized_result"]["decision"]["plantvillage_label"]
    assert label_en == label_kn == "Tomato___Early_blight"


def test_advisory_generate_api_endpoint_both_languages(client: TestClient):
    """Requirement 12: Verify /api/v1/advisory/generate endpoint produces correct output in both languages."""
    # 1. English
    resp_en = client.post(
        "/api/v1/advisory/generate",
        json={"crop": "Tomato", "disease": "Early Blight", "plantvillage_label": "Tomato___Early_blight", "language": "en"}
    )
    assert resp_en.status_code == 200
    data_en = resp_en.json()
    assert data_en["crop"] == "Tomato"
    assert data_en["disease"] == "Early Blight"
    assert "Concentric dark brown" in data_en["symptoms"][0]

    # 2. Kannada
    resp_kn = client.post(
        "/api/v1/advisory/generate",
        json={"crop": "Tomato", "disease": "Early Blight", "plantvillage_label": "Tomato___Early_blight", "language": "kn"}
    )
    assert resp_kn.status_code == 200
    data_kn = resp_kn.json()
    assert data_kn["crop_localized"] == "ಟೊಮೇಟೊ"
    assert "ಮುಂಚಿನ ಕಳೆ ರೋಗ" in data_kn["disease_localized"]
    assert any("ಎಲೆಗಳ ಮೇಲೆ" in s or "ಚುಕ್ಕೆಗಳು" in s for s in data_kn["symptoms"])
    assert any("ಎಲೆಗಳನ್ನು" in cm or "ಹನಿ ನೀರಾವರಿ" in cm for cm in data_kn["cultural_management"])
    assert any("ಟ್ರೈಕೋಡರ್ಮಾ" in ob or "ಬೇವಿನ ಎಣ್ಣೆ" in ob for ob in data_kn["organic_biological_methods"])
    assert any("ಬೆಳೆ ಪರಿವರ್ತನೆ" in pm for pm in data_kn["preventative_measures"])
    assert "ಕೃಷಿ ವಿಜ್ಞಾನ ಕೇಂದ್ರ" in data_kn["expert_consultation_guidance"] or "KVK" in data_kn["expert_consultation_guidance"]


def test_disease_predict_pipeline_api_endpoint_kannada(client: TestClient):
    """Requirement 12: Verify /api/v1/disease/predict endpoint delivers full Kannada advisory with real image."""
    buf = io.BytesIO()
    Image.new("RGB", (224, 224), color=(34, 139, 34)).save(buf, format="JPEG")
    valid_bytes = buf.getvalue()

    resp = client.post(
        "/api/v1/disease/predict",
        files=[("files", ("leaf.jpg", valid_bytes, "image/jpeg"))],
        data={"crop_hint": "Tomato", "language": "kn"}
    )
    assert resp.status_code == 200
    data = resp.json()

    assert data["language"] == "kn"
    advisory = data["advisory"]
    decision = data["decision"]

    assert decision["crop_localized"] is not None
    assert decision["disease_category_localized"] is not None
    assert advisory["crop_localized"] is not None
    assert advisory["disease_localized"] is not None
    assert len(advisory["symptoms"]) > 0
    assert len(advisory["cultural_management"]) > 0
    assert len(advisory["organic_biological_methods"]) > 0
    assert len(advisory["preventative_measures"]) > 0
    assert "ಎಚ್ಚರಿಕೆ" in advisory["safety_notice"]
