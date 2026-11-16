import io
from fastapi.testclient import TestClient


def test_root_endpoint(client: TestClient):
    """Test the root endpoint returns 200 and expected project metadata."""
    response = client.get("/")
    assert response.status_code == 200
    data = response.json()
    assert data["project_id"] == "PRJ-17"
    assert data["status"] == "online"


def test_health_check_endpoint(client: TestClient):
    """Test healthcheck returns all 7 approved architecture components."""
    response = client.get("/api/v1/health")
    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "healthy"
    assert data["project_id"] == "PRJ-17"
    
    components = data["approved_components"]
    expected_seven = [
        "Image Processing Agent",
        "Feature Analysis Agent",
        "Disease Detection Model",
        "Multi-Image Comparison",
        "Decision Agent",
        "Advisory Agent",
        "Translation Layer"
    ]
    for comp in expected_seven:
        assert comp in components
    assert "Weather Context Agent" not in components


def test_auth_login_endpoint(client: TestClient):
    """Test user authentication with seed credentials."""
    response = client.post(
        "/api/v1/auth/login",
        json={"email": "demo@plantai.org", "password": "PlantAI@2026"}
    )
    assert response.status_code == 200
    data = response.json()
    assert "access_token" in data
    assert data["token_type"] == "bearer"


def test_curated_advisory_endpoint_no_dosages(client: TestClient):
    """
    Test advisory retrieval from curated knowledge base:
    - Verifies symptoms, cultural management, organic controls, prevention, and expert consultation.
    - Verifies NO unsupported pesticide dosage numbers or prescriptions are returned.
    """
    payload = {
        "crop": "Tomato",
        "disease": "Early Blight",
        "plantvillage_label": "Tomato___Early_blight",
        "language": "en"
    }
    response = client.post("/api/v1/advisory/generate", json=payload)
    assert response.status_code == 200
    data = response.json()
    assert data["crop"] == "Tomato"
    assert data["disease"] == "Early Blight"
    assert len(data["symptoms"]) > 0
    assert len(data["cultural_management"]) > 0
    assert len(data["organic_biological_methods"]) > 0
    assert len(data["preventative_measures"]) > 0
    assert "Krishi Vigyan Kendra" in data["expert_consultation_guidance"]
    assert "safety_notice" in data

    # Verify no unsupported dosage field exists
    assert "dosage" not in data


def test_seven_component_pipeline_prediction(client: TestClient):
    """
    Test disease prediction with multiple images through the 7-component pipeline:
    1. Image Processing Agent
    2. Feature Analysis Agent
    3. Disease Detection Model
    4. Multi-Image Comparison
    5. Decision Agent
    6. Advisory Agent
    7. Translation Layer
    """
    from PIL import Image
    buf1 = io.BytesIO()
    Image.new("RGB", (224, 224), color=(34, 139, 34)).save(buf1, format="JPEG")
    fake_img1 = io.BytesIO(buf1.getvalue())

    buf2 = io.BytesIO()
    Image.new("RGB", (224, 224), color=(46, 120, 50)).save(buf2, format="JPEG")
    fake_img2 = io.BytesIO(buf2.getvalue())

    response = client.post(
        "/api/v1/disease/predict",
        files=[
            ("files", ("leaf_angle1.jpg", fake_img1, "image/jpeg")),
            ("files", ("leaf_angle2.jpg", fake_img2, "image/jpeg"))
        ],
        data={"crop_hint": "Tomato", "language": "en"}
    )
    assert response.status_code == 200
    data = response.json()
    assert data["project_id"] == "PRJ-17"
    assert data["pipeline_status"] == "completed"
    assert data["images_processed"] == 2
    assert "multi_image_comparison" in data
    assert "decision" in data
    assert "advisory" in data
    assert data["decision"]["uncertainty_level"] in ["low", "moderate", "high"]


def test_kannada_translation_layer(client: TestClient):
    """Test the translation layer produces localized output in Kannada ('kn')."""
    payload = {
        "crop": "Tomato",
        "disease": "Early Blight",
        "plantvillage_label": "Tomato___Early_blight",
        "language": "kn"
    }
    response = client.post("/api/v1/advisory/generate", json=payload)
    assert response.status_code == 200
    data = response.json()
    assert data["crop_localized"] == "ಟೊಮೇಟೊ"
    assert "ಮುಂಚಿನ ಕಳೆ ರೋಗ" in data["disease_localized"]
    assert "ಎಚ್ಚರಿಕೆ" in data["safety_notice_localized"]


def test_phase2_dataset_summary_endpoint(client: TestClient):
    """Test retrieval of verified Phase 2 PlantVillage dataset preparation results."""
    response = client.get("/api/v1/dataset/phase2-summary")
    assert response.status_code == 200
    data = response.json()
    assert data["project_id"] == "PRJ-17"
    assert data["overview"]["total_images"] == 54305
    assert data["overview"]["total_classes"] == 38
    assert data["overview"]["crop_species"] == 14
    assert data["overview"]["corrupted_images"] == 0
    assert data["dataset_split"]["training"] == 37997
    assert data["dataset_split"]["validation"] == 8129
    assert data["dataset_split"]["testing"] == 8179
    assert len(data["class_details"]) == 38
    assert "Strictly Disjoint" in data["verification"]["leakage_status"]

