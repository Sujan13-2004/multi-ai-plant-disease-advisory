"""
Automated Test Suite for Diagnosis History Feature (PRJ-17).

Validates:
1. PostgreSQL table creation (columns, data types, indexes, foreign keys).
2. Saving a successful prediction into diagnosis_history.
3. Retrieving history via GET /api/v1/disease/history (newest first).
4. Empty history state for a newly registered farmer.
5. Pagination with limit and offset.
6. Authentication enforcement (missing/invalid JWT -> 401).
7. Farmer data isolation (strict scoping to authenticated farmer).
8. Multi-image prediction history (1 record created with image_count = 2 or 3, no duplicates).
9. Failed / unusable prediction is not saved as a diagnosis.
"""

import io
from pathlib import Path
import pytest
import numpy as np
from PIL import Image
from fastapi.testclient import TestClient

from backend.app.main import app
from backend.app.core.security import create_access_token, get_password_hash
from backend.app.db.database import (
    get_connection,
    init_db,
    create_farmer,
    get_farmer_by_email,
    create_diagnosis_record,
    get_farmer_diagnosis_history,
)

client = TestClient(app)


def _create_synthetic_leaf(seed: int = 42) -> bytes:
    """Helper to generate valid JPEG leaf image bytes with natural texture and contrast."""
    np.random.seed(seed)
    arr = np.random.randint(40, 210, (224, 224, 3), dtype=np.uint8)
    arr[:, :, 1] = np.clip(arr[:, :, 1] + 30, 0, 255)
    buf = io.BytesIO()
    Image.fromarray(arr).save(buf, format="JPEG")
    return buf.getvalue()


TEST_FARMER_EMAILS = (
    "history_farmer_a@test.com",
    "history_farmer_b@test.com",
    "history_farmer_predict@test.com",
    "empty_history@test.com",
    "multi_img_farmer@test.com",
)


@pytest.fixture(autouse=True)
def clean_test_data():
    """Ensure isolated test farmers and their history are cleaned up before and after each test."""
    init_db(force=True)
    conn = get_connection()
    try:
        cur = conn.cursor()
        # Clean only dedicated test farmers; CASCADE automatically deletes their diagnosis_history
        cur.execute(
            """
            DELETE FROM farmers 
            WHERE email IN (%s, %s, %s, %s, %s)
            """,
            TEST_FARMER_EMAILS,
        )
        conn.commit()
    finally:
        conn.close()

    yield

    conn = get_connection()
    try:
        cur = conn.cursor()
        cur.execute(
            """
            DELETE FROM farmers 
            WHERE email IN (%s, %s, %s, %s, %s)
            """,
            TEST_FARMER_EMAILS,
        )
        conn.commit()
    finally:
        conn.close()


def test_1_database_table_creation():
    """Requirement 1: Verify PostgreSQL diagnosis_history table schema and indexes."""
    conn = get_connection()
    try:
        cur = conn.cursor()
        cur.execute(
            """
            SELECT column_name, data_type, is_nullable 
            FROM information_schema.columns 
            WHERE table_name = %s 
            ORDER BY ordinal_position
            """,
            ("diagnosis_history",),
        )
        cols = {r["column_name"]: r["data_type"] for r in cur.fetchall()}

        # Verify all mandatory columns exist
        assert "id" in cols
        assert "farmer_id" in cols
        assert "crop_name" in cols
        assert "disease_name" in cols
        assert "confidence" in cols
        assert "prediction_result" in cols
        assert "image_count" in cols
        assert "preferred_language" in cols
        assert "created_at" in cols

        # Verify indexes
        cur.execute(
            """
            SELECT indexname FROM pg_indexes WHERE tablename = %s
            """,
            ("diagnosis_history",),
        )
        idx_names = [r["indexname"] for r in cur.fetchall()]
        assert "idx_diagnosis_history_farmer_id" in idx_names
        assert "idx_diagnosis_history_created_at" in idx_names
    finally:
        conn.close()


def test_2_saving_successful_prediction():
    """Requirement 2: Verify prediction via /predict endpoint saves a diagnosis_history record."""
    test_farmer = create_farmer(
        full_name="Prediction Test Farmer",
        email="history_farmer_predict@test.com",
        mobile_number="9845012399",
        hashed_password=get_password_hash("Secret@123"),
        preferred_language="en",
    )
    token = create_access_token(subject=test_farmer["email"])
    leaf_bytes = _create_synthetic_leaf(seed=55)

    response = client.post(
        "/api/v1/disease/predict",
        headers={"Authorization": f"Bearer {token}"},
        files=[("files", ("leaf.jpg", leaf_bytes, "image/jpeg"))],
        data={"crop_hint": "Tomato", "language": "en"},
    )
    assert response.status_code == 200
    res_json = response.json()
    assert res_json["pipeline_status"] == "completed"

    # Verify history record in database
    history = get_farmer_diagnosis_history(farmer_id=test_farmer["id"], limit=10, offset=0)
    assert history["total"] >= 1
    latest = history["items"][0]
    assert latest["farmer_id"] == test_farmer["id"]
    assert latest["crop_name"] == res_json["decision"]["crop"]
    assert latest["disease_name"] == res_json["decision"]["disease_category"]
    assert latest["image_count"] == 1
    assert latest["preferred_language"] == "en"
    assert latest["confidence"] > 0.0


def test_3_retrieving_history_newest_first():
    """Requirement 3: Verify GET /api/v1/disease/history sorts newest first."""
    farmer = create_farmer(
        full_name="History Test Farmer",
        email="history_farmer_a@test.com",
        mobile_number="9845012345",
        hashed_password=get_password_hash("Secret@123"),
        preferred_language="en",
    )
    token = create_access_token(subject=farmer["email"])

    # Insert two records manually
    create_diagnosis_record(
        farmer_id=farmer["id"],
        crop_name="Potato",
        disease_name="Early Blight",
        confidence=0.88,
        prediction_result="conclusive_diagnosis",
        image_count=1,
        preferred_language="en",
    )
    create_diagnosis_record(
        farmer_id=farmer["id"],
        crop_name="Apple",
        disease_name="Apple Scab",
        confidence=0.95,
        prediction_result="conclusive_diagnosis",
        image_count=1,
        preferred_language="en",
    )

    response = client.get(
        "/api/v1/disease/history",
        headers={"Authorization": f"Bearer {token}"},
    )
    assert response.status_code == 200
    data = response.json()
    assert data["total"] == 2
    assert len(data["items"]) == 2
    # Newest item must be Apple Scab (inserted second)
    assert data["items"][0]["crop_name"] == "Apple"
    assert data["items"][0]["disease_name"] == "Apple Scab"
    assert data["items"][1]["crop_name"] == "Potato"


def test_4_empty_history_for_new_farmer():
    """Requirement 4: Verify empty history returns total=0 and items=[] without error."""
    farmer = create_farmer(
        full_name="Empty Farmer",
        email="empty_history@test.com",
        mobile_number="9845099999",
        hashed_password=get_password_hash("Secret@123"),
        preferred_language="kn",
    )
    token = create_access_token(subject=farmer["email"])

    response = client.get(
        "/api/v1/disease/history",
        headers={"Authorization": f"Bearer {token}"},
    )
    assert response.status_code == 200
    data = response.json()
    assert data["total"] == 0
    assert data["items"] == []
    assert data["limit"] == 10
    assert data["offset"] == 0


def test_5_pagination_limit_and_offset():
    """Requirement 5: Verify pagination using limit and offset."""
    farmer = create_farmer(
        full_name="Pagination Farmer",
        email="history_farmer_a@test.com",
        mobile_number="9845012345",
        hashed_password=get_password_hash("Secret@123"),
        preferred_language="en",
    )
    token = create_access_token(subject=farmer["email"])

    # Create 5 records
    crops = ["Corn", "Grape", "Peach", "Strawberry", "Tomato"]
    for c in crops:
        create_diagnosis_record(
            farmer_id=farmer["id"],
            crop_name=c,
            disease_name=f"{c} Spot",
            confidence=0.9,
            prediction_result="conclusive_diagnosis",
            image_count=1,
            preferred_language="en",
        )

    # Page 1: limit=2, offset=0
    res1 = client.get(
        "/api/v1/disease/history?limit=2&offset=0",
        headers={"Authorization": f"Bearer {token}"},
    )
    assert res1.status_code == 200
    d1 = res1.json()
    assert d1["total"] == 5
    assert len(d1["items"]) == 2
    assert d1["items"][0]["crop_name"] == "Tomato"
    assert d1["items"][1]["crop_name"] == "Strawberry"

    # Page 2: limit=2, offset=2
    res2 = client.get(
        "/api/v1/disease/history?limit=2&offset=2",
        headers={"Authorization": f"Bearer {token}"},
    )
    assert res2.status_code == 200
    d2 = res2.json()
    assert d2["total"] == 5
    assert len(d2["items"]) == 2
    assert d2["items"][0]["crop_name"] == "Peach"
    assert d2["items"][1]["crop_name"] == "Grape"

    # Page 3: limit=2, offset=4
    res3 = client.get(
        "/api/v1/disease/history?limit=2&offset=4",
        headers={"Authorization": f"Bearer {token}"},
    )
    assert res3.status_code == 200
    d3 = res3.json()
    assert d3["total"] == 5
    assert len(d3["items"]) == 1
    assert d3["items"][0]["crop_name"] == "Corn"


def test_6_authentication_enforcement():
    """Requirement 6: Verify unauthenticated requests receive HTTP 401 Unauthorized."""
    # Missing token
    res1 = client.get("/api/v1/disease/history")
    assert res1.status_code == 401

    # Invalid token
    res2 = client.get(
        "/api/v1/disease/history",
        headers={"Authorization": "Bearer invalid_token_xyz_123"},
    )
    assert res2.status_code == 401


def test_7_farmer_data_isolation():
    """Requirement 7: Verify Farmer A cannot access Farmer B's diagnosis history."""
    farmer_a = create_farmer(
        full_name="Farmer Alice",
        email="history_farmer_a@test.com",
        mobile_number="9845011111",
        hashed_password=get_password_hash("Secret@123"),
    )
    farmer_b = create_farmer(
        full_name="Farmer Bob",
        email="history_farmer_b@test.com",
        mobile_number="9845022222",
        hashed_password=get_password_hash("Secret@123"),
    )

    token_a = create_access_token(subject=farmer_a["email"])
    token_b = create_access_token(subject=farmer_b["email"])

    # Alice has 2 diagnoses
    create_diagnosis_record(
        farmer_id=farmer_a["id"],
        crop_name="Tomato",
        disease_name="Early Blight",
        confidence=0.92,
        prediction_result="conclusive_diagnosis",
    )
    create_diagnosis_record(
        farmer_id=farmer_a["id"],
        crop_name="Potato",
        disease_name="Late Blight",
        confidence=0.91,
        prediction_result="conclusive_diagnosis",
    )

    # Bob has 1 diagnosis
    create_diagnosis_record(
        farmer_id=farmer_b["id"],
        crop_name="Apple",
        disease_name="Apple Scab",
        confidence=0.98,
        prediction_result="conclusive_diagnosis",
    )

    # Alice queries history -> sees ONLY Alice's 2 records
    res_a = client.get(
        "/api/v1/disease/history",
        headers={"Authorization": f"Bearer {token_a}"},
    )
    assert res_a.status_code == 200
    data_a = res_a.json()
    assert data_a["total"] == 2
    for item in data_a["items"]:
        assert item["farmer_id"] == farmer_a["id"]
        assert item["crop_name"] in ["Tomato", "Potato"]

    # Bob queries history -> sees ONLY Bob's 1 record
    res_b = client.get(
        "/api/v1/disease/history",
        headers={"Authorization": f"Bearer {token_b}"},
    )
    assert res_b.status_code == 200
    data_b = res_b.json()
    assert data_b["total"] == 1
    assert data_b["items"][0]["farmer_id"] == farmer_b["id"]
    assert data_b["items"][0]["crop_name"] == "Apple"


def test_8_multi_image_prediction_history():
    """Requirement 8: Verify 2 and 3-image submissions create exactly 1 record with correct image_count."""
    farmer = create_farmer(
        full_name="Multi Image Farmer",
        email="multi_img_farmer@test.com",
        mobile_number="9845077777",
        hashed_password=get_password_hash("Secret@123"),
        preferred_language="kn",
    )
    token = create_access_token(subject=farmer["email"])

    leaf1 = _create_synthetic_leaf(seed=42)
    leaf2 = _create_synthetic_leaf(seed=43)

    # Submit 2 images
    res = client.post(
        "/api/v1/disease/predict",
        headers={"Authorization": f"Bearer {token}"},
        files=[
            ("files", ("leaf1.jpg", leaf1, "image/jpeg")),
            ("files", ("leaf2.jpg", leaf2, "image/jpeg")),
        ],
        data={"crop_hint": "Tomato", "language": "kn"},
    )
    assert res.status_code == 200

    # Query history
    hist_res = client.get(
        "/api/v1/disease/history",
        headers={"Authorization": f"Bearer {token}"},
    )
    assert hist_res.status_code == 200
    h_data = hist_res.json()
    # Exactly 1 record created for the 2-image submission
    assert h_data["total"] == 1
    assert h_data["items"][0]["image_count"] == 2
    assert h_data["items"][0]["preferred_language"] == "kn"

    # Now submit 3 images
    leaf3 = _create_synthetic_leaf(seed=44)
    res3 = client.post(
        "/api/v1/disease/predict",
        headers={"Authorization": f"Bearer {token}"},
        files=[
            ("files", ("leaf1.jpg", leaf1, "image/jpeg")),
            ("files", ("leaf2.jpg", leaf2, "image/jpeg")),
            ("files", ("leaf3.jpg", leaf3, "image/jpeg")),
        ],
        data={"crop_hint": "Tomato", "language": "kn"},
    )
    assert res3.status_code == 200

    hist_res2 = client.get(
        "/api/v1/disease/history",
        headers={"Authorization": f"Bearer {token}"},
    )
    assert hist_res2.status_code == 200
    h_data2 = hist_res2.json()
    # Now 2 records total, newest has image_count=3
    assert h_data2["total"] == 2
    assert h_data2["items"][0]["image_count"] == 3


def test_9_failed_prediction_not_saved_as_diagnosis():
    """Requirement: Unusable images resulting in request_another_image are NOT saved to history."""
    farmer = create_farmer(
        full_name="Unusable Test Farmer",
        email="history_farmer_a@test.com",
        mobile_number="9845012345",
        hashed_password=get_password_hash("Secret@123"),
    )
    token = create_access_token(subject=farmer["email"])

    # Create solid black image that is assessed as unusable by ImageProcessingAgent
    black_buf = io.BytesIO()
    Image.new("RGB", (224, 224), color=(0, 0, 0)).save(black_buf, format="JPEG")
    black_bytes = black_buf.getvalue()

    res = client.post(
        "/api/v1/disease/predict",
        headers={"Authorization": f"Bearer {token}"},
        files=[("files", ("black.jpg", black_bytes, "image/jpeg"))],
        data={"crop_hint": "Tomato", "language": "en"},
    )
    assert res.status_code == 200
    res_data = res.json()
    # Should request another image due to poor quality
    assert res_data["decision"]["decision"] == "request_another_image"
    assert res_data["decision"]["needs_reupload"] is True

    # Confirm history is still empty (failed prediction was NOT saved)
    hist_res = client.get(
        "/api/v1/disease/history",
        headers={"Authorization": f"Bearer {token}"},
    )
    assert hist_res.status_code == 200
    assert hist_res.json()["total"] == 0


def test_10_real_accounts_isolation_demo_madan_vinay():
    """Requirement: Cross-farmer isolation between Demo Agronomist (ID 1), Vinay (ID 14), and Madan (ID 18).
    
    Verifies:
    1. Demo Agronomist (demo@plantai.org) sees their own diagnosis records (IDs 39, 40).
    2. Madan (madan@gmail.com) sees only Madan's records (0 records), never Demo's.
    3. Vinay (vinay@gmail.com) sees only Vinay's records (0 records), never Demo's or Madan's.
    4. Each record returned has farmer_id matching the authenticated farmer's ID.
    """
    token_demo = create_access_token(subject="demo@plantai.org")
    token_madan = create_access_token(subject="madan@gmail.com")
    token_vinay = create_access_token(subject="vinay@gmail.com")

    # 1. Demo Agronomist history
    res_demo = client.get(
        "/api/v1/disease/history",
        headers={"Authorization": f"Bearer {token_demo}"},
    )
    assert res_demo.status_code == 200
    demo_data = res_demo.json()
    assert demo_data["total"] >= 2
    for item in demo_data["items"]:
        assert item["farmer_id"] == 1
        assert "farmer_id" in item

    # 2. Madan history
    res_madan = client.get(
        "/api/v1/disease/history",
        headers={"Authorization": f"Bearer {token_madan}"},
    )
    assert res_madan.status_code == 200
    madan_data = res_madan.json()
    # Madan has 0 records, must NEVER see Demo's records
    assert madan_data["total"] == 0
    assert len(madan_data["items"]) == 0

    # 3. Vinay history
    res_vinay = client.get(
        "/api/v1/disease/history",
        headers={"Authorization": f"Bearer {token_vinay}"},
    )
    assert res_vinay.status_code == 200
    vinay_data = res_vinay.json()
    # Vinay has 0 records, must NEVER see Demo's or Madan's records
    assert vinay_data["total"] == 0
    assert len(vinay_data["items"]) == 0


def test_11_url_parameter_tampering_immunity():
    """Requirement: Tampering with query parameters (e.g. ?farmer_id=1) cannot leak other farmers' records.
    
    The backend derives farmer_id strictly from the verified JWT sub claim via get_current_farmer.
    Query parameters or injected request bodies are ignored.
    """
    token_madan = create_access_token(subject="madan@gmail.com")
    token_demo = create_access_token(subject="demo@plantai.org")

    # Madan attempts to access Demo Agronomist's history by injecting ?farmer_id=1
    tamper_res_1 = client.get(
        "/api/v1/disease/history?farmer_id=1",
        headers={"Authorization": f"Bearer {token_madan}"},
    )
    assert tamper_res_1.status_code == 200
    assert tamper_res_1.json()["total"] == 0
    assert tamper_res_1.json()["items"] == []

    # Madan attempts SQL injection / tampering in query param
    tamper_res_2 = client.get(
        "/api/v1/disease/history?farmer_id=1%20OR%201=1",
        headers={"Authorization": f"Bearer {token_madan}"},
    )
    assert tamper_res_2.status_code == 200
    assert tamper_res_2.json()["total"] == 0

    # Demo Agronomist with query param ?farmer_id=18 (Madan) still sees Demo's own records (farmer_id=1)
    tamper_res_3 = client.get(
        "/api/v1/disease/history?farmer_id=18",
        headers={"Authorization": f"Bearer {token_demo}"},
    )
    assert tamper_res_3.status_code == 200
    assert tamper_res_3.json()["total"] >= 2
    for item in tamper_res_3.json()["items"]:
        assert item["farmer_id"] == 1


def test_12_predict_and_classify_without_crop_hint_real_images():
    """Verify /predict and /classify run EfficientNet-B0 without crop_hint and do not force Tomato."""
    farmer = create_farmer(
        full_name="No Crop Hint Farmer",
        email="history_farmer_predict@test.com",
        mobile_number="9845077777",
        hashed_password=get_password_hash("Secret@123"),
        preferred_language="en",
    )
    token = create_access_token(subject=farmer["email"])

    repo_root = Path(__file__).resolve().parents[2]
    tomato_img = (repo_root / "frontend" / "public" / "images" / "leaf-diseased-scan.jpg").read_bytes()
    corn_img = (repo_root / "frontend" / "public" / "images" / "leaf-macro.jpg").read_bytes()

    # 1. Single Tomato leaf without crop_hint -> /predict
    res_tomato = client.post(
        "/api/v1/disease/predict",
        headers={"Authorization": f"Bearer {token}"},
        files=[("files", ("leaf-diseased-scan.jpg", tomato_img, "image/jpeg"))],
        data={"language": "en"},
    )
    assert res_tomato.status_code == 200
    t_json = res_tomato.json()
    assert t_json["pipeline_status"] == "completed"
    assert t_json["per_image_evaluations"][0]["prediction"]["weights_loaded"] is True
    assert t_json["decision"]["crop"] == "Tomato"
    assert t_json["decision"]["plantvillage_label"] == "Tomato___Early_blight"
    assert len(t_json["advisory"]["cultural_management"]) > 0

    # 2. Corn leaf image without crop_hint -> /predict (must not force Tomato)
    res_corn = client.post(
        "/api/v1/disease/predict",
        headers={"Authorization": f"Bearer {token}"},
        files=[("files", ("leaf-macro.jpg", corn_img, "image/jpeg"))],
        data={"language": "en"},
    )
    assert res_corn.status_code == 200
    c_json = res_corn.json()
    assert c_json["pipeline_status"] == "completed"
    assert c_json["per_image_evaluations"][0]["prediction"]["weights_loaded"] is True
    assert c_json["decision"]["crop"] == "Corn"
    assert c_json["decision"]["crop"] != "Tomato"
    assert c_json["decision"]["plantvillage_label"] == "Corn___Cercospora_leaf_spot Gray_leaf_spot"
    assert len(c_json["advisory"]["cultural_management"]) > 0

    # 3. Direct /classify without crop_hint
    res_classify = client.post(
        "/api/v1/disease/classify",
        headers={"Authorization": f"Bearer {token}"},
        files=[("file", ("leaf-macro.jpg", corn_img, "image/jpeg"))],
    )
    assert res_classify.status_code == 200
    cls_json = res_classify.json()
    assert cls_json["weights_loaded"] is True
    assert cls_json["crop"] == "Corn"

    # 4. PostgreSQL history saved with actual predicted crop names
    hist = get_farmer_diagnosis_history(farmer_id=farmer["id"], limit=10, offset=0)
    assert hist["total"] == 2
    saved_crops = [item["crop_name"] for item in hist["items"]]
    assert saved_crops == ["Corn", "Tomato"]


def test_13_predict_without_crop_hint_tomato_potato_corn_pipeline(monkeypatch):
    """Verify Tomato, Potato, and Corn classifications through /predict without crop_hint."""
    import agents.disease_detection_model as ddm_mod

    farmer = create_farmer(
        full_name="Multi Crop Pipeline Farmer",
        email="history_farmer_predict@test.com",
        mobile_number="9845077778",
        hashed_password=get_password_hash("Secret@123"),
        preferred_language="en",
    )
    token = create_access_token(subject=farmer["email"])
    leaf_bytes = _create_synthetic_leaf(seed=101)

    scenarios = [
        (29, "Tomato___Early_blight", "Tomato", "Early Blight"),
        (21, "Potato___Late_blight", "Potato", "Late Blight"),
        (8, "Corn___Common_rust", "Corn", "Common Rust"),
    ]

    for class_idx, pv_label, expected_crop, expected_disease in scenarios:
        def _fake_predict_tensor(model, tensor, idx_to_class, topk=5, device=None, _idx=class_idx, _pv=pv_label, _crop=expected_crop, _dis=expected_disease):
            cand = {
                "class_index": _idx,
                "class_name": _pv,
                "crop": _crop,
                "disease_name": _dis,
                "is_healthy": False,
                "confidence": 0.94,
            }
            return {
                "model_version": "EfficientNet-B0-PlantVillage-v1.0",
                "predicted_class": _pv,
                "plantvillage_label": _pv,
                "crop": _crop,
                "disease_name": _dis,
                "is_healthy": False,
                "confidence": 0.94,
                "top_5_predictions": [cand],
                "top_candidates": [cand],
            }

        monkeypatch.setattr(ddm_mod, "predict_tensor", _fake_predict_tensor)

        res = client.post(
            "/api/v1/disease/predict",
            headers={"Authorization": f"Bearer {token}"},
            files=[("files", (f"{expected_crop.lower()}.jpg", leaf_bytes, "image/jpeg"))],
            data={"language": "en"},
        )
        assert res.status_code == 200
        payload = res.json()
        assert payload["pipeline_status"] == "completed"
        assert payload["decision"]["crop"] == expected_crop
        assert payload["decision"]["plantvillage_label"] == pv_label
        assert payload["advisory"]["crop"] == expected_crop
        assert len(payload["advisory"]["cultural_management"]) > 0

    hist = get_farmer_diagnosis_history(farmer_id=farmer["id"], limit=10, offset=0)
    assert hist["total"] == 3
    assert [item["crop_name"] for item in hist["items"]] == ["Corn", "Potato", "Tomato"]

