"""
Authentication & Farmer Management API Endpoints (PRJ-17).
Provides:
1. POST /register: Farmer registration with full validation and duplicate email prevention.
2. POST /login: Farmer authentication returning signed JWT token and user profile.
3. GET  /me: Protected endpoint returning the authenticated farmer's profile.
4. POST /logout: Secure logout endpoint.
"""

import hashlib
import secrets
from datetime import datetime, timedelta, timezone
from typing import Dict, Any
from fastapi import APIRouter, Depends, HTTPException, Request, status

from backend.app.schemas.user import (
    FarmerCreate,
    UserLogin,
    FarmerProfileResponse,
    FarmerAuthResponse,
    SendOtpRequest,
    SendOtpResponse,
    VerifyOtpRequest,
    VerifyOtpResponse,
)
from backend.app.core.security import create_access_token, get_password_hash, verify_password
from backend.app.core.config import settings
from backend.app.api.deps import get_current_farmer
from backend.app.db.database import (
    get_farmer_by_email,
    get_latest_otp_send_at,
    count_recent_otp_sends,
    create_or_refresh_otp_session,
    get_otp_session_by_token_hash,
    increment_otp_verify_attempt,
    mark_otp_session_verified,
    register_verified_farmer,
)
from backend.app.services.twilio_verify import (
    normalize_indian_mobile,
    mask_phone_number,
)
from backend.app.services.otp_provider import get_otp_provider

router = APIRouter()


def _utc_now_naive() -> datetime:
    return datetime.now(timezone.utc).replace(tzinfo=None)


def _hash_session_token(raw_token: str) -> str:
    return hashlib.sha256(raw_token.encode("utf-8")).hexdigest()


def _extract_client_ip(request: Request) -> str:
    forwarded = request.headers.get("x-forwarded-for", "").strip()
    if forwarded:
        return forwarded.split(",")[0].strip()[:64]
    if request.client and request.client.host:
        return str(request.client.host)[:64]
    return ""


@router.post(
    "/send-otp",
    response_model=SendOtpResponse,
    summary="Issue a 6-digit OTP via configured provider (dev TEST MODE or optional Twilio SMS)",
)
def send_otp(payload: SendOtpRequest, request: Request):
    """
    Validates an Indian mobile number (+91XXXXXXXXXX), enforces server-side cooldown
    and rolling rate limits, and dispatches an OTP via the configured SMSOTPProvider:
      - 'dev': free local TEST MODE (generates random 6-digit code, stores HMAC-SHA256 hash
        with 5-minute expiry, never claims an SMS was sent, never exposes OTP in production).
      - 'twilio': optional real SMS delivery through Twilio Verify v2.
    Never reveals whether a mobile number is already registered.
    Never stores plaintext OTP codes or logs OTP secrets.
    """
    try:
        phone_e164 = normalize_indian_mobile(payload.mobile_number)
    except ValueError as exc:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail={"code": "invalid_mobile", "message": str(exc)},
        ) from exc

    now_dt = _utc_now_naive()
    cooldown = max(int(settings.OTP_RESEND_COOLDOWN_SECONDS), 1)
    max_sends = max(int(settings.OTP_MAX_SEND_PER_WINDOW), 1)
    window_seconds = max(int(settings.OTP_SEND_WINDOW_SECONDS), 60)

    # Resend cooldown per phone number (applies even if client drops session token)
    latest_sent = get_latest_otp_send_at(phone_e164)
    if latest_sent is not None:
        elapsed = (now_dt - latest_sent).total_seconds()
        if elapsed < cooldown:
            retry_after = max(1, int(round(cooldown - elapsed)))
            raise HTTPException(
                status_code=status.HTTP_429_TOO_MANY_REQUESTS,
                detail={
                    "code": "cooldown_active",
                    "message": f"Please wait {retry_after} seconds before requesting another OTP.",
                    "retry_after_seconds": retry_after,
                },
                headers={"Retry-After": str(retry_after)},
            )

    # Rolling rate limit across phone number and client IP
    client_ip = _extract_client_ip(request)
    window_start = now_dt - timedelta(seconds=window_seconds)
    recent_counts = count_recent_otp_sends(phone_e164, client_ip, window_start)
    if recent_counts["phone_sends"] >= max_sends or (
        client_ip and recent_counts["ip_sends"] >= max_sends * 3
    ):
        raise HTTPException(
            status_code=status.HTTP_429_TOO_MANY_REQUESTS,
            detail={
                "code": "too_many_attempts",
                "message": "Too many OTP requests. Please wait a few minutes before trying again.",
            },
            headers={"Retry-After": str(cooldown)},
        )

    provider = get_otp_provider()
    raw_session_token = secrets.token_urlsafe(32)
    token_hash = _hash_session_token(raw_session_token)
    existing_hash = (
        _hash_session_token(payload.verification_session_token.strip())
        if payload.verification_session_token and payload.verification_session_token.strip()
        else None
    )

    dispatch = provider.dispatch(phone_e164=phone_e164, session_salt=token_hash)

    otp_ttl_seconds = max(int(settings.OTP_EXPIRY_MINUTES), 1) * 60
    expires_at = now_dt + timedelta(seconds=otp_ttl_seconds)

    create_or_refresh_otp_session(
        session_token_hash=token_hash,
        phone_e164=phone_e164,
        expires_at=expires_at,
        sent_at=now_dt,
        client_ip=client_ip,
        existing_token_hash=existing_hash,
        otp_hash=dispatch.otp_hash,
        otp_provider=dispatch.provider,
    )

    safe_dev_otp = (
        dispatch.dev_otp
        if (not settings.is_production and settings.can_expose_dev_otp)
        else None
    )

    return SendOtpResponse(
        status=dispatch.status,
        code="otp_sent",
        mode=dispatch.mode,
        sms_sent=dispatch.sms_sent,
        dev_otp=safe_dev_otp,
        message=dispatch.message,
        phone_masked=mask_phone_number(phone_e164),
        verification_session_token=raw_session_token,
        resend_cooldown_seconds=cooldown,
        expires_in_seconds=otp_ttl_seconds,
    )


@router.post(
    "/verify-otp",
    response_model=VerifyOtpResponse,
    summary="Verify a 6-digit OTP via the session's configured provider",
)
def verify_otp(payload: VerifyOtpRequest):
    """
    Checks a 6-digit OTP against the provider that issued the session (hashed HMAC check
    in development TEST MODE or Twilio Verify API in SMS mode) and binds approval to the
    exact phone number and hashed registration session. Enforces max 5 attempts.
    """
    try:
        phone_e164 = normalize_indian_mobile(payload.mobile_number)
    except ValueError as exc:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail={"code": "invalid_mobile", "message": str(exc)},
        ) from exc

    token_hash = _hash_session_token(payload.verification_session_token.strip())
    session = get_otp_session_by_token_hash(token_hash)
    if not session:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail={"code": "session_invalid", "message": "Verification session not found. Please request a new OTP."},
        )

    if session["consumed_at"] is not None:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail={"code": "session_used", "message": "This verification session has already been used. Please request a new OTP."},
        )

    if session["phone_e164"] != phone_e164:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail={"code": "phone_mismatch", "message": "Mobile number does not match the OTP session. Please verify the new number."},
        )

    now_dt = _utc_now_naive()
    if session["expires_at"] <= now_dt:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail={"code": "otp_expired", "message": "OTP has expired. Please request a new OTP."},
        )

    if session["verified_at"] is not None:
        remaining = max(0, int((session["expires_at"] - now_dt).total_seconds()))
        return VerifyOtpResponse(
            verified=True,
            status="approved",
            code="mobile_verified",
            message="Mobile number verified successfully.",
            mobile_number=phone_e164,
            verification_session_token=payload.verification_session_token.strip(),
            expires_in_seconds=remaining,
        )

    provider = get_otp_provider(session.get("otp_provider"))

    max_attempts = max(int(settings.OTP_MAX_VERIFY_ATTEMPTS), 1)
    attempt_num = increment_otp_verify_attempt(session["id"], max_attempts)
    if attempt_num is None:
        raise HTTPException(
            status_code=status.HTTP_429_TOO_MANY_REQUESTS,
            detail={"code": "too_many_attempts", "message": "Too many incorrect attempts. Please request a new OTP."},
        )

    check_res = provider.verify(
        phone_e164=phone_e164,
        otp_code=payload.otp_code,
        session_salt=token_hash,
        stored_otp_hash=session.get("otp_hash"),
    )
    if not check_res.verified:
        if attempt_num >= max_attempts:
            raise HTTPException(
                status_code=status.HTTP_429_TOO_MANY_REQUESTS,
                detail={"code": "too_many_attempts", "message": "Too many incorrect attempts. Please request a new OTP."},
            )
        err_msg = (
            "Invalid OTP code. Please check the TEST MODE verification code and try again."
            if provider.mode == "test"
            else "Invalid OTP code. Please check the SMS and try again."
        )
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail={
                "code": "invalid_otp",
                "message": err_msg,
                "attempts_remaining": max(0, max_attempts - attempt_num),
            },
        )

    ttl_seconds = max(int(settings.OTP_VERIFICATION_SESSION_TTL_MINUTES), 5) * 60
    expires_at = now_dt + timedelta(seconds=ttl_seconds)
    mark_otp_session_verified(session["id"], verified_at=now_dt, expires_at=expires_at)

    return VerifyOtpResponse(
        verified=True,
        status="approved",
        code="mobile_verified",
        message="Mobile number verified successfully.",
        mobile_number=phone_e164,
        verification_session_token=payload.verification_session_token.strip(),
        expires_in_seconds=ttl_seconds,
    )


@router.post(
    "/register",
    response_model=FarmerProfileResponse,
    status_code=status.HTTP_201_CREATED,
    summary="Register a new farmer account (requires verified mobile OTP session)",
)
def register(farmer_in: FarmerCreate):
    """
    Registers a new farmer account only after mobile OTP verification succeeds.
    Atomically consumes the one-time verified registration session bound to the
    exact normalized Indian mobile number (+91XXXXXXXXXX).
    """
    try:
        phone_e164 = normalize_indian_mobile(farmer_in.mobile_number)
    except ValueError as exc:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail={"code": "invalid_mobile", "message": str(exc)},
        ) from exc

    # Check duplicate email before consuming the verified OTP session
    existing_farmer = get_farmer_by_email(farmer_in.email)
    if existing_farmer:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="A farmer account with this email address already exists in the system.",
        )

    # Hash password securely using bcrypt
    hashed_pwd = get_password_hash(farmer_in.password)
    token_hash = _hash_session_token(farmer_in.verification_session_token.strip())

    # Atomically consume verified session + create farmer record in one transaction
    created = register_verified_farmer(
        session_token_hash=token_hash,
        phone_e164=phone_e164,
        full_name=farmer_in.full_name,
        email=farmer_in.email,
        hashed_password=hashed_pwd,
        preferred_language=farmer_in.preferred_language,
    )
    if not created:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail={
                "code": "mobile_not_verified",
                "message": "Mobile number must be verified via OTP before completing registration.",
            },
        )

    return FarmerProfileResponse(
        id=created["id"],
        full_name=created["full_name"],
        email=created["email"],
        mobile_number=created["mobile_number"],
        mobile_verified=bool(created.get("mobile_verified", True)),
        preferred_language=created["preferred_language"],
        is_active=bool(created["is_active"]),
        created_at=created.get("created_at"),
    )


@router.post(
    "/login",
    response_model=FarmerAuthResponse,
    summary="Authenticate farmer and retrieve JWT token"
)
def login(login_data: UserLogin):
    """
    Authenticates a farmer via email and password.
    Returns a signed JWT bearer token and user profile details.
    """
    farmer = get_farmer_by_email(login_data.email)
    if not farmer or not verify_password(login_data.password, farmer["hashed_password"]):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password",
            headers={"WWW-Authenticate": "Bearer"},
        )

    access_token_expires = timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)
    token = create_access_token(
        subject=farmer["email"], expires_delta=access_token_expires
    )

    user_profile = FarmerProfileResponse(
        id=farmer["id"],
        full_name=farmer["full_name"],
        email=farmer["email"],
        mobile_number=farmer["mobile_number"],
        mobile_verified=bool(farmer.get("mobile_verified", False)),
        preferred_language=farmer["preferred_language"],
        is_active=bool(farmer["is_active"]),
        created_at=farmer.get("created_at"),
    )

    return FarmerAuthResponse(
        access_token=token,
        token_type="bearer",
        user=user_profile
    )


@router.get(
    "/me",
    response_model=FarmerProfileResponse,
    summary="Retrieve current authenticated farmer profile"
)
def get_current_profile(current_farmer: Dict[str, Any] = Depends(get_current_farmer)):
    """
    Protected endpoint: Returns the profile data of the currently authenticated farmer.
    Requires Bearer JWT token in Authorization header.
    """
    return FarmerProfileResponse(
        id=current_farmer["id"],
        full_name=current_farmer["full_name"],
        email=current_farmer["email"],
        mobile_number=current_farmer["mobile_number"],
        mobile_verified=bool(current_farmer.get("mobile_verified", False)),
        preferred_language=current_farmer["preferred_language"],
        is_active=bool(current_farmer["is_active"]),
        created_at=current_farmer.get("created_at"),
    )


@router.post(
    "/logout",
    summary="Logout farmer session"
)
def logout(current_farmer: Dict[str, Any] = Depends(get_current_farmer)):
    """
    Logout endpoint acknowledging session termination.
    Client clears local storage token upon receiving 200 OK.
    """
    return {
        "status": "success",
        "message": f"Farmer {current_farmer['full_name']} logged out successfully."
    }
