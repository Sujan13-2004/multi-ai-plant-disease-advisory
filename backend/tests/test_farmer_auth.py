"""
Automated Test Suite for Phase 4 Step 1: Farmer Authentication & Profile (PRJ-17).

Validates:
1. Successful registration with full name, email, mobile number, password, confirm password, and language.
2. Duplicate email registration prevention (HTTP 400).
3. Field validation: password mismatch and invalid mobile numbers (Pydantic / 422).
4. Successful login returning signed JWT access token and user profile.
5. Incorrect password rejection (HTTP 401).
6. Non-existent email rejection (HTTP 401).
7. Protected profile retrieval (GET /me logic via get_current_profile).
8. JWT token generation, signature, and dependency verification (get_current_user_email, get_current_farmer).
9. Logout endpoint logic.
10. Existing disease prediction functionality after authentication.
"""

import hashlib
import secrets
from datetime import datetime, timedelta, timezone
import pytest
from pydantic import ValidationError
from fastapi import HTTPException

from backend.app.schemas.user import (
    FarmerCreate,
    FarmerLogin,
    UserLogin,
    FarmerProfileResponse,
    FarmerAuthResponse,
)
from backend.app.api.v1.endpoints.auth import register, login, get_current_profile, logout
from backend.app.api.deps import get_current_user_email, get_current_farmer
from backend.app.db.database import get_farmer_by_email, get_connection, init_db
from backend.app.core.security import create_access_token, verify_password, get_password_hash


def _issue_verified_otp_token(phone_e164: str) -> str:
    """Create a real verified PostgreSQL OTP session token for registration unit tests."""
    raw_token = secrets.token_urlsafe(32)
    token_hash = hashlib.sha256(raw_token.encode("utf-8")).hexdigest()
    now_dt = datetime.now(timezone.utc).replace(tzinfo=None)
    exp_dt = now_dt + timedelta(minutes=15)
    conn = get_connection()
    conn.execute(
        """
        INSERT INTO mobile_verification_sessions (
            session_token_hash, phone_e164, send_count, last_sent_at,
            verify_attempts, verified_at, expires_at, consumed_at, client_ip, created_at
        )
        VALUES (%s, %s, 1, %s, 1, %s, %s, NULL, '127.0.0.1', %s)
        """,
        (token_hash, phone_e164, now_dt, now_dt, exp_dt, now_dt),
    )
    conn.commit()
    conn.close()
    return raw_token


@pytest.fixture(autouse=True)
def setup_db():
    init_db(force=True)
    # Ensure test user is clean before running
    conn = get_connection()
    conn.execute("DELETE FROM farmers WHERE email IN (%s, %s, %s)", (
        "testfarmer@karnataka.org",
        "newfarmer@domain.com",
        "duplicate@domain.com"
    ))
    conn.execute("DELETE FROM mobile_verification_sessions WHERE phone_e164 IN (%s, %s, %s, %s)", (
        "+919845012345",
        "+919845011111",
        "+919845022222",
        "+919845055555",
    ))
    conn.commit()
    conn.close()
    yield


def test_seed_demo_farmer_login():
    """Verify demo seed user authentication (preserves backward compatibility)."""
    login_data = UserLogin(email="demo@plantai.org", password="PlantAI@2026")
    res = login(login_data)
    assert isinstance(res, FarmerAuthResponse)
    assert res.access_token is not None
    assert res.token_type == "bearer"
    assert res.user.email == "demo@plantai.org"
    assert res.user.full_name == "Demo Agronomist"
    assert res.user.preferred_language == "en"


def test_farmer_registration_success():
    """Requirement 1: Successful registration with all mandatory fields and verified OTP session."""
    otp_token = _issue_verified_otp_token("+919845012345")
    farmer_in = FarmerCreate(
        full_name="Ramesh Gowda",
        email="testfarmer@karnataka.org",
        mobile_number="9845012345",
        password="SecurePassword@123",
        confirm_password="SecurePassword@123",
        preferred_language="kn",
        verification_session_token=otp_token,
    )
    res = register(farmer_in)
    assert isinstance(res, FarmerProfileResponse)
    assert res.full_name == "Ramesh Gowda"
    assert res.email == "testfarmer@karnataka.org"
    assert res.mobile_number == "+919845012345"
    assert res.mobile_verified is True
    assert res.preferred_language == "kn"
    assert res.id > 0
    assert res.is_active is True

    # Confirm in database
    db_farmer = get_farmer_by_email("testfarmer@karnataka.org")
    assert db_farmer is not None
    assert db_farmer["full_name"] == "Ramesh Gowda"
    assert db_farmer["mobile_verified"] is True
    assert verify_password("SecurePassword@123", db_farmer["hashed_password"]) is True


def test_duplicate_email_rejection():
    """Requirement 1: Prevent duplicate email registrations (HTTP 400)."""
    otp_token1 = _issue_verified_otp_token("+919845011111")
    farmer_in = FarmerCreate(
        full_name="Duplicate First",
        email="duplicate@domain.com",
        mobile_number="9845011111",
        password="Password@123",
        confirm_password="Password@123",
        preferred_language="en",
        verification_session_token=otp_token1,
    )
    register(farmer_in)

    # Attempt second registration with same email
    otp_token2 = _issue_verified_otp_token("+919845022222")
    farmer_dup = FarmerCreate(
        full_name="Duplicate Second",
        email="duplicate@domain.com",
        mobile_number="9845022222",
        password="Password@456",
        confirm_password="Password@456",
        preferred_language="kn",
        verification_session_token=otp_token2,
    )
    with pytest.raises(HTTPException) as exc_info:
        register(farmer_dup)

    assert exc_info.value.status_code == 400
    assert "already exists" in exc_info.value.detail.lower()


def test_registration_validation_password_mismatch():
    """Requirement 1: Validate passwords match; reject if different."""
    with pytest.raises(ValidationError) as exc_info:
        FarmerCreate(
            full_name="Invalid Pass",
            email="invalidpass@domain.com",
            mobile_number="9845033333",
            password="Password@123",
            confirm_password="DifferentPassword@456",
            preferred_language="en",
            verification_session_token="dummy-session-token-123456",
        )
    assert "Passwords do not match" in str(exc_info.value)


def test_registration_validation_invalid_mobile():
    """Requirement 1: Validate mobile number length/format."""
    with pytest.raises(ValidationError):
        FarmerCreate(
            full_name="Short Phone",
            email="shortphone@domain.com",
            mobile_number="123",  # Too short
            password="Password@123",
            confirm_password="Password@123",
            preferred_language="en",
            verification_session_token="dummy-session-token-123456",
        )


def test_registration_validation_empty_name():
    """Requirement 1: Validate full name is non-empty."""
    with pytest.raises(ValidationError):
        FarmerCreate(
            full_name="   ",
            email="emptyname@domain.com",
            mobile_number="9845044444",
            password="Password@123",
            confirm_password="Password@123",
            preferred_language="en",
            verification_session_token="dummy-session-token-123456",
        )


def test_farmer_login_success():
    """Requirement 2: Successful login returning JWT and farmer profile."""
    # Register first
    otp_token = _issue_verified_otp_token("+919845055555")
    farmer_in = FarmerCreate(
        full_name="Suresh Kumar",
        email="newfarmer@domain.com",
        mobile_number="9845055555",
        password="ValidPassword@2026",
        confirm_password="ValidPassword@2026",
        preferred_language="kn",
        verification_session_token=otp_token,
    )
    register(farmer_in)

    # Perform login
    login_data = UserLogin(email="newfarmer@domain.com", password="ValidPassword@2026")
    auth_res = login(login_data)
    assert auth_res.access_token is not None
    assert auth_res.token_type == "bearer"
    assert auth_res.user.full_name == "Suresh Kumar"
    assert auth_res.user.preferred_language == "kn"
    assert auth_res.user.mobile_number == "+919845055555"
    assert auth_res.user.mobile_verified is True


def test_incorrect_password_rejection():
    """Requirement 2 & 3: Reject incorrect password with HTTP 401."""
    login_data = UserLogin(email="demo@plantai.org", password="WrongPassword999")
    with pytest.raises(HTTPException) as exc_info:
        login(login_data)
    assert exc_info.value.status_code == 401
    assert "Incorrect email or password" in exc_info.value.detail


def test_nonexistent_email_rejection():
    """Requirement 2: Reject non-existent email with HTTP 401."""
    login_data = UserLogin(email="ghost@notfound.org", password="AnyPassword123")
    with pytest.raises(HTTPException) as exc_info:
        login(login_data)
    assert exc_info.value.status_code == 401


def test_jwt_generation_and_deps_verification():
    """Requirement 3: Verify JWT creation, decoding, and farmer retrieval dependency."""
    token = create_access_token(subject="demo@plantai.org")
    assert isinstance(token, str)

    # Test get_current_user_email
    email = get_current_user_email(token=token)
    assert email == "demo@plantai.org"

    # Test get_current_farmer
    farmer = get_current_farmer(email=email)
    assert farmer["email"] == "demo@plantai.org"
    assert farmer["full_name"] == "Demo Agronomist"


def test_protected_profile_access():
    """Requirement 4: Display farmer name, email, mobile number, preferred language."""
    farmer = get_farmer_by_email("demo@plantai.org")
    profile = get_current_profile(current_farmer=farmer)
    assert isinstance(profile, FarmerProfileResponse)
    assert profile.full_name == "Demo Agronomist"
    assert profile.email == "demo@plantai.org"
    assert profile.mobile_number == "9876543210"
    assert profile.preferred_language == "en"


def test_logout_endpoint():
    """Requirement 4: Logout endpoint acknowledges farmer session end."""
    farmer = get_farmer_by_email("demo@plantai.org")
    res = logout(current_farmer=farmer)
    assert res["status"] == "success"
    assert "Demo Agronomist" in res["message"]


def test_existing_disease_prediction_after_login():
    """Requirement 8: Verify 7-component pipeline prediction after farmer authentication."""
    import io
    from PIL import Image
    from agents.pipeline import pipeline

    # Authenticate farmer
    login_res = login(UserLogin(email="demo@plantai.org", password="PlantAI@2026"))
    assert login_res.access_token is not None

    # Create real leaf test image bytes
    buf = io.BytesIO()
    Image.new("RGB", (224, 224), color=(34, 139, 34)).save(buf, format="JPEG")
    leaf_bytes = buf.getvalue()

    # Execute pipeline for authenticated farmer
    result = pipeline.process_submission(
        images_bytes=[leaf_bytes],
        crop_hint="Tomato",
        language=login_res.user.preferred_language
    )
    assert result["language"] == "en"
    assert "localized_result" in result
    loc = result["localized_result"]
    assert loc["pipeline_status"] == "completed"
    assert loc["images_processed"] >= 1
    assert "advisory" in loc
    assert "decision" in loc
    assert "translations" in loc



# ==============================================================================
# Phase 4 Step 3: Protected Farmer Access Specific Tests
# ==============================================================================

def test_unauthenticated_prediction_access_blocked():
    """Requirement 6: Direct API call without JWT returns HTTP 401 Unauthorized."""
    # Attempting to decode missing / empty token raises 401
    with pytest.raises(HTTPException) as exc_info:
        get_current_user_email(token="")
    assert exc_info.value.status_code == 401

    # Attempting to decode invalid garbage token raises 401
    with pytest.raises(HTTPException) as exc_info2:
        get_current_user_email(token="invalid_unauthorized_token_xyz")
    assert exc_info2.value.status_code == 401


def test_registered_logged_out_farmer_access_blocked():
    """Requirement 2 & 8: Logged-out or unauthenticated farmer cannot access protected endpoints."""
    with pytest.raises(HTTPException) as exc_info:
        get_current_farmer(email="nonexistent_farmer@example.com")
    assert exc_info.value.status_code == 401
    assert "not found" in exc_info.value.detail.lower()


def test_endpoint_signature_dependency_protection():
    """Requirement 4 & 7: Verify FastAPI endpoint signatures enforce get_current_farmer JWT dependency."""
    import inspect
    from backend.app.api.v1.endpoints.disease import analyze_plant_disease, classify_single_leaf

    sig_predict = inspect.signature(analyze_plant_disease)
    assert "current_farmer" in sig_predict.parameters
    assert sig_predict.parameters["current_farmer"].default.dependency == get_current_farmer

    sig_classify = inspect.signature(classify_single_leaf)
    assert "current_farmer" in sig_classify.parameters
    assert sig_classify.parameters["current_farmer"].default.dependency == get_current_farmer


def test_valid_login_grants_access_and_allows_prediction():
    """Requirement 3, 7, & 9: Valid login allows full 7-component disease prediction."""
    import io
    from PIL import Image
    from agents.pipeline import pipeline

    # 1. Login to obtain valid JWT token
    login_res = login(UserLogin(email="demo@plantai.org", password="PlantAI@2026"))
    assert login_res.access_token is not None

    # 2. Verify token resolves to authenticated farmer
    farmer_email = get_current_user_email(token=login_res.access_token)
    farmer_obj = get_current_farmer(email=farmer_email)
    assert farmer_obj["email"] == "demo@plantai.org"

    # 3. Create synthetic leaf image
    buf = io.BytesIO()
    Image.new("RGB", (224, 224), color=(34, 139, 34)).save(buf, format="JPEG")
    leaf_bytes = buf.getvalue()

    # 4. Invoke pipeline for authenticated farmer in Kannada
    result = pipeline.process_submission(
        images_bytes=[leaf_bytes],
        crop_hint="Tomato",
        language="kn"
    )

    assert result["language"] == "kn"
    loc = result["localized_result"]
    assert loc["pipeline_status"] == "completed"
    assert loc["images_processed"] == 1
    assert "decision" in loc
    assert "advisory" in loc


def test_invalid_login_denies_access():
    """Requirement 4: Invalid login credentials reject with HTTP 401 and grant no token."""
    with pytest.raises(HTTPException) as exc_info:
        login(UserLogin(email="demo@plantai.org", password="IncorrectPassword!"))
    assert exc_info.value.status_code == 401
