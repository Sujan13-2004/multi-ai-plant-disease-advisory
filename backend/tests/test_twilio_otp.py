"""
Automated Test Suite for Twilio Verify SMS OTP Registration Integration.

Uses mocked Twilio Verify SDK calls against the real PostgreSQL schema so we
verify end-to-end persistence, hashing, cooldowns, rate limits, replay
prevention, phone binding, and non-enumeration WITHOUT sending real SMS.
Real SMS delivery is tested only after live Twilio credentials are configured.
"""

import hashlib
import secrets
from datetime import datetime, timedelta, timezone
from unittest.mock import MagicMock, patch

import pytest
from fastapi.testclient import TestClient
from twilio.base.exceptions import TwilioRestException

from backend.app.main import app
from backend.app.core.config import settings
from backend.app.db.database import get_connection, init_db, get_farmer_by_email
from backend.app.services.twilio_verify import normalize_indian_mobile, mask_phone_number

client = TestClient(app)

TEST_PHONES = (
    "+919845099001",
    "+919845099002",
    "+919845099003",
    "+919845099004",
    "+919845099005",
    "+919845099006",
    "+919845099007",
    "+919845099008",
    "+919845099010",
    "+919845099011",
    "+919845099012",
    "+919845099013",
    "+919845099014",
    "+919845099015",
    "+919845099016",
    "+919845099017",
    "+919876543210",
)
TEST_EMAILS = (
    "otp_new@plantai.org",
    "otp_changed@plantai.org",
    "otp_bypass@plantai.org",
    "otp_reuse@plantai.org",
    "dev_otp_farmer@plantai.org",
    "sms_otp_farmer@plantai.org",
)


@pytest.fixture(autouse=True)
def clean_otp_test_data():
    init_db(force=True)
    conn = get_connection()
    conn.execute("DELETE FROM farmers WHERE email = ANY(%s)", (list(TEST_EMAILS),))
    conn.execute("DELETE FROM mobile_verification_sessions WHERE phone_e164 = ANY(%s)", (list(TEST_PHONES),))
    conn.commit()
    conn.close()
    yield
    conn = get_connection()
    conn.execute("DELETE FROM farmers WHERE email = ANY(%s)", (list(TEST_EMAILS),))
    conn.execute("DELETE FROM mobile_verification_sessions WHERE phone_e164 = ANY(%s)", (list(TEST_PHONES),))
    conn.commit()
    conn.close()


def _make_mock_twilio_client(send_status="pending", check_status="approved", check_exc=None, send_exc=None):
    mock_client = MagicMock()
    mock_verifications = mock_client.verify.v2.services.return_value.verifications
    mock_checks = mock_client.verify.v2.services.return_value.verification_checks
    if send_exc is not None:
        mock_verifications.create.side_effect = send_exc
    else:
        mock_verifications.create.return_value = MagicMock(status=send_status)
    if check_exc is not None:
        mock_checks.create.side_effect = check_exc
    else:
        mock_checks.create.return_value = MagicMock(status=check_status)
    return mock_client


@pytest.fixture
def configured_twilio_env(monkeypatch):
    monkeypatch.setattr(settings, "APP_ENV", "development")
    monkeypatch.setattr(settings, "OTP_PROVIDER", "twilio")
    monkeypatch.setattr(settings, "OTP_EXPIRY_MINUTES", 5)
    monkeypatch.setattr(settings, "TWILIO_ACCOUNT_SID", "ACtest0000000000000000000000000000")
    monkeypatch.setattr(settings, "TWILIO_AUTH_TOKEN", "test_auth_token_placeholder")
    monkeypatch.setattr(settings, "TWILIO_VERIFY_SERVICE_SID", "VAtest0000000000000000000000000000")
    monkeypatch.setattr(settings, "OTP_RESEND_COOLDOWN_SECONDS", 60)
    monkeypatch.setattr(settings, "OTP_MAX_SEND_PER_WINDOW", 5)
    monkeypatch.setattr(settings, "OTP_SEND_WINDOW_SECONDS", 900)
    monkeypatch.setattr(settings, "OTP_MAX_VERIFY_ATTEMPTS", 5)


@pytest.fixture
def configured_dev_env(monkeypatch):
    monkeypatch.setattr(settings, "APP_ENV", "development")
    monkeypatch.setattr(settings, "OTP_PROVIDER", "dev")
    monkeypatch.setattr(settings, "OTP_EXPIRY_MINUTES", 5)
    monkeypatch.setattr(settings, "OTP_EXPOSE_DEV_CODE", True)
    monkeypatch.setattr(settings, "TWILIO_ACCOUNT_SID", "")
    monkeypatch.setattr(settings, "TWILIO_AUTH_TOKEN", "")
    monkeypatch.setattr(settings, "TWILIO_VERIFY_SERVICE_SID", "")
    monkeypatch.setattr(settings, "OTP_RESEND_COOLDOWN_SECONDS", 60)
    monkeypatch.setattr(settings, "OTP_MAX_SEND_PER_WINDOW", 5)
    monkeypatch.setattr(settings, "OTP_SEND_WINDOW_SECONDS", 900)
    monkeypatch.setattr(settings, "OTP_MAX_VERIFY_ATTEMPTS", 5)


def test_1_valid_indian_mobile_normalization():
    assert normalize_indian_mobile("9845099001") == "+919845099001"
    assert normalize_indian_mobile("+91 98450 99001") == "+919845099001"
    assert normalize_indian_mobile("91-98450-99001") == "+919845099001"
    assert normalize_indian_mobile("09845099001") == "+919845099001"
    assert mask_phone_number("+919845099001") == "+91******9001"


@pytest.mark.parametrize("bad_number", ["123", "5123456789", "984501234", "98450123456", "abcdefghij", ""])
def test_2_invalid_indian_mobile_rejected(configured_twilio_env, bad_number):
    res = client.post("/api/v1/auth/send-otp", json={"mobile_number": bad_number})
    assert res.status_code in (400, 422)


def test_unconfigured_twilio_returns_clean_503(monkeypatch):
    monkeypatch.setattr(settings, "OTP_PROVIDER", "twilio")
    monkeypatch.setattr(settings, "TWILIO_ACCOUNT_SID", "")
    monkeypatch.setattr(settings, "TWILIO_AUTH_TOKEN", "")
    monkeypatch.setattr(settings, "TWILIO_VERIFY_SERVICE_SID", "")
    res = client.post("/api/v1/auth/send-otp", json={"mobile_number": "9845099001"})
    assert res.status_code == 503
    assert res.json()["detail"]["code"] == "twilio_not_configured"


def test_invalid_verify_service_sid_20404_returns_clean_503(configured_twilio_env):
    not_found_exc = TwilioRestException(status=404, uri="/Services/BAD", msg="Not found", code=20404)
    mock_tw = _make_mock_twilio_client(send_exc=not_found_exc)
    with patch("backend.app.services.twilio_verify.Client", return_value=mock_tw):
        res = client.post("/api/v1/auth/send-otp", json={"mobile_number": "9845099001"})
    assert res.status_code == 503
    assert res.json()["detail"]["code"] == "twilio_verify_service_not_found"


def test_non_va_verify_service_sid_rejected_cleanly(configured_twilio_env, monkeypatch):
    monkeypatch.setattr(settings, "TWILIO_VERIFY_SERVICE_SID", "AC00000000000000000000000000000000")
    res = client.post("/api/v1/auth/send-otp", json={"mobile_number": "9845099001"})
    assert res.status_code == 503
    assert res.json()["detail"]["code"] == "twilio_verify_service_not_found"


def test_3_and_4_send_otp_and_successful_verification_no_otp_stored(configured_twilio_env):
    mock_tw = _make_mock_twilio_client(send_status="pending", check_status="approved")
    with patch("backend.app.services.twilio_verify.Client", return_value=mock_tw):
        send_res = client.post("/api/v1/auth/send-otp", json={"mobile_number": "9845099001"})
        assert send_res.status_code == 200
        send_body = send_res.json()
        assert send_body["code"] == "otp_sent"
        assert send_body["mode"] == "sms"
        assert send_body["sms_sent"] is True
        assert send_body["dev_otp"] is None
        assert send_body["phone_masked"] == "+91******9001"
        assert send_body["resend_cooldown_seconds"] == 60
        token = send_body["verification_session_token"]
        assert len(token) >= 16

        # Ensure Twilio Verify called with exact E.164 and sms channel
        mock_tw.verify.v2.services.return_value.verifications.create.assert_called_once_with(
            to="+919845099001",
            channel="sms",
        )

        # Ensure database stores ONLY hashed token and NO plaintext OTP (otp_hash NULL for Twilio)
        conn = get_connection()
        cols = conn.execute(
            "SELECT column_name FROM information_schema.columns WHERE table_name = 'mobile_verification_sessions'"
        ).fetchall()
        col_names = {r["column_name"] for r in cols}
        assert "otp_code" not in col_names
        assert "plaintext_otp" not in col_names
        stored_hash = hashlib.sha256(token.encode("utf-8")).hexdigest()
        row = conn.execute(
            "SELECT session_token_hash, otp_hash, otp_provider, phone_e164, verified_at FROM mobile_verification_sessions WHERE session_token_hash = %s",
            (stored_hash,),
        ).fetchone()
        conn.close()
        assert row is not None
        assert row["session_token_hash"] != token
        assert row["otp_hash"] is None
        assert row["otp_provider"] == "twilio"
        assert row["phone_e164"] == "+919845099001"
        assert row["verified_at"] is None

        # Verify OTP through Twilio Verify API
        ver_res = client.post(
            "/api/v1/auth/verify-otp",
            json={
                "mobile_number": "9845099001",
                "otp_code": "123456",
                "verification_session_token": token,
            },
        )
        assert ver_res.status_code == 200
        ver_body = ver_res.json()
        assert ver_body["verified"] is True
        assert ver_body["status"] == "approved"
        assert ver_body["mobile_number"] == "+919845099001"


def test_5_incorrect_otp_rejected_and_counts_attempt(configured_twilio_env):
    mock_tw = _make_mock_twilio_client(send_status="pending", check_status="pending")
    with patch("backend.app.services.twilio_verify.Client", return_value=mock_tw):
        token = client.post("/api/v1/auth/send-otp", json={"mobile_number": "9845099002"}).json()["verification_session_token"]
        bad_res = client.post(
            "/api/v1/auth/verify-otp",
            json={
                "mobile_number": "9845099002",
                "otp_code": "000000",
                "verification_session_token": token,
            },
        )
        assert bad_res.status_code == 400
        assert bad_res.json()["detail"]["code"] == "invalid_otp"
        assert bad_res.json()["detail"]["attempts_remaining"] == 4


def test_6_expired_otp_twilio_20404_and_db_expiry(configured_twilio_env):
    twilio_expired = TwilioRestException(status=404, uri="/Checks", msg="Not found", code=20404)
    mock_tw = _make_mock_twilio_client(send_status="pending", check_exc=twilio_expired)
    with patch("backend.app.services.twilio_verify.Client", return_value=mock_tw):
        token = client.post("/api/v1/auth/send-otp", json={"mobile_number": "9845099003"}).json()["verification_session_token"]
        res = client.post(
            "/api/v1/auth/verify-otp",
            json={
                "mobile_number": "9845099003",
                "otp_code": "123456",
                "verification_session_token": token,
            },
        )
        assert res.status_code == 400
        assert res.json()["detail"]["code"] == "otp_expired"

    # Also test DB session expiration directly
    expired_token = secrets.token_urlsafe(32)
    conn = get_connection()
    past = datetime.now(timezone.utc).replace(tzinfo=None) - timedelta(minutes=30)
    conn.execute(
        """
        INSERT INTO mobile_verification_sessions (
            session_token_hash, phone_e164, send_count, last_sent_at, verify_attempts, expires_at, client_ip, created_at
        ) VALUES (%s, %s, 1, %s, 0, %s, '127.0.0.1', %s)
        """,
        (hashlib.sha256(expired_token.encode("utf-8")).hexdigest(), "+919845099003", past, past, past),
    )
    conn.commit()
    conn.close()
    res_db = client.post(
        "/api/v1/auth/verify-otp",
        json={"mobile_number": "9845099003", "otp_code": "123456", "verification_session_token": expired_token},
    )
    assert res_db.status_code == 400
    assert res_db.json()["detail"]["code"] == "otp_expired"


def test_7_resend_otp_cooldown_enforced(configured_twilio_env):
    mock_tw = _make_mock_twilio_client(send_status="pending")
    with patch("backend.app.services.twilio_verify.Client", return_value=mock_tw):
        first = client.post("/api/v1/auth/send-otp", json={"mobile_number": "9845099004"})
        assert first.status_code == 200
        second = client.post("/api/v1/auth/send-otp", json={"mobile_number": "9845099004"})
        assert second.status_code == 429
        assert second.json()["detail"]["code"] == "cooldown_active"
        assert "Retry-After" in second.headers

        # Move last_sent_at back past cooldown and resend cleanly
        conn = get_connection()
        past = datetime.now(timezone.utc).replace(tzinfo=None) - timedelta(seconds=65)
        conn.execute(
            "UPDATE mobile_verification_sessions SET last_sent_at = %s WHERE phone_e164 = %s",
            (past, "+919845099004"),
        )
        conn.commit()
        conn.close()
        third = client.post(
            "/api/v1/auth/send-otp",
            json={
                "mobile_number": "9845099004",
                "verification_session_token": first.json()["verification_session_token"],
            },
        )
        assert third.status_code == 200


def test_8_rate_limiting_send_and_verify(configured_twilio_env, monkeypatch):
    monkeypatch.setattr(settings, "OTP_MAX_SEND_PER_WINDOW", 2)
    monkeypatch.setattr(settings, "OTP_MAX_VERIFY_ATTEMPTS", 2)
    mock_tw = _make_mock_twilio_client(send_status="pending", check_status="pending")
    with patch("backend.app.services.twilio_verify.Client", return_value=mock_tw):
        r1 = client.post("/api/v1/auth/send-otp", json={"mobile_number": "9845099005"})
        assert r1.status_code == 200
        token = r1.json()["verification_session_token"]

        # Verify attempt 1 -> 400; attempt 2 -> 429 (max reached); attempt 3 -> 429 blocked before Twilio
        v1 = client.post("/api/v1/auth/verify-otp", json={"mobile_number": "9845099005", "otp_code": "111111", "verification_session_token": token})
        v2 = client.post("/api/v1/auth/verify-otp", json={"mobile_number": "9845099005", "otp_code": "222222", "verification_session_token": token})
        v3 = client.post("/api/v1/auth/verify-otp", json={"mobile_number": "9845099005", "otp_code": "333333", "verification_session_token": token})
        assert v1.status_code == 400
        assert v2.status_code == 429
        assert v3.status_code == 429

        # Backdate send timestamps past cooldown to trigger rolling send-window limit
        conn = get_connection()
        past = datetime.now(timezone.utc).replace(tzinfo=None) - timedelta(seconds=120)
        conn.execute(
            "UPDATE mobile_verification_sessions SET last_sent_at = %s, send_count = 2 WHERE phone_e164 = %s",
            (past, "+919845099005"),
        )
        conn.commit()
        conn.close()
        r_limit = client.post("/api/v1/auth/send-otp", json={"mobile_number": "9845099005"})
        assert r_limit.status_code == 429
        assert r_limit.json()["detail"]["code"] == "too_many_attempts"


def test_9_registration_without_verification_blocked(configured_twilio_env):
    res = client.post(
        "/api/v1/auth/register",
        json={
            "full_name": "Bypass Attempt",
            "email": "otp_bypass@plantai.org",
            "mobile_number": "9845099006",
            "password": "Password@123",
            "confirm_password": "Password@123",
            "preferred_language": "en",
            "verification_session_token": "fake-unverified-token-123456",
        },
    )
    assert res.status_code == 403
    assert res.json()["detail"]["code"] == "mobile_not_verified"
    assert get_farmer_by_email("otp_bypass@plantai.org") is None


def test_10_and_11_register_after_verify_single_use_and_phone_binding(configured_twilio_env):
    mock_tw = _make_mock_twilio_client(send_status="pending", check_status="approved")
    with patch("backend.app.services.twilio_verify.Client", return_value=mock_tw):
        token = client.post("/api/v1/auth/send-otp", json={"mobile_number": "9845099007"}).json()["verification_session_token"]
        assert client.post(
            "/api/v1/auth/verify-otp",
            json={"mobile_number": "9845099007", "otp_code": "654321", "verification_session_token": token},
        ).status_code == 200

        # Attempt registration with a DIFFERENT phone number after verifying 9845099007 -> 403!
        mismatch = client.post(
            "/api/v1/auth/register",
            json={
                "full_name": "Phone Swap",
                "email": "otp_changed@plantai.org",
                "mobile_number": "9845099008",
                "password": "Password@123",
                "confirm_password": "Password@123",
                "preferred_language": "kn",
                "verification_session_token": token,
            },
        )
        assert mismatch.status_code == 403
        assert get_farmer_by_email("otp_changed@plantai.org") is None

        # Register with the exact verified phone -> 201 Created!
        ok_res = client.post(
            "/api/v1/auth/register",
            json={
                "full_name": "Verified Farmer",
                "email": "otp_new@plantai.org",
                "mobile_number": "9845099007",
                "password": "Password@123",
                "confirm_password": "Password@123",
                "preferred_language": "kn",
                "verification_session_token": token,
            },
        )
        assert ok_res.status_code == 201
        body = ok_res.json()
        assert body["mobile_verified"] is True
        assert body["mobile_number"] == "+919845099007"

        # Attempting to REUSE the same verified session token must fail -> 403!
        reuse = client.post(
            "/api/v1/auth/register",
            json={
                "full_name": "Token Replay",
                "email": "otp_reuse@plantai.org",
                "mobile_number": "9845099007",
                "password": "Password@123",
                "confirm_password": "Password@123",
                "preferred_language": "en",
                "verification_session_token": token,
            },
        )
        assert reuse.status_code == 403


def test_12_no_enumeration_on_existing_mobile_and_login_preserved(configured_twilio_env):
    mock_tw = _make_mock_twilio_client(send_status="pending")
    with patch("backend.app.services.twilio_verify.Client", return_value=mock_tw):
        # demo@plantai.org already uses 9876543210; response shape/status must NOT reveal registration status
        existing_res = client.post("/api/v1/auth/send-otp", json={"mobile_number": "9876543210"})
        fresh_res = client.post("/api/v1/auth/send-otp", json={"mobile_number": "9845099008"})
        assert existing_res.status_code == 200
        assert fresh_res.status_code == 200
        assert existing_res.json()["code"] == fresh_res.json()["code"] == "otp_sent"
        assert existing_res.json()["message"] == fresh_res.json()["message"]

    # Existing login still succeeds untouched
    login_res = client.post(
        "/api/v1/auth/login",
        json={"email": "demo@plantai.org", "password": "PlantAI@2026"},
    )
    assert login_res.status_code == 200
    assert login_res.json()["access_token"]


# ---------------------------------------------------------------------------
# Free Development TEST MODE OTP Workflow (no paid SMS service required)
# ---------------------------------------------------------------------------


def test_dev_mode_generates_hashed_otp_5min_expiry_no_sms_claimed(configured_dev_env, caplog):
    with caplog.at_level("INFO"):
        res = client.post("/api/v1/auth/send-otp", json={"mobile_number": "9845099010"})
    assert res.status_code == 200
    body = res.json()
    assert body["mode"] == "test"
    assert body["status"] == "test_mode"
    assert body["sms_sent"] is False
    assert "TEST MODE" in body["message"]
    assert "no SMS" in body["message"]
    assert body["expires_in_seconds"] == 300
    assert body["resend_cooldown_seconds"] == 60
    otp_code = body["dev_otp"]
    assert isinstance(otp_code, str) and len(otp_code) == 6 and otp_code.isdigit()

    # Never log dev OTP
    assert otp_code not in caplog.text

    # DB must hold ONLY 64-char HMAC hash, never the plaintext 6-digit OTP
    token_hash = hashlib.sha256(body["verification_session_token"].encode("utf-8")).hexdigest()
    conn = get_connection()
    row = conn.execute(
        "SELECT otp_hash, otp_provider, expires_at, created_at FROM mobile_verification_sessions WHERE session_token_hash = %s",
        (token_hash,),
    ).fetchone()
    conn.close()
    assert row is not None
    assert row["otp_provider"] == "dev"
    assert row["otp_hash"] is not None
    assert len(row["otp_hash"]) == 64
    assert otp_code not in row["otp_hash"]
    delta_secs = (row["expires_at"] - row["created_at"]).total_seconds()
    assert 295 <= delta_secs <= 305


def test_dev_mode_full_registration_and_login_workflow(configured_dev_env):
    send_res = client.post("/api/v1/auth/send-otp", json={"mobile_number": "9845099011"})
    assert send_res.status_code == 200
    send_body = send_res.json()
    token = send_body["verification_session_token"]
    otp_code = send_body["dev_otp"]
    assert otp_code is not None

    # Incorrect OTP decrements attempts & honestly labels TEST MODE
    wrong_otp = "000000" if otp_code != "000000" else "999999"
    bad_ver = client.post(
        "/api/v1/auth/verify-otp",
        json={"mobile_number": "9845099011", "otp_code": wrong_otp, "verification_session_token": token},
    )
    assert bad_ver.status_code == 400
    assert bad_ver.json()["detail"]["code"] == "invalid_otp"
    assert bad_ver.json()["detail"]["attempts_remaining"] == 4
    assert "SMS" not in bad_ver.json()["detail"]["message"]

    # Correct 6-digit OTP passes and purges otp_hash from DB
    ok_ver = client.post(
        "/api/v1/auth/verify-otp",
        json={"mobile_number": "9845099011", "otp_code": otp_code, "verification_session_token": token},
    )
    assert ok_ver.status_code == 200
    assert ok_ver.json()["verified"] is True

    token_hash = hashlib.sha256(token.encode("utf-8")).hexdigest()
    conn = get_connection()
    row = conn.execute(
        "SELECT otp_hash, verified_at FROM mobile_verification_sessions WHERE session_token_hash = %s",
        (token_hash,),
    ).fetchone()
    conn.close()
    assert row["verified_at"] is not None
    assert row["otp_hash"] is None

    # Registration succeeds ONLY after verified OTP and consumes session atomically
    reg_res = client.post(
        "/api/v1/auth/register",
        json={
            "full_name": "Dev OTP Farmer",
            "email": "dev_otp_farmer@plantai.org",
            "mobile_number": "9845099011",
            "password": "Password@123",
            "confirm_password": "Password@123",
            "preferred_language": "kn",
            "verification_session_token": token,
        },
    )
    assert reg_res.status_code == 201
    reg_body = reg_res.json()
    assert reg_body["mobile_verified"] is True
    assert reg_body["mobile_number"] == "+919845099011"

    # Reusing the same verified token fails
    replay = client.post(
        "/api/v1/auth/register",
        json={
            "full_name": "Dev Replay",
            "email": "otp_reuse@plantai.org",
            "mobile_number": "9845099011",
            "password": "Password@123",
            "confirm_password": "Password@123",
            "preferred_language": "en",
            "verification_session_token": token,
        },
    )
    assert replay.status_code == 403

    # Registered farmer can immediately log in via existing login endpoint
    login_res = client.post(
        "/api/v1/auth/login",
        json={"email": "dev_otp_farmer@plantai.org", "password": "Password@123"},
    )
    assert login_res.status_code == 200
    assert login_res.json()["user"]["mobile_verified"] is True


def test_dev_mode_5_minute_expiry_enforced(configured_dev_env):
    send_res = client.post("/api/v1/auth/send-otp", json={"mobile_number": "9845099012"}).json()
    token = send_res["verification_session_token"]
    otp_code = send_res["dev_otp"]
    token_hash = hashlib.sha256(token.encode("utf-8")).hexdigest()

    conn = get_connection()
    expired_at = datetime.now(timezone.utc).replace(tzinfo=None) - timedelta(minutes=6)
    conn.execute(
        "UPDATE mobile_verification_sessions SET expires_at = %s WHERE session_token_hash = %s",
        (expired_at, token_hash),
    )
    conn.commit()
    conn.close()

    res = client.post(
        "/api/v1/auth/verify-otp",
        json={"mobile_number": "9845099012", "otp_code": otp_code, "verification_session_token": token},
    )
    assert res.status_code == 400
    assert res.json()["detail"]["code"] == "otp_expired"


def test_dev_mode_60s_cooldown_and_max_5_attempts(configured_dev_env):
    first = client.post("/api/v1/auth/send-otp", json={"mobile_number": "9845099013"})
    assert first.status_code == 200
    token = first.json()["verification_session_token"]
    real_otp = first.json()["dev_otp"]

    # Immediate second request hits 60-second cooldown
    second = client.post("/api/v1/auth/send-otp", json={"mobile_number": "9845099013"})
    assert second.status_code == 429
    assert second.json()["detail"]["code"] == "cooldown_active"

    # 4 wrong attempts -> 400; 5th wrong -> 429; 6th even with real OTP -> 429
    wrong_otp = "000000" if real_otp != "000000" else "999999"
    for i in range(4):
        r = client.post(
            "/api/v1/auth/verify-otp",
            json={"mobile_number": "9845099013", "otp_code": wrong_otp, "verification_session_token": token},
        )
        assert r.status_code == 400
        assert r.json()["detail"]["attempts_remaining"] == 4 - i

    fifth = client.post(
        "/api/v1/auth/verify-otp",
        json={"mobile_number": "9845099013", "otp_code": wrong_otp, "verification_session_token": token},
    )
    assert fifth.status_code == 429
    assert fifth.json()["detail"]["code"] == "too_many_attempts"

    sixth = client.post(
        "/api/v1/auth/verify-otp",
        json={"mobile_number": "9845099013", "otp_code": real_otp, "verification_session_token": token},
    )
    assert sixth.status_code == 429


def test_production_blocks_dev_provider_and_never_exposes_test_otp(configured_dev_env, monkeypatch):
    # First create a dev session while in development
    dev_res = client.post("/api/v1/auth/send-otp", json={"mobile_number": "9845099014"})
    assert dev_res.status_code == 200
    token = dev_res.json()["verification_session_token"]
    otp_code = dev_res.json()["dev_otp"]

    # Flip to production even with OTP_EXPOSE_DEV_CODE=True left enabled
    monkeypatch.setattr(settings, "APP_ENV", "production")
    monkeypatch.setattr(settings, "OTP_EXPOSE_DEV_CODE", True)
    assert settings.is_production is True
    assert settings.can_expose_dev_otp is False

    prod_send = client.post("/api/v1/auth/send-otp", json={"mobile_number": "9845099008"})
    assert prod_send.status_code == 503
    assert prod_send.json()["detail"]["code"] == "sms_provider_not_configured"

    # Existing dev session also blocked from verifying under production
    prod_ver = client.post(
        "/api/v1/auth/verify-otp",
        json={"mobile_number": "9845099014", "otp_code": otp_code, "verification_session_token": token},
    )
    assert prod_ver.status_code == 503
    assert prod_ver.json()["detail"]["code"] == "sms_provider_not_configured"


def test_dev_mode_can_suppress_dev_otp_exposure(configured_dev_env, monkeypatch):
    monkeypatch.setattr(settings, "OTP_EXPOSE_DEV_CODE", False)
    assert settings.can_expose_dev_otp is False
    res = client.post("/api/v1/auth/send-otp", json={"mobile_number": "9845099014"})
    assert res.status_code == 200
    body = res.json()
    assert body["mode"] == "test"
    assert body["sms_sent"] is False
    assert body["dev_otp"] is None


# ---------------------------------------------------------------------------
# Twilio Programmable Messaging API (OTP_PROVIDER='twilio_sms')
# ---------------------------------------------------------------------------


@pytest.fixture
def configured_twilio_sms_env(monkeypatch):
    monkeypatch.setattr(settings, "APP_ENV", "development")
    monkeypatch.setattr(settings, "OTP_PROVIDER", "twilio_sms")
    monkeypatch.setattr(settings, "OTP_EXPIRY_MINUTES", 5)
    monkeypatch.setattr(settings, "OTP_EXPOSE_DEV_CODE", True)
    monkeypatch.setattr(settings, "TWILIO_ACCOUNT_SID", "ACtest0000000000000000000000000000")
    monkeypatch.setattr(settings, "TWILIO_AUTH_TOKEN", "test_auth_token_placeholder")
    monkeypatch.setattr(settings, "TWILIO_VERIFY_SERVICE_SID", "")
    monkeypatch.setattr(settings, "TWILIO_PHONE_NUMBER", "+14155550199")
    monkeypatch.setattr(settings, "TWILIO_MESSAGING_SERVICE_SID", "")
    monkeypatch.setattr(settings, "OTP_RESEND_COOLDOWN_SECONDS", 60)
    monkeypatch.setattr(settings, "OTP_MAX_SEND_PER_WINDOW", 5)
    monkeypatch.setattr(settings, "OTP_SEND_WINDOW_SECONDS", 900)
    monkeypatch.setattr(settings, "OTP_MAX_VERIFY_ATTEMPTS", 5)


def _make_mock_sms_client(msg_status="queued", send_exc=None):
    mock_client = MagicMock()
    if send_exc is not None:
        mock_client.messages.create.side_effect = send_exc
    else:
        mock_client.messages.create.return_value = MagicMock(status=msg_status)
    return mock_client


def test_missing_twilio_verify_sid_gives_clear_error(configured_twilio_env, monkeypatch):
    monkeypatch.setattr(settings, "TWILIO_VERIFY_SERVICE_SID", "")
    res = client.post("/api/v1/auth/send-otp", json={"mobile_number": "9845099015"})
    assert res.status_code == 503
    assert res.json()["detail"]["code"] == "twilio_not_configured"
    assert "TWILIO_VERIFY_SERVICE_SID" in res.json()["detail"]["message"]


def test_programmable_sms_missing_sender_and_invalid_sender_give_clear_503(configured_twilio_sms_env, monkeypatch):
    # Neither TWILIO_PHONE_NUMBER nor TWILIO_MESSAGING_SERVICE_SID
    monkeypatch.setattr(settings, "TWILIO_PHONE_NUMBER", "")
    monkeypatch.setattr(settings, "TWILIO_MESSAGING_SERVICE_SID", "")
    res = client.post("/api/v1/auth/send-otp", json={"mobile_number": "9845099015"})
    assert res.status_code == 503
    assert res.json()["detail"]["code"] == "twilio_not_configured"
    assert "TWILIO_PHONE_NUMBER" in res.json()["detail"]["message"]

    # Non-MG Messaging Service SID rejected clearly
    monkeypatch.setattr(settings, "TWILIO_MESSAGING_SERVICE_SID", "ACtest0000000000000000000000000000")
    res_bad_mg = client.post("/api/v1/auth/send-otp", json={"mobile_number": "9845099015"})
    assert res_bad_mg.status_code == 503
    assert "TWILIO_MESSAGING_SERVICE_SID" in res_bad_mg.json()["detail"]["message"]


def test_programmable_sms_unverified_trial_number_rejected_no_fallback(configured_twilio_sms_env):
    trial_exc = TwilioRestException(
        status=400,
        uri="/Messages.json",
        msg="The number +919845099015 is unverified. Trial accounts cannot send messages to unverified numbers.",
        code=21608,
    )
    mock_tw = _make_mock_sms_client(send_exc=trial_exc)
    with patch("backend.app.services.twilio_verify.Client", return_value=mock_tw):
        res = client.post("/api/v1/auth/send-otp", json={"mobile_number": "9845099015"})
    assert res.status_code == 400
    assert res.json()["detail"]["code"] == "trial_unverified_number"
    # Confirm no silent fallback OTP session was created
    conn = get_connection()
    row = conn.execute(
        "SELECT id FROM mobile_verification_sessions WHERE phone_e164 = %s",
        ("+919845099015",),
    ).fetchone()
    conn.close()
    assert row is None


@pytest.mark.parametrize("bad_number", ["123", "5123456789", "abcdefghij"])
def test_programmable_sms_invalid_number_rejected(configured_twilio_sms_env, bad_number):
    res = client.post("/api/v1/auth/send-otp", json={"mobile_number": bad_number})
    assert res.status_code in (400, 422)


def test_programmable_sms_verified_number_full_otp_and_register_flow(configured_twilio_sms_env):
    mock_tw = _make_mock_sms_client(msg_status="queued")
    with patch("backend.app.services.twilio_verify.Client", return_value=mock_tw):
        # Verify Service SID stays blank — Programmable Messaging must NOT require it
        assert settings.TWILIO_VERIFY_SERVICE_SID == ""
        send_res = client.post("/api/v1/auth/send-otp", json={"mobile_number": "9845099016"})
        assert send_res.status_code == 200
        send_body = send_res.json()
        assert send_body["mode"] == "sms"
        assert send_body["sms_sent"] is True
        # Never expose OTP in API response even if OTP_EXPOSE_DEV_CODE=True
        assert send_body["dev_otp"] is None
        assert send_body["expires_in_seconds"] == 300

    # Extract 6-digit OTP passed to Twilio Programmable Messaging API
    mock_tw.messages.create.assert_called_once()
    call_kwargs = mock_tw.messages.create.call_args.kwargs
    assert call_kwargs["to"] == "+919845099016"
    assert call_kwargs["from_"] == "+14155550199"
    import re as _re
    m = _re.search(r"\b([0-9]{6})\b", call_kwargs["body"])
    assert m is not None
    sent_otp = m.group(1)

    token = send_body["verification_session_token"]
    token_hash = hashlib.sha256(token.encode("utf-8")).hexdigest()
    conn = get_connection()
    row = conn.execute(
        "SELECT otp_hash, otp_provider, verified_at FROM mobile_verification_sessions WHERE session_token_hash = %s",
        (token_hash,),
    ).fetchone()
    conn.close()
    assert row["otp_provider"] == "twilio_sms"
    assert row["otp_hash"] is not None and len(row["otp_hash"]) == 64
    assert sent_otp not in row["otp_hash"]

    # Wrong OTP rejected
    wrong_otp = "000000" if sent_otp != "000000" else "999999"
    bad_ver = client.post(
        "/api/v1/auth/verify-otp",
        json={"mobile_number": "9845099016", "otp_code": wrong_otp, "verification_session_token": token},
    )
    assert bad_ver.status_code == 400
    assert bad_ver.json()["detail"]["attempts_remaining"] == 4

    # Correct OTP succeeds and registration works
    ok_ver = client.post(
        "/api/v1/auth/verify-otp",
        json={"mobile_number": "9845099016", "otp_code": sent_otp, "verification_session_token": token},
    )
    assert ok_ver.status_code == 200
    assert ok_ver.json()["verified"] is True

    reg_res = client.post(
        "/api/v1/auth/register",
        json={
            "full_name": "Twilio SMS Farmer",
            "email": "sms_otp_farmer@plantai.org",
            "mobile_number": "9845099016",
            "password": "Password@123",
            "confirm_password": "Password@123",
            "preferred_language": "en",
            "verification_session_token": token,
        },
    )
    assert reg_res.status_code == 201
    assert reg_res.json()["mobile_verified"] is True


def test_programmable_sms_otp_expiry_enforced(configured_twilio_sms_env):
    mock_tw = _make_mock_sms_client(msg_status="queued")
    with patch("backend.app.services.twilio_verify.Client", return_value=mock_tw):
        send_res = client.post("/api/v1/auth/send-otp", json={"mobile_number": "9845099017"})
    assert send_res.status_code == 200
    token = send_res.json()["verification_session_token"]
    import re as _re
    sent_otp = _re.search(r"\b([0-9]{6})\b", mock_tw.messages.create.call_args.kwargs["body"]).group(1)

    token_hash = hashlib.sha256(token.encode("utf-8")).hexdigest()
    conn = get_connection()
    expired_at = datetime.now(timezone.utc).replace(tzinfo=None) - timedelta(minutes=6)
    conn.execute(
        "UPDATE mobile_verification_sessions SET expires_at = %s WHERE session_token_hash = %s",
        (expired_at, token_hash),
    )
    conn.commit()
    conn.close()

    ver_res = client.post(
        "/api/v1/auth/verify-otp",
        json={"mobile_number": "9845099017", "otp_code": sent_otp, "verification_session_token": token},
    )
    assert ver_res.status_code == 400
    assert ver_res.json()["detail"]["code"] == "otp_expired"
