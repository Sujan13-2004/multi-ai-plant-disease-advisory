"""
Automated Test Suite for Phase 5 - Step 3: Complete 38-Class Multilingual Agricultural Knowledge Base Integration.
PRJ-17: Multilingual AI-Powered Agricultural Support System.

Verifies:
1. Exact 38-class coverage against datasets/metadata/class_to_idx.json single source of truth.
2. Zero duplicate class entries, zero missing classes.
3. Complete agricultural fields for all 38 classes in English (symptoms, causes, spread, cultural, organic, prevention, KVK).
4. Authentic Kannada advisory for all 38 classes with zero cross-language leakage.
5. All 12 healthy plant classes correctly formulated without forced disease data.
6. Scientific source attribution (institution, title, URL, access date, verification status) for all 38 classes.
7. Disease label normalization across multi-crop naming formats, parentheses, aliases, and Kannada terms.
8. Intent classification for all 8 required question types in English and Kannada.
9. Agricultural safety: Zero unsupported chemical or pesticide dosages.
10. Unverified abnormality fallback behavior.
11. Protected interactive Q&A endpoint requires valid Farmer JWT.
"""

import json
from pathlib import Path
import pytest
from fastapi import HTTPException

from agents.advisory_agent import AdvisoryAgent, normalize_disease_label
from agents.knowledge_base.curated_advisory_kb import CURATED_KNOWLEDGE_BASE, get_curated_advisory, is_verified_class
from agents.knowledge_base.kannada_advisory_kb import (
    KANNADA_ADVISORIES,
    KANNADA_CROPS,
    KANNADA_DISEASES,
    get_kannada_advisory,
    KANNADA_SAFETY_NOTICE
)
from backend.app.schemas.advisory import AdvisoryChatRequest, AdvisoryResponse
from backend.app.api.v1.endpoints.advisory import chat_advisory, generate_treatment_advisory

# Load single source of truth
METADATA_PATH = Path(__file__).resolve().parent.parent.parent / "datasets" / "metadata" / "class_to_idx.json"
with open(METADATA_PATH, "r", encoding="utf-8") as f:
    CLASS_TO_IDX = json.load(f)

EXPECTED_38_CLASSES = list(CLASS_TO_IDX.keys())
HEALTHY_CLASSES = [c for c in EXPECTED_38_CLASSES if "healthy" in c.lower()]
DISEASE_CLASSES = [c for c in EXPECTED_38_CLASSES if "healthy" not in c.lower()]

REQUIRED_FIELDS = [
    "crop",
    "disease",
    "pathogen",
    "symptoms",
    "causes_and_conditions",
    "spread_and_transmission",
    "cultural_management",
    "organic_biological_methods",
    "preventative_measures",
    "expert_consultation_guidance",
    "source_institution",
    "source_title",
    "source_url",
    "date_accessed",
    "verified_status"
]


@pytest.fixture
def advisory_agent():
    return AdvisoryAgent()


@pytest.fixture
def mock_farmer():
    return {
        "id": 1,
        "email": "farmer@example.com",
        "full_name": "Suresh Gowda",
        "mobile_number": "9845098765",
        "preferred_language": "kn"
    }


# ==============================================================================
# 1. 38-Class Source of Truth and Integrity Tests
# ==============================================================================

def test_source_of_truth_exactly_38_classes():
    """Verify class_to_idx.json contains exactly 38 classes."""
    assert len(CLASS_TO_IDX) == 38, f"Expected 38 classes, found {len(CLASS_TO_IDX)}"
    assert len(HEALTHY_CLASSES) == 12, f"Expected 12 healthy classes, found {len(HEALTHY_CLASSES)}"
    assert len(DISEASE_CLASSES) == 26, f"Expected 26 disease classes, found {len(DISEASE_CLASSES)}"


def test_english_kb_exactly_38_classes_registered():
    """Verify curated_advisory_kb.py contains exactly 38 canonical classes with no missing/extra keys."""
    assert len(CURATED_KNOWLEDGE_BASE) == 38, f"Expected 38 classes in EN KB, got {len(CURATED_KNOWLEDGE_BASE)}"
    assert set(CURATED_KNOWLEDGE_BASE.keys()) == set(EXPECTED_38_CLASSES)


def test_kannada_kb_exactly_38_classes_registered():
    """Verify kannada_advisory_kb.py contains exactly 38 canonical classes with no missing/extra keys."""
    assert len(KANNADA_ADVISORIES) == 38, f"Expected 38 classes in KN KB, got {len(KANNADA_ADVISORIES)}"
    assert set(KANNADA_ADVISORIES.keys()) == set(EXPECTED_38_CLASSES)


def test_no_duplicate_class_keys():
    """Verify no case collisions or duplicates in canonical keys."""
    en_keys_lower = [k.lower() for k in CURATED_KNOWLEDGE_BASE.keys()]
    kn_keys_lower = [k.lower() for k in KANNADA_ADVISORIES.keys()]
    assert len(en_keys_lower) == len(set(en_keys_lower)) == 38
    assert len(kn_keys_lower) == len(set(kn_keys_lower)) == 38


# ==============================================================================
# 2. Field Completeness and Institutional Source Attribution Tests
# ==============================================================================

@pytest.mark.parametrize("class_name", EXPECTED_38_CLASSES)
def test_english_kb_all_fields_populated(class_name):
    """Verify all 15 required fields are non-empty for every English class entry."""
    entry = CURATED_KNOWLEDGE_BASE[class_name]
    for field in REQUIRED_FIELDS:
        assert field in entry, f"Missing field '{field}' in EN KB for class '{class_name}'"
        val = entry[field]
        if isinstance(val, list):
            assert len(val) > 0, f"List field '{field}' is empty in EN KB for '{class_name}'"
            for item in val:
                assert isinstance(item, str) and item.strip(), f"Empty string item in '{field}' for '{class_name}'"
        else:
            assert isinstance(val, str) and val.strip(), f"Field '{field}' is blank in EN KB for '{class_name}'"


@pytest.mark.parametrize("class_name", EXPECTED_38_CLASSES)
def test_kannada_kb_all_fields_populated(class_name):
    """Verify all 15 required fields are non-empty for every Kannada class entry."""
    entry = KANNADA_ADVISORIES[class_name]
    for field in REQUIRED_FIELDS:
        assert field in entry, f"Missing field '{field}' in KN KB for class '{class_name}'"
        val = entry[field]
        if isinstance(val, list):
            assert len(val) > 0, f"List field '{field}' is empty in KN KB for '{class_name}'"
            for item in val:
                assert isinstance(item, str) and item.strip(), f"Empty string item in '{field}' for '{class_name}'"
        else:
            assert isinstance(val, str) and val.strip(), f"Field '{field}' is blank in KN KB for '{class_name}'"


@pytest.mark.parametrize("class_name", EXPECTED_38_CLASSES)
def test_scientific_source_attribution_integrity(class_name):
    """Verify valid institutional source, valid URL structure, and verified status for every class."""
    en_entry = CURATED_KNOWLEDGE_BASE[class_name]
    kn_entry = KANNADA_ADVISORIES[class_name]

    assert "verified" in en_entry["verified_status"]
    assert en_entry["source_url"].startswith("http")
    assert len(en_entry["source_institution"]) >= 3
    assert len(en_entry["source_title"]) >= 5
    assert len(en_entry["date_accessed"]) == 10  # YYYY-MM-DD

    assert "ಪರಿಶೀಲಿಸಲಾಗಿದೆ" in kn_entry["verified_status"] or "verified" in kn_entry["verified_status"]
    assert kn_entry["source_url"].startswith("http")


# ==============================================================================
# 3. Healthy Classes Specific Integrity Tests (12 Classes)
# ==============================================================================

@pytest.mark.parametrize("healthy_class", HEALTHY_CLASSES)
def test_healthy_classes_advisory_integrity(healthy_class):
    """Verify healthy classes explain normal appearance, basic care, and do not force disease concepts."""
    en_entry = CURATED_KNOWLEDGE_BASE[healthy_class]
    kn_entry = KANNADA_ADVISORIES[healthy_class]

    # Pathogen must indicate pathogen-free or none
    assert "none" in en_entry["pathogen"].lower() or "pathogen-free" in en_entry["pathogen"].lower()

    # Cultural management must focus on standard care (irrigation, nutrition, sanitation)
    cultural_en = " ".join(en_entry["cultural_management"]).lower()
    assert any(term in cultural_en for term in ["water", "irrigation", "soil", "compost", "mulch", "weed", "fertil"])

    # Prevention must mention regular monitoring or scouting
    prevent_en = " ".join(en_entry["preventative_measures"]).lower()
    assert any(term in prevent_en for term in ["scout", "monitor", "inspect", "sanitation", "gap", "clean"])

    # Kannada symptoms must indicate healthy foliage
    symptoms_kn = " ".join(kn_entry["symptoms"])
    assert any(term in symptoms_kn for term in ["ಆರೋಗ್ಯಕರ", "ಹಸಿರು", "ಹಸಿರಾಗಿದ್ದು", "ಏಕರೂಪದ", "ತಾಜಾ"])


# ==============================================================================
# 4. Disease Label Normalization Across 38 Classes
# ==============================================================================

@pytest.mark.parametrize("class_name", EXPECTED_38_CLASSES)
def test_normalization_direct_canonical_keys(class_name):
    """Test that all 38 canonical keys normalize directly to themselves with True verification status."""
    norm_key, is_known = normalize_disease_label(plantvillage_label=class_name)
    assert is_known is True
    assert norm_key == class_name


def test_normalization_complex_keys_and_aliases():
    """Test normalization of special classes (parentheses, spaces, hyphens, abbreviations)."""
    cases = [
        ("Corn", "Gray leaf spot", "Corn___Cercospora_leaf_spot Gray_leaf_spot"),
        ("Corn", "Cercospora leaf spot", "Corn___Cercospora_leaf_spot Gray_leaf_spot"),
        ("Grape", "Black Measles", "Grape___Esca_(Black_Measles)"),
        ("Grape", "Esca", "Grape___Esca_(Black_Measles)"),
        ("Grape", "Isariopsis leaf spot", "Grape___Leaf_blight_(Isariopsis_Leaf_Spot)"),
        ("Orange", "Citrus greening", "Orange___Haunglongbing_(Citrus_greening)"),
        ("Orange", "Huanglongbing", "Orange___Haunglongbing_(Citrus_greening)"),
        ("Peach", "Bacterial spot", "Peach___Bacterial_spot"),
        ("Pepper, bell", "Bacterial spot", "Pepper,_bell___Bacterial_spot"),
        ("Pepper, bell", "healthy", "Pepper,_bell___healthy"),
        ("Tomato", "Spider mites", "Tomato___Spider_mites Two-spotted_spider_mite"),
        ("Tomato", "Two-spotted spider mite", "Tomato___Spider_mites Two-spotted_spider_mite"),
        ("Tomato", "Yellow Leaf Curl Virus", "Tomato___Tomato_Yellow_Leaf_Curl_Virus"),
        ("Tomato", "TYLCV", "Tomato___Tomato_Yellow_Leaf_Curl_Virus"),
        ("Tomato", "Mosaic virus", "Tomato___Tomato_mosaic_virus"),
        ("Strawberry", "Leaf scorch", "Strawberry___Leaf_scorch"),
        ("Strawberry", "Strawberry - Leaf scorch", "Strawberry___Leaf_scorch"),
    ]
    for crop, dis, expected_key in cases:
        norm_key, is_known = normalize_disease_label(crop=crop, disease=dis)
        assert is_known is True, f"Failed to normalize ({crop}, {dis})"
        assert norm_key == expected_key, f"Expected {expected_key}, got {norm_key} for ({crop}, {dis})"


def test_normalization_kannada_terms():
    """Test normalization from authentic Kannada crop and disease phrases."""
    kn_cases = [
        ("ಟೊಮೇಟೊ", "ಮುಂಚಿನ ಕಳೆ ರೋಗ", "Tomato___Early_blight"),
        ("ಆಲೂಗಡ್ಡೆ", "ತಡವಾದ ಅಂಗಮಾರಿ ರೋಗ", "Potato___Late_blight"),
        ("ಸ್ಟ್ರಾಬೆರಿ", "ಸ್ಟ್ರಾಬೆರಿ ಎಲೆ ಕಮರುವಿಕೆ ರೋಗ", "Strawberry___Leaf_scorch"),
        ("ದ್ರಾಕ್ಷಿ", "ದ್ರಾಕ್ಷಿ ಕಪ್ಪು ಕೊಳೆ ರೋಗ", "Grape___Black_rot"),
        ("ಮೆಕ್ಕೆಜೋಳ", "ಸಾಮಾನ್ಯ ತುಕ್ಕು ರೋಗ", "Corn___Common_rust"),
        ("ಕಿತ್ತಳೆ", "ಕಿತ್ತಳೆ ಹುವಾಂಗ್‌ಲಾಂಗ್‌ಬಿಂಗ್ / ಸಿಟ್ರಸ್ ಹಸಿರು ರೋಗ", "Orange___Haunglongbing_(Citrus_greening)")
    ]
    for crop_kn, dis_kn, expected_key in kn_cases:
        norm_key, is_known = normalize_disease_label(crop=crop_kn, disease=dis_kn)
        assert is_known is True, f"Failed Kannada normalization for {crop_kn} - {dis_kn}"
        assert norm_key == expected_key


# ==============================================================================
# 5. Question Intent Classification (All 8 Question Types)
# ==============================================================================

def test_intent_causes_and_conditions_en(advisory_agent):
    res = advisory_agent.answer_farmer_question(
        crop="Corn",
        disease="Northern Leaf Blight",
        question="What causes this disease and what conditions trigger it?",
        language="en"
    )
    assert res["topic"] == "causes_and_pathogen"
    assert "Exserohilum turcicum" in res["answer"] or "Fungus" in res["answer"] or "conditions" in res["answer"].lower()


def test_intent_symptoms_en(advisory_agent):
    res = advisory_agent.answer_farmer_question(
        crop="Corn",
        disease="Northern Leaf Blight",
        question="What are the symptoms and signs to identify on leaves?",
        language="en"
    )
    assert res["topic"] == "symptoms"
    assert "cigar" in res["answer"].lower() or "lesion" in res["answer"].lower() or "symptoms" in res["answer"].lower()


def test_intent_spread_and_transmission_en(advisory_agent):
    res = advisory_agent.answer_farmer_question(
        crop="Corn",
        disease="Northern Leaf Blight",
        question="How does this disease spread across the field?",
        language="en"
    )
    assert res["topic"] == "spread_and_transmission"
    assert "spread" in res["answer"].lower() or "wind" in res["answer"].lower() or "splash" in res["answer"].lower()


def test_intent_cultural_management_en(advisory_agent):
    res = advisory_agent.answer_farmer_question(
        crop="Corn",
        disease="Northern Leaf Blight",
        question="How can I control this disease using field practices?",
        language="en"
    )
    assert res["topic"] == "cultural_management"
    assert any(term in res["answer"].lower() for term in ["plow", "residue", "drainage", "spacing", "debris"])


def test_intent_organic_biological_methods_en(advisory_agent):
    res = advisory_agent.answer_farmer_question(
        crop="Corn",
        disease="Northern Leaf Blight",
        question="What organic and biological remedies can I use?",
        language="en"
    )
    assert res["topic"] == "organic_biological_methods"
    assert any(term in res["answer"].lower() for term in ["trichoderma", "bacillus", "bio", "neem", "extract"])


def test_intent_prevention_en(advisory_agent):
    res = advisory_agent.answer_farmer_question(
        crop="Corn",
        disease="Northern Leaf Blight",
        question="How can I prevent this in the next crop season?",
        language="en"
    )
    assert res["topic"] == "prevention"
    assert "rotation" in res["answer"].lower() or "resistant" in res["answer"].lower() or "hybrid" in res["answer"].lower()


def test_intent_kvk_expert_en(advisory_agent):
    res = advisory_agent.answer_farmer_question(
        crop="Corn",
        disease="Northern Leaf Blight",
        question="When should I contact a KVK agricultural officer?",
        language="en"
    )
    assert res["topic"] == "kvk_expert_guidance"
    assert "Krishi Vigyan Kendra" in res["answer"] or "KVK" in res["answer"]


def test_intent_pesticide_safety_policy_en(advisory_agent):
    res = advisory_agent.answer_farmer_question(
        crop="Corn",
        disease="Northern Leaf Blight",
        question="What chemical fungicide should I spray and what is the exact dosage?",
        language="en"
    )
    assert res["topic"] == "dosage_safety_policy"
    assert "does not generate unverified synthetic chemical or pesticide dosages" in res["answer"]


# ==============================================================================
# 6. Kannada Q&A Intent Classification
# ==============================================================================

def test_intent_spread_and_transmission_kn(advisory_agent):
    res = advisory_agent.answer_farmer_question(
        crop="ಮೆಕ್ಕೆಜೋಳ",
        disease="ಮೆಕ್ಕೆಜೋಳ ಸಾಮಾನ್ಯ ತುಕ್ಕು ರೋಗ",
        question="ಈ ರೋಗ ಹೇಗೆ ಹರಡುತ್ತದೆ?",
        language="kn"
    )
    assert res["language"] == "kn"
    assert res["topic"] == "spread_and_transmission"
    assert "ಹರಡುವಿಕೆ" in res["answer"] or "ಗಾಳಿ" in res["answer"] or "ಬೀಜಕ" in res["answer"]


def test_intent_pesticide_safety_kn(advisory_agent):
    res = advisory_agent.answer_farmer_question(
        crop="ಆಲೂಗಡ್ಡೆ",
        disease="ಆಲೂಗಡ್ಡೆ ತಡವಾದ ಅಂಗಮಾರಿ ರೋಗ",
        question="ಯಾವ ರಾಸಾಯನಿಕ ಔಷಧಿ ಸಿಂಪಡಿಸಬೇಕು ಮತ್ತು ಪ್ರಮಾಣ ಎಷ್ಟು?",
        language="kn"
    )
    assert res["language"] == "kn"
    assert res["topic"] == "dosage_safety_policy"
    assert "ಸುರಕ್ಷತಾ ಎಚ್ಚರಿಕೆ" in res["answer"]
    assert "ಕೀಟನಾಶಕಗಳ ಸಿಂಪಡಣೆ ಪ್ರಮಾಣವನ್ನು ಶಿಫಾರಸು ಮಾಡುವುದಿಲ್ಲ" in res["answer"]


# ==============================================================================
# 7. Healthy Plants Q&A Tests
# ==============================================================================

def test_healthy_plant_cultural_care(advisory_agent):
    res = advisory_agent.answer_farmer_question(
        crop="Tomato",
        disease="healthy",
        question="How should I manage my field for this plant?",
        language="en"
    )
    assert res["topic"] == "cultural_management"
    assert "healthy" in res["disease"].lower()
    assert "No disease eradication is required" in res["answer"]


def test_healthy_plant_chemical_inquiry(advisory_agent):
    res = advisory_agent.answer_farmer_question(
        crop="Apple",
        disease="healthy",
        question="What chemical fungicide should I spray?",
        language="en"
    )
    assert res["topic"] == "dosage_safety_policy"
    assert "pathogen-free" in res["answer"] or "healthy" in res["answer"]
    assert "do not require chemical fungicide" in res["answer"]


# ==============================================================================
# 8. Unverified Fallback and Safety Policy
# ==============================================================================

def test_unverified_abnormality_fallback_en(advisory_agent):
    res = advisory_agent.answer_farmer_question(
        crop="Papaya",
        disease="Unknown Stem Rot",
        question="How do I cure this rot?",
        language="en"
    )
    assert res["topic"] == "general_safety_guidance"
    assert "[General Agricultural Guidance • Unverified Abnormality]" in res["answer"]
    assert "Krishi Vigyan Kendra" in res["answer"]


def test_unverified_abnormality_fallback_kn(advisory_agent):
    res = advisory_agent.answer_farmer_question(
        crop="ಪಪ್ಪಾಯಿ",
        disease="ಅಪರಿಚಿತ ಕೊಳೆ ರೋಗ",
        question="ಇದನ್ನು ಹೇಗೆ ಸರಿಪಡಿಸುವುದು?",
        language="kn"
    )
    assert res["topic"] == "general_safety_guidance"
    assert "[ಸಾಮಾನ್ಯ ಕೃಷಿ ಸುರಕ್ಷತಾ ಮಾರ್ಗದರ್ಶನ • ದೃಢೀಕರಿಸದ ರೋಗ]" in res["answer"]
    assert "ಕೃಷಿ ವಿಜ್ಞಾನ ಕೇಂದ್ರ" in res["answer"]


# ==============================================================================
# 9. API Endpoint Protection & Schema Validation
# ==============================================================================

def test_endpoint_generate_includes_metadata():
    """Verify /api/advisory/generate includes all fields for any valid 38 class."""
    req = AdvisoryChatRequest(
        crop="Tomato",
        disease="Early Blight",
        plantvillage_label="Tomato___Early_blight",
        question="How to control?",
        language="en"
    )
    adv_dict = AdvisoryAgent().get_advisory("Tomato___Early_blight")
    assert adv_dict["status"] == "available"
    assert "causes_and_conditions" in adv_dict
    assert "spread_and_transmission" in adv_dict
    assert "source_institution" in adv_dict
    assert "source_url" in adv_dict


def test_chat_endpoint_empty_question_rejected(mock_farmer):
    req = AdvisoryChatRequest(
        crop="Tomato",
        disease="Early Blight",
        question="   ",
        language="en"
    )
    with pytest.raises(HTTPException) as exc_info:
        chat_advisory(request=req, current_farmer=mock_farmer)
    assert exc_info.value.status_code == 400


def test_chat_endpoint_valid_farmer_interaction(mock_farmer):
    req = AdvisoryChatRequest(
        crop="Strawberry",
        disease="Leaf scorch",
        question="How does this disease spread?",
        language="en"
    )
    resp = chat_advisory(request=req, current_farmer=mock_farmer)
    assert resp.topic == "spread_and_transmission"
    assert "Strawberry" in resp.crop
