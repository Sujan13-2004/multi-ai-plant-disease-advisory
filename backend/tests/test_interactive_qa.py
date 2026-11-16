"""
Unit and Integration Tests for Phase 5 Step 2: Post-Diagnosis Interactive Agricultural Q&A.
Verifies:
1. English context-aware questions and answers (causes, symptoms, cultural, organic, prevention, KVK, pesticide safety).
2. Kannada authentic context-aware questions and answers.
3. Fallback when diagnosis context is unknown or inconclusive.
4. Input validation (empty or whitespace questions rejected with 400).
5. Endpoint security: JWT authentication required, unauthenticated requests rejected with 401.
"""

import pytest
from fastapi import HTTPException
from agents.advisory_agent import AdvisoryAgent
from backend.app.schemas.advisory import AdvisoryChatRequest, AdvisoryChatResponse
from backend.app.core.security import create_access_token
from backend.app.api.deps import get_current_farmer
from backend.app.api.v1.endpoints.advisory import chat_advisory


@pytest.fixture
def advisory_agent():
    return AdvisoryAgent()


@pytest.fixture
def mock_farmer():
    return {
        "id": 1,
        "email": "farmer@example.com",
        "full_name": "Ramesh Gowda",
        "mobile_number": "9845012345",
        "preferred_language": "kn"
    }


# 1. English Q&A Tests
def test_english_qa_cultural_control(advisory_agent):
    res = advisory_agent.answer_farmer_question(
        crop="Tomato",
        disease="Early Blight",
        question="How can I control this disease?",
        confidence=96.24,
        language="en"
    )
    assert res["language"] == "en"
    assert res["topic"] == "cultural_management"
    assert "Prune" in res["answer"] or "drip irrigation" in res["answer"]
    assert "Tomato" in res["answer"]
    assert "Strict agronomic policy" in res["safety_notice"]


def test_english_qa_causes(advisory_agent):
    res = advisory_agent.answer_farmer_question(
        crop="Tomato",
        disease="Early Blight",
        question="What causes this disease and how does it spread?",
        confidence=95.0,
        language="en"
    )
    assert res["topic"] == "causes_and_pathogen"
    assert "Alternaria solani" in res["answer"] or "Fungus" in res["answer"]


def test_english_qa_symptoms(advisory_agent):
    res = advisory_agent.answer_farmer_question(
        crop="Tomato",
        disease="Early Blight",
        question="What are the symptoms and signs to identify?",
        confidence=94.5,
        language="en"
    )
    assert res["topic"] == "symptoms"
    assert "concentric" in res["answer"].lower() or "rings" in res["answer"].lower()


def test_english_qa_organic_control(advisory_agent):
    res = advisory_agent.answer_farmer_question(
        crop="Tomato",
        disease="Early Blight",
        question="What organic and biological remedies can I use?",
        confidence=95.0,
        language="en"
    )
    assert res["topic"] == "organic_biological_methods"
    assert "Trichoderma" in res["answer"] or "neem" in res["answer"].lower()


def test_english_qa_prevention(advisory_agent):
    res = advisory_agent.answer_farmer_question(
        crop="Tomato",
        disease="Early Blight",
        question="How can I prevent this in the next season?",
        confidence=95.0,
        language="en"
    )
    assert res["topic"] == "prevention"
    assert "rotation" in res["answer"].lower()


def test_english_qa_kvk_expert(advisory_agent):
    res = advisory_agent.answer_farmer_question(
        crop="Tomato",
        disease="Early Blight",
        question="When should I contact a KVK expert or agriculture officer?",
        confidence=95.0,
        language="en"
    )
    assert res["topic"] == "kvk_expert_guidance"
    assert "Krishi Vigyan Kendra" in res["answer"] or "KVK" in res["answer"]


def test_english_qa_pesticide_warning(advisory_agent):
    res = advisory_agent.answer_farmer_question(
        crop="Tomato",
        disease="Early Blight",
        question="What chemical pesticide should I spray and what is the dosage?",
        confidence=95.0,
        language="en"
    )
    assert res["topic"] == "dosage_safety_policy"
    assert "does not generate unverified synthetic chemical or pesticide dosages" in res["answer"]


# 2. Kannada Q&A Tests
def test_kannada_qa_cultural_control(advisory_agent):
    res = advisory_agent.answer_farmer_question(
        crop="Tomato",
        disease="Early Blight",
        question="ಈ ರೋಗವನ್ನು ಹೊಲದಲ್ಲಿ ಹೇಗೆ ನಿಯಂತ್ರಿಸುವುದು?",
        confidence=96.24,
        language="kn"
    )
    assert res["language"] == "kn"
    assert res["topic"] == "cultural_management"
    assert "ಟೊಮೇಟೊ" in res["answer"]
    assert "ನಿಯಂತ್ರಣಕ್ಕೆ ಕೃಷಿ ಕ್ರಮಗಳು" in res["answer"]
    assert "ಎಚ್ಚರಿಕೆ" in res["safety_notice"]


def test_kannada_qa_causes(advisory_agent):
    res = advisory_agent.answer_farmer_question(
        crop="Tomato",
        disease="Early Blight",
        question="ಈ ರೋಗಕ್ಕೆ ಮುಖ್ಯ ಕಾರಣವೇನು ಮತ್ತು ಇದು ಹೇಗೆ ಹರಡುತ್ತದೆ?",
        confidence=95.0,
        language="kn"
    )
    assert res["language"] == "kn"
    assert res["topic"] == "causes_and_pathogen"
    assert "ಕಾರಣ" in res["answer"]
    assert "ಆಲ್ಟರ್ನೇರಿಯಾ" in res["answer"] or "ಶಿಲೀಂಧ್ರ" in res["answer"]


def test_kannada_qa_organic(advisory_agent):
    res = advisory_agent.answer_farmer_question(
        crop="Tomato",
        disease="Early Blight",
        question="ಯಾವ ಸಾವಯವ ಅಥವಾ ಜೈವಿಕ ಪರಿಹಾರಗಳನ್ನು ಬಳಸಬಹುದು?",
        confidence=95.0,
        language="kn"
    )
    assert res["language"] == "kn"
    assert res["topic"] == "organic_biological_methods"
    assert "ಸಾವಯವ" in res["answer"]
    assert "ಬೇವಿನ ಎಣ್ಣೆ" in res["answer"] or "ಟ್ರೈಕೋಡರ್ಮಾ" in res["answer"]


def test_kannada_qa_pesticide_warning(advisory_agent):
    res = advisory_agent.answer_farmer_question(
        crop="Tomato",
        disease="Early Blight",
        question="ಯಾವ ರಾಸಾಯನಿಕ ಕೀಟನಾಶಕ ಸಿಂಪಡಿಸಬೇಕು ಮತ್ತು ಅದರ ಪ್ರಮಾಣ ಎಷ್ಟು?",
        confidence=95.0,
        language="kn"
    )
    assert res["language"] == "kn"
    assert res["topic"] == "dosage_safety_policy"
    assert "ಸುರಕ್ಷತಾ ಎಚ್ಚರಿಕೆ" in res["answer"]
    assert "ಕೀಟನಾಶಕಗಳ ಸಿಂಪಡಣೆ ಪ್ರಮಾಣವನ್ನು ಶಿಫಾರಸು ಮಾಡುವುದಿಲ್ಲ" in res["answer"]


# 3. Strawberry Leaf Scorch English Tests
def test_strawberry_leaf_scorch_cultural_control_en(advisory_agent):
    res = advisory_agent.answer_farmer_question(
        crop="Strawberry",
        disease="Leaf scorch",
        question="How can I control this disease?",
        confidence=94.5,
        language="en"
    )
    assert res["language"] == "en"
    assert res["topic"] == "cultural_management"
    assert "Strawberry" in res["crop"]
    assert "Leaf Scorch" in res["disease"]
    ans_lower = res["answer"].lower()
    assert any(term in ans_lower for term in ["prune", "drip irrigation", "straw mulch", "spacing", "foliage"])
    assert "Strict agronomic policy" in res["safety_notice"]


def test_strawberry_leaf_scorch_prefix_handling_en(advisory_agent):
    res = advisory_agent.answer_farmer_question(
        crop="Strawberry",
        disease="Strawberry - Leaf scorch",
        question="What causes this disease and how does it spread?",
        confidence=95.0,
        language="en"
    )
    assert res["topic"] == "causes_and_pathogen"
    assert "Diplocarpon earlianum" in res["answer"]
    assert "Fungus" in res["answer"]


def test_strawberry_leaf_scorch_symptoms_en(advisory_agent):
    res = advisory_agent.answer_farmer_question(
        crop="Strawberry",
        disease="Leaf scorch",
        question="What are the symptoms and signs to identify leaf scorch?",
        confidence=93.0,
        language="en"
    )
    assert res["topic"] == "symptoms"
    ans_lower = res["answer"].lower()
    assert any(term in ans_lower for term in ["purplish", "spots", "margins", "scorch", "calyx"])


def test_strawberry_leaf_scorch_organic_en(advisory_agent):
    res = advisory_agent.answer_farmer_question(
        crop="Strawberry",
        disease="Leaf scorch",
        question="What organic and biological remedies can I use for strawberry scorch?",
        confidence=95.0,
        language="en"
    )
    assert res["topic"] == "organic_biological_methods"
    ans_lower = res["answer"].lower()
    assert any(term in ans_lower for term in ["bacillus", "trichoderma", "neem", "copper"])


def test_strawberry_leaf_scorch_prevention_en(advisory_agent):
    res = advisory_agent.answer_farmer_question(
        crop="Strawberry",
        disease="Leaf scorch",
        question="How can I prevent leaf scorch in the next strawberry crop season?",
        confidence=95.0,
        language="en"
    )
    assert res["topic"] == "prevention"
    ans_lower = res["answer"].lower()
    assert any(term in ans_lower for term in ["rotation", "runner", "raised beds", "resistant"])


def test_strawberry_leaf_scorch_kvk_en(advisory_agent):
    res = advisory_agent.answer_farmer_question(
        crop="Strawberry",
        disease="Leaf scorch",
        question="When should I contact a KVK agricultural officer for leaf scorch?",
        confidence=95.0,
        language="en"
    )
    assert res["topic"] == "kvk_expert_guidance"
    assert "Krishi Vigyan Kendra" in res["answer"] or "KVK" in res["answer"]


def test_strawberry_leaf_scorch_pesticide_warning_en(advisory_agent):
    res = advisory_agent.answer_farmer_question(
        crop="Strawberry",
        disease="Leaf scorch",
        question="What chemical fungicide dosage should I spray for strawberry scorch?",
        confidence=95.0,
        language="en"
    )
    assert res["topic"] == "dosage_safety_policy"
    assert "does not generate unverified synthetic chemical or pesticide dosages" in res["answer"]


# 4. Strawberry Leaf Scorch Kannada Tests
def test_strawberry_leaf_scorch_cultural_control_kn(advisory_agent):
    res = advisory_agent.answer_farmer_question(
        crop="ಸ್ಟ್ರಾಬೆರಿ",
        disease="ಸ್ಟ್ರಾಬೆರಿ ಎಲೆ ಕಮರುವಿಕೆ ರೋಗ",
        question="ಈ ರೋಗವನ್ನು ಹೊಲದಲ್ಲಿ ಹೇಗೆ ನಿಯಂತ್ರಿಸುವುದು?",
        confidence=94.5,
        language="kn"
    )
    assert res["language"] == "kn"
    assert res["topic"] == "cultural_management"
    assert "ಸ್ಟ್ರಾಬೆರಿ" in res["answer"]
    assert any(k in res["answer"] for k in ["ಹನಿ ನೀರಾವರಿ", "ಕತ್ತರಿಸಿ", "ಮಲ್ಚಿಂಗ್", "ಅಂತರ"])
    assert "ಎಚ್ಚರಿಕೆ" in res["safety_notice"]


def test_strawberry_leaf_scorch_causes_kn(advisory_agent):
    res = advisory_agent.answer_farmer_question(
        crop="ಸ್ಟ್ರಾಬೆರಿ",
        disease="ಸ್ಟ್ರಾಬೆರಿ ಎಲೆ ಕಮರುವಿಕೆ ರೋಗ",
        question="ಈ ಸ್ಟ್ರಾಬೆರಿ ರೋಗಕ್ಕೆ ಮುಖ್ಯ ಕಾರಣವೇನು?",
        confidence=94.5,
        language="kn"
    )
    assert res["language"] == "kn"
    assert res["topic"] == "causes_and_pathogen"
    assert "ಡಿಪ್ಲೋಕಾರ್ಪನ್" in res["answer"]
    assert "ಶಿಲೀಂಧ್ರ" in res["answer"]


def test_strawberry_leaf_scorch_organic_kn(advisory_agent):
    res = advisory_agent.answer_farmer_question(
        crop="ಸ್ಟ್ರಾಬೆರಿ",
        disease="ಸ್ಟ್ರಾಬೆರಿ ಎಲೆ ಕಮರುವಿಕೆ ರೋಗ",
        question="ಯಾವ ಸಾವಯವ ಅಥವಾ ಜೈವಿಕ ನಿಯಂತ್ರಣ ಕ್ರಮಗಳನ್ನು ಅನುಸರಿಸಬಹುದು?",
        confidence=94.5,
        language="kn"
    )
    assert res["language"] == "kn"
    assert res["topic"] == "organic_biological_methods"
    assert any(k in res["answer"] for k in ["ಬೇವಿನ ಎಣ್ಣೆ", "ಬ್ಯಾಸಿಲಸ್", "ಟ್ರೈಕೋಡರ್ಮಾ"])


def test_strawberry_leaf_scorch_symptoms_kn(advisory_agent):
    res = advisory_agent.answer_farmer_question(
        crop="ಸ್ಟ್ರಾಬೆರಿ",
        disease="ಸ್ಟ್ರಾಬೆರಿ ಎಲೆ ಕಮರುವಿಕೆ ರೋಗ",
        question="ಈ ರೋಗದ ಪ್ರಮುಖ ಲಕ್ಷಣಗಳು ಯಾವುವು?",
        confidence=94.5,
        language="kn"
    )
    assert res["language"] == "kn"
    assert res["topic"] == "symptoms"
    assert any(k in res["answer"] for k in ["ನೇರಳೆ", "ಚುಕ್ಕೆ", "ಕಮರಿ", "ಅಂಚುಗಳು"])


def test_strawberry_leaf_scorch_pesticide_warning_kn(advisory_agent):
    res = advisory_agent.answer_farmer_question(
        crop="ಸ್ಟ್ರಾಬೆರಿ",
        disease="ಸ್ಟ್ರಾಬೆರಿ ಎಲೆ ಕಮರುವಿಕೆ ರೋಗ",
        question="ಯಾವ ರಾಸಾಯನಿಕ ಔಷಧಿ ಸಿಂಪಡಿಸಬೇಕು ಮತ್ತು ಅದರ ಪ್ರಮಾಣ ಎಷ್ಟು?",
        confidence=94.5,
        language="kn"
    )
    assert res["language"] == "kn"
    assert res["topic"] == "dosage_safety_policy"
    assert "ಕೀಟನಾಶಕಗಳ ಸಿಂಪಡಣೆ ಪ್ರಮಾಣವನ್ನು ಶಿಫಾರಸು ಮಾಡುವುದಿಲ್ಲ" in res["answer"]


# 5. Other Supported Crops & Diseases
def test_potato_late_blight_cultural_control_en(advisory_agent):
    res = advisory_agent.answer_farmer_question(
        crop="Potato",
        disease="Late blight",
        question="How to control late blight in my potato field?",
        confidence=96.0,
        language="en"
    )
    assert res["topic"] == "cultural_management"
    assert "Potato" in res["crop"]
    assert "Late Blight" in res["disease"]


def test_potato_late_blight_causes_kn(advisory_agent):
    res = advisory_agent.answer_farmer_question(
        crop="ಆಲೂಗಡ್ಡೆ",
        disease="ಆಲೂಗಡ್ಡೆ ತಡವಾದ ಅಂಗಮಾರಿ ರೋಗ",
        question="ಈ ರೋಗಕ್ಕೆ ಕಾರಣವೇನು?",
        confidence=95.0,
        language="kn"
    )
    assert res["topic"] == "causes_and_pathogen"
    assert "ಫೈಟೊಫ್ಥೊರಾ" in res["answer"]


# 6. Fallback on Unknown / Inconclusive Context
def test_unknown_crop_disease_fallback(advisory_agent):
    res = advisory_agent.answer_farmer_question(
        crop="UnknownPlant",
        disease="MysteriousBlight",
        question="How to cure this?",
        language="en"
    )
    assert res["topic"] == "general_safety_guidance"
    assert "[General Agricultural Guidance • Unverified Abnormality]" in res["answer"]
    assert "not currently available" in res["answer"]
    assert "Krishi Vigyan Kendra" in res["answer"]
    assert "Strict agronomic policy" in res["safety_notice"]


def test_unknown_crop_disease_fallback_kn(advisory_agent):
    res = advisory_agent.answer_farmer_question(
        crop="ಡ್ರ್ಯಾಗನ್‌ಫ್ರೂಟ್",
        disease="ಅಪರೂಪದ ಕೊಳೆತ ರೋಗ",
        question="ಇದನ್ನು ಹೇಗೆ ನಿಯಂತ್ರಿಸುವುದು?",
        language="kn"
    )
    assert res["topic"] == "general_safety_guidance"
    assert "[ಸಾಮಾನ್ಯ ಕೃಷಿ ಸುರಕ್ಷತಾ ಮಾರ್ಗದರ್ಶನ • ದೃಢೀಕರಿಸದ ರೋಗ]" in res["answer"]
    assert "ಕೃಷಿ ವಿಜ್ಞಾನ ಕೇಂದ್ರ" in res["answer"]


# 4. Input Validation
def test_empty_question_raises_value_error(advisory_agent):
    with pytest.raises(ValueError):
        advisory_agent.answer_farmer_question(
            crop="Tomato",
            disease="Early Blight",
            question="   ",
            language="en"
        )


# 5. Endpoint Security & Authorization
def test_chat_endpoint_valid_authenticated_request(mock_farmer):
    req = AdvisoryChatRequest(
        crop="Tomato",
        disease="Early Blight",
        plantvillage_label="Tomato___Early_blight",
        confidence=96.24,
        question="How can I control this disease?",
        language="en"
    )
    res = chat_advisory(request=req, current_farmer=mock_farmer)
    assert isinstance(res, AdvisoryChatResponse)
    assert res.topic == "cultural_management"
    assert res.crop == "Tomato"
    assert len(res.answer) > 20


def test_chat_endpoint_empty_question_rejected(mock_farmer):
    req = AdvisoryChatRequest(
        crop="Tomato",
        disease="Early Blight",
        question="   ",
        language="en"
    )
    with pytest.raises(HTTPException) as exc:
        chat_advisory(request=req, current_farmer=mock_farmer)
    assert exc.value.status_code == 400


def test_chat_endpoint_missing_token_blocked():
    """Unauthenticated calls without JWT token are blocked by get_current_user_email dependency."""
    from backend.app.api.deps import get_current_user_email
    with pytest.raises(HTTPException) as exc:
        get_current_user_email(token="")
    assert exc.value.status_code == 401


def test_chat_endpoint_invalid_token_blocked():
    """Unauthenticated calls with invalid token are blocked."""
    from backend.app.api.deps import get_current_user_email
    with pytest.raises(HTTPException) as exc:
        get_current_user_email(token="invalid_token_xyz")
    assert exc.value.status_code == 401


def test_chat_endpoint_enforces_jwt_dependency():
    """Verify chat endpoint signature strictly enforces get_current_farmer JWT dependency."""
    import inspect
    sig = inspect.signature(chat_advisory)
    assert "current_farmer" in sig.parameters
    assert sig.parameters["current_farmer"].default.dependency == get_current_farmer


def test_chat_endpoint_strawberry_leaf_scorch_en(mock_farmer):
    """Test full authenticated API flow for Strawberry Leaf Scorch in English."""
    req = AdvisoryChatRequest(
        crop="Strawberry",
        disease="Strawberry - Leaf scorch",
        confidence=94.5,
        question="How can I control this disease?",
        language="en"
    )
    res = chat_advisory(request=req, current_farmer=mock_farmer)
    assert isinstance(res, AdvisoryChatResponse)
    assert res.topic == "cultural_management"
    assert "Strawberry" in res.crop
    assert "Leaf Scorch" in res.disease
    assert any(term in res.answer.lower() for term in ["prune", "drip irrigation", "straw mulch", "spacing"])
    assert "Strict agronomic policy" in res.safety_notice


def test_chat_endpoint_strawberry_leaf_scorch_kn(mock_farmer):
    """Test full authenticated API flow for Strawberry Leaf Scorch in Kannada."""
    req = AdvisoryChatRequest(
        crop="ಸ್ಟ್ರಾಬೆರಿ",
        disease="ಸ್ಟ್ರಾಬೆರಿ ಎಲೆ ಕಮರುವಿಕೆ ರೋಗ",
        confidence=94.5,
        question="ಈ ರೋಗವನ್ನು ಹೇಗೆ ನಿಯಂತ್ರಿಸುವುದು?",
        language="kn"
    )
    res = chat_advisory(request=req, current_farmer=mock_farmer)
    assert isinstance(res, AdvisoryChatResponse)
    assert res.topic == "cultural_management"
    assert "ಸ್ಟ್ರಾಬೆರಿ" in res.crop
    assert "ಸ್ಟ್ರಾಬೆರಿ" in res.answer
    assert any(k in res.answer for k in ["ಹನಿ ನೀರಾವರಿ", "ಕತ್ತರಿಸಿ", "ಮಲ್ಚಿಂಗ್"])
    assert "ಎಚ್ಚರಿಕೆ" in res.safety_notice


# ==============================================================================
# 6. Response Formatting, Deduplication & Clean Speech Verification (Correction.md)
# ==============================================================================

def test_potato_early_blight_formatting_en(advisory_agent):
    """Test Potato Early Blight formatted headings, numbered points, and KVK guidance."""
    res = advisory_agent.answer_farmer_question(
        crop="Potato",
        disease="Early Blight",
        question="How can I control this disease?",
        confidence=89.2,
        language="en"
    )
    ans = res["answer"]
    assert "**Management (Potato)**" in ans
    assert "**Prevention**" in ans
    assert "**Expert Guidance**" in ans
    assert "1. " in ans and "2. " in ans
    assert "ICAR-CPRI" in ans or "KVK" in ans or "Krishi Vigyan Kendra" in ans
    assert "Strict agronomic policy" in res["safety_notice"]


def test_potato_early_blight_formatting_kn(advisory_agent):
    """Test Potato Early Blight formatted Kannada headings, numbered points, and authentic advice."""
    res = advisory_agent.answer_farmer_question(
        crop="ಆಲೂಗಡ್ಡೆ",
        disease="ಆಲೂಗಡ್ಡೆ ಆರಂಭಿಕ ಅಂಗಮಾರಿ ರೋಗ",
        question="ಈ ರೋಗವನ್ನು ಹೇಗೆ ನಿಯಂತ್ರಿಸುವುದು?",
        confidence=89.2,
        language="kn"
    )
    ans = res["answer"]
    assert "**ನಿರ್ವಹಣೆ (ಆಲೂಗಡ್ಡೆ - ನಿಯಂತ್ರಣಕ್ಕೆ ಕೃಷಿ ಕ್ರಮಗಳು)**" in ans
    assert "**ತಡೆಗಟ್ಟುವಿಕೆ**" in ans
    assert "**ತಜ್ಞರ ಮಾರ್ಗದರ್ಶನ**" in ans
    assert "1. " in ans and "2. " in ans
    assert "ಆಲೂಗಡ್ಡೆ" in ans
    assert "ಎಚ್ಚರಿಕೆ" in res["safety_notice"]


def test_pepper_bacterial_spot_formatting_en(advisory_agent):
    """Test Pepper bell Bacterial Spot formatted headings, numbered steps, and Bs gene reference."""
    res = advisory_agent.answer_farmer_question(
        crop="Pepper, bell",
        disease="Bacterial spot",
        question="How can I control this disease?",
        confidence=92.0,
        language="en"
    )
    ans = res["answer"]
    assert "**Management (Pepper, bell)**" in ans
    assert "**Prevention**" in ans
    assert "**Expert Guidance**" in ans
    assert "1. " in ans and "2. " in ans
    assert any(term in ans.lower() for term in ["drip", "overhead", "cultivate", "residues"])


def test_pepper_bacterial_spot_formatting_kn(advisory_agent):
    """Test Pepper bell Bacterial Spot in authentic Kannada."""
    res = advisory_agent.answer_farmer_question(
        crop="ದಪ್ಪ ಮೆಣಸಿನಕಾಯಿ",
        disease="ಕ್ಯಾಪ್ಸಿಕಂ ಬ್ಯಾಕ್ಟೀರಿಯಾದ ಕಲೆ ರೋಗ",
        question="ಹೊಲದಲ್ಲಿ ಈ ರೋಗವನ್ನು ಹೇಗೆ ನಿಯಂತ್ರಿಸುವುದು?",
        confidence=92.0,
        language="kn"
    )
    ans = res["answer"]
    assert "**ನಿರ್ವಹಣೆ" in ans
    assert "**ತಡೆಗಟ್ಟುವಿಕೆ**" in ans
    assert "**ತಜ್ಞರ ಮಾರ್ಗದರ್ಶನ**" in ans
    assert "1. " in ans


def test_strawberry_leaf_scorch_formatting_en(advisory_agent):
    """Test Strawberry Leaf Scorch structured formatting in English."""
    res = advisory_agent.answer_farmer_question(
        crop="Strawberry",
        disease="Leaf scorch",
        question="How can I control this disease?",
        confidence=94.5,
        language="en"
    )
    ans = res["answer"]
    assert "**Management (Strawberry)**" in ans
    assert "**Prevention**" in ans
    assert "**Expert Guidance**" in ans
    assert "1. " in ans
    assert any(term in ans.lower() for term in ["prune", "drip irrigation", "spacing", "runner"])


def test_strawberry_leaf_scorch_formatting_kn(advisory_agent):
    """Test Strawberry Leaf Scorch structured formatting in Kannada."""
    res = advisory_agent.answer_farmer_question(
        crop="ಸ್ಟ್ರಾಬೆರಿ",
        disease="ಸ್ಟ್ರಾಬೆರಿ ಎಲೆ ಕಮರುವಿಕೆ ರೋಗ",
        question="ಈ ರೋಗವನ್ನು ಹೊಲದಲ್ಲಿ ಹೇಗೆ ನಿಯಂತ್ರಿಸುವುದು?",
        confidence=94.5,
        language="kn"
    )
    ans = res["answer"]
    assert "**ನಿರ್ವಹಣೆ (ಸ್ಟ್ರಾಬೆರಿ - ನಿಯಂತ್ರಣಕ್ಕೆ ಕೃಷಿ ಕ್ರಮಗಳು)**" in ans
    assert "**ತಡೆಗಟ್ಟುವಿಕೆ**" in ans
    assert "**ತಜ್ಞರ ಮಾರ್ಗದರ್ಶನ**" in ans
    assert "1. " in ans


def test_healthy_plant_formatting_en_and_kn(advisory_agent):
    """Test healthy plant formatting in both English and Kannada."""
    # English
    res_en = advisory_agent.answer_farmer_question(
        crop="Tomato",
        disease="healthy",
        question="How should I manage my field for this crop?",
        confidence=98.5,
        language="en"
    )
    assert "**Management (Tomato)**" in res_en["answer"]
    assert "**Prevention**" in res_en["answer"]
    assert "No disease eradication is required" in res_en["answer"]

    # Kannada
    res_kn = advisory_agent.answer_farmer_question(
        crop="Tomato",
        disease="healthy",
        question="ಈ ಬೆಳೆಯ ನಿರ್ವಹಣೆಗೆ ಏನು ಮಾಡಬೇಕು?",
        confidence=98.5,
        language="kn"
    )
    assert "**ನಿರ್ವಹಣೆ" in res_kn["answer"]
    assert "**ತಡೆಗಟ್ಟುವಿಕೆ**" in res_kn["answer"]
    assert "ಆರೋಗ್ಯಕರವಾಗಿದೆ" in res_kn["answer"]


def test_deduplication_removal_mechanism():
    """Verify deduplicate_recommendations identifies and removes redundant items."""
    from agents.advisory_agent import deduplicate_recommendations

    raw_items = [
        "Avoid overhead sprinkler watering to keep leaves dry; prefer drip irrigation.",
        "Prune heavily infected lower leaves touching soil.",
        "Do not overhead water; keep foliage dry with drip irrigation.",  # Duplicate irrigation advice
        "Prune and destroy lower diseased foliage.",                     # Duplicate pruning advice
        "Maintain 60 cm row spacing for good air drainage."
    ]

    deduped = deduplicate_recommendations(raw_items)
    # The two redundant items should be dropped, leaving 3 distinct items
    assert len(deduped) == 3
    assert "Avoid overhead sprinkler" in deduped[0]
    assert "Prune heavily infected" in deduped[1]
    assert "Maintain 60 cm" in deduped[2]


def test_speech_text_sanitization():
    """Verify get_clean_text_for_speech strips formatting symbols for natural voice reading."""
    from agents.advisory_agent import get_clean_text_for_speech

    formatted = (
        "**Management (Potato)**\n\n"
        "1. Prune and destroy infected lower foliage.\n"
        "2. Water via drip irrigation.\n\n"
        "**Expert Guidance**\n\n"
        "Contact your local [Krishi Vigyan Kendra] (KVK) immediately."
    )

    clean = get_clean_text_for_speech(formatted)
    assert "**" not in clean
    assert "[" not in clean and "]" not in clean
    assert "Management (Potato) 1. Prune and destroy infected lower foliage. 2. Water via drip irrigation. Expert Guidance Contact your local Krishi Vigyan Kendra (KVK) immediately." == clean

