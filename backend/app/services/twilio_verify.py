"""
Twilio SMS OTP Verification Service Wrapper for PlantAI.

Supports two distinct Twilio services without conflating them:
- Service A: Twilio Verify API v2 (OTP_PROVIDER='twilio', requires TWILIO_VERIFY_SERVICE_SID starting with 'VA').
- Service B: Twilio Programmable Messaging API (OTP_PROVIDER='twilio_sms', requires TWILIO_PHONE_NUMBER or TWILIO_MESSAGING_SERVICE_SID starting with 'MG'; does NOT require TWILIO_VERIFY_SERVICE_SID).

Security invariants:
- Never generates, stores, returns, or logs plaintext OTP codes in production or logs.
- Never logs Twilio credentials, tokens, full SIDs, or unmasked phone numbers.
"""

import logging
import re
from typing import Any, Optional, Tuple

from fastapi import HTTPException, status

try:
    from twilio.base.exceptions import TwilioRestException
    from twilio.rest import Client
except ImportError:  # pragma: no cover - optional SMS provider dependency
    class TwilioRestException(Exception):  # type: ignore[no-redef]
        """Fallback placeholder when optional twilio package is not installed."""

    Client = None  # type: ignore[assignment]

from backend.app.core.config import settings

logger = logging.getLogger(__name__)

_INDIAN_MOBILE_RE = re.compile(r"^[6-9][0-9]{9}$")
_E164_SENDER_RE = re.compile(r"^\+[1-9][0-9]{6,14}$")


def normalize_indian_mobile(raw_mobile: str) -> str:
    """
    Validate and normalize an Indian mobile number to E.164 format (+91XXXXXXXXXX).

    Accepts:
    - 10-digit Indian mobile: 9845012345
    - With +91 / 91 / 0 prefix and optional spaces, hyphens, or parentheses.
    """
    if not raw_mobile or not isinstance(raw_mobile, str):
        raise ValueError("Please enter a valid 10-digit Indian mobile number.")

    cleaned = re.sub(r"[\s\-\(\)]", "", raw_mobile.strip())
    if cleaned.startswith("+91"):
        national = cleaned[3:]
    elif cleaned.startswith("91") and len(cleaned) == 12:
        national = cleaned[2:]
    elif cleaned.startswith("0") and len(cleaned) == 11:
        national = cleaned[1:]
    else:
        national = cleaned

    if not _INDIAN_MOBILE_RE.match(national):
        raise ValueError(
            "Please enter a valid 10-digit Indian mobile number starting with 6, 7, 8, or 9."
        )

    return f"+91{national}"


def mask_phone_number(phone_e164: str) -> str:
    """Return a masked display string such as +91******2345 for safe responses/logs."""
    if not phone_e164 or len(phone_e164) < 6:
        return "***"
    if phone_e164.startswith("+91") and len(phone_e164) == 13:
        return f"+91******{phone_e164[-4:]}"
    return f"{phone_e164[:3]}****{phone_e164[-2:]}"


def _build_base_twilio_client() -> Any:
    if Client is None:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail={
                "code": "twilio_not_configured",
                "message": "Optional Twilio SMS SDK is not installed on this server.",
            },
        )
    account_sid = settings.TWILIO_ACCOUNT_SID.strip()
    auth_token = settings.TWILIO_AUTH_TOKEN.strip()
    if not account_sid or not auth_token:
        missing = []
        if not account_sid:
            missing.append("TWILIO_ACCOUNT_SID")
        if not auth_token:
            missing.append("TWILIO_AUTH_TOKEN")
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail={
                "code": "twilio_not_configured",
                "message": f"Twilio SMS verification is not configured: missing {', '.join(missing)} in .env.",
            },
        )
    if not account_sid.startswith("AC") or len(account_sid) != 34:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail={
                "code": "twilio_not_configured",
                "message": "Invalid TWILIO_ACCOUNT_SID format on server (expected 34-character SID starting with 'AC').",
            },
        )
    return Client(account_sid, auth_token)


def _build_client() -> Tuple[Any, str]:
    client = _build_base_twilio_client()
    verify_sid = settings.TWILIO_VERIFY_SERVICE_SID.strip()
    if not verify_sid:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail={
                "code": "twilio_not_configured",
                "message": (
                    "Twilio Verify API is selected (OTP_PROVIDER=twilio) but TWILIO_VERIFY_SERVICE_SID is missing in .env. "
                    "Set TWILIO_VERIFY_SERVICE_SID (starts with 'VA'), or use OTP_PROVIDER=twilio_sms with "
                    "TWILIO_PHONE_NUMBER / TWILIO_MESSAGING_SERVICE_SID for Programmable Messaging."
                ),
            },
        )
    if not verify_sid.startswith("VA"):
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail={
                "code": "twilio_verify_service_not_found",
                "message": "Invalid Twilio Verify Service SID on server (must start with VA). Please check TWILIO_VERIFY_SERVICE_SID.",
            },
        )
    return client, verify_sid


def _build_messaging_client() -> Tuple[Any, Optional[str], Optional[str]]:
    client = _build_base_twilio_client()
    from_number = settings.TWILIO_PHONE_NUMBER.strip()
    messaging_sid = settings.TWILIO_MESSAGING_SERVICE_SID.strip()

    if not from_number and not messaging_sid:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail={
                "code": "twilio_not_configured",
                "message": (
                    "Twilio Programmable Messaging is selected (OTP_PROVIDER=twilio_sms) but neither "
                    "TWILIO_PHONE_NUMBER nor TWILIO_MESSAGING_SERVICE_SID is configured in .env."
                ),
            },
        )

    if messaging_sid:
        if not messaging_sid.startswith("MG") or len(messaging_sid) != 34:
            raise HTTPException(
                status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
                detail={
                    "code": "twilio_not_configured",
                    "message": "Invalid TWILIO_MESSAGING_SERVICE_SID on server (expected 34-character SID starting with 'MG').",
                },
            )
        return client, None, messaging_sid

    normalized_from = re.sub(r"[\s\-\(\)]", "", from_number)
    if not _E164_SENDER_RE.match(normalized_from):
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail={
                "code": "twilio_not_configured",
                "message": "Invalid TWILIO_PHONE_NUMBER format on server (expected E.164 format, e.g. +14155552671).",
            },
        )
    return client, normalized_from, None


def _translate_twilio_send_error(exc: TwilioRestException, phone_masked: str) -> HTTPException:
    code = getattr(exc, "code", None)
    http_status = getattr(exc, "status", None)
    logger.warning("Twilio Verify SMS send failed for %s (code=%s, status=%s)", phone_masked, code, http_status)

    msg_lower = str(getattr(exc, "msg", "") or "").lower()
    if code in (21211, 21614, 60205) or (
        code == 60200 and any(k in msg_lower for k in ("phone", "to ", "number", "channel"))
    ):
        return HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail={"code": "invalid_mobile", "message": "Invalid Indian mobile number. Please check and try again."},
        )
    if code == 60200 and "service" in msg_lower:
        return HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail={
                "code": "twilio_verify_service_not_found",
                "message": "Twilio Verify Service SID is invalid (must start with VA). Please check TWILIO_VERIFY_SERVICE_SID.",
            },
        )
    if code in (20429, 60203) or http_status == 429:
        return HTTPException(
            status_code=status.HTTP_429_TOO_MANY_REQUESTS,
            detail={"code": "too_many_attempts", "message": "Too many OTP requests. Please wait before trying again."},
        )
    if code == 21608:
        return HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail={
                "code": "trial_unverified_number",
                "message": "This mobile number is not yet verified in the Twilio trial account.",
            },
        )
    if code == 21408:
        return HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail={
                "code": "twilio_geo_permission",
                "message": "SMS delivery to India (+91) is not enabled in Twilio Messaging Geo Permissions.",
            },
        )
    if code == 20003:
        return HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail={"code": "twilio_auth_failed", "message": "SMS verification service credentials could not be authenticated."},
        )
    if code in (21606, 21659):
        return HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail={
                "code": "twilio_not_configured",
                "message": "Configured TWILIO_PHONE_NUMBER is invalid or not SMS-capable on this Twilio account.",
            },
        )
    if code == 21704:
        return HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail={
                "code": "twilio_not_configured",
                "message": "Configured TWILIO_MESSAGING_SERVICE_SID has no active senders or could not be found.",
            },
        )
    if code == 20404:
        return HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail={
                "code": "twilio_verify_service_not_found",
                "message": "Twilio Verify Service SID was not found. Please check TWILIO_VERIFY_SERVICE_SID (must start with VA).",
            },
        )
    return HTTPException(
        status_code=status.HTTP_502_BAD_GATEWAY,
        detail={"code": "sms_delivery_failed", "message": "Unable to send OTP via SMS right now. Please try again shortly."},
    )


def send_programmable_sms(phone_e164: str, otp_code: str) -> str:
    """
    Send a backend-generated 6-digit OTP via Twilio Programmable Messaging API.
    Does not require TWILIO_VERIFY_SERVICE_SID. Never silently falls back to dev TEST MODE.
    """
    client, from_number, messaging_sid = _build_messaging_client()
    phone_masked = mask_phone_number(phone_e164)
    ttl_mins = max(int(settings.OTP_EXPIRY_MINUTES), 1)
    body = f"Your PlantAI verification code is {otp_code}. It expires in {ttl_mins} minutes."
    kwargs = {"to": phone_e164, "body": body}
    if messaging_sid:
        kwargs["messaging_service_sid"] = messaging_sid
    else:
        kwargs["from_"] = from_number

    try:
        message = client.messages.create(**kwargs)
        logger.info("Twilio Programmable SMS dispatched for %s (status=%s)", phone_masked, message.status)
        return str(message.status or "queued")
    except TwilioRestException as exc:
        if getattr(exc, "code", None) == 20404 and messaging_sid:
            raise HTTPException(
                status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
                detail={
                    "code": "twilio_not_configured",
                    "message": "Configured TWILIO_MESSAGING_SERVICE_SID was not found on this Twilio account.",
                },
            ) from exc
        raise _translate_twilio_send_error(exc, phone_masked) from exc
    except HTTPException:
        raise
    except Exception as exc:
        logger.error("Unexpected error during Twilio Programmable SMS send for %s: %s", phone_masked, type(exc).__name__)
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail={"code": "sms_delivery_failed", "message": "Unable to send OTP via SMS right now. Please try again shortly."},
        ) from exc


def _translate_twilio_check_error(exc: TwilioRestException, phone_masked: str) -> HTTPException:
    code = getattr(exc, "code", None)
    http_status = getattr(exc, "status", None)
    logger.warning("Twilio Verify check failed for %s (code=%s, status=%s)", phone_masked, code, http_status)

    if code == 20404:
        return HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail={"code": "otp_expired", "message": "OTP has expired or was not found. Please request a new OTP."},
        )
    if code in (60202, 20429) or http_status == 429:
        return HTTPException(
            status_code=status.HTTP_429_TOO_MANY_REQUESTS,
            detail={"code": "too_many_attempts", "message": "Too many verification attempts. Please request a new OTP later."},
        )
    if code in (21211, 60200):
        return HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail={"code": "invalid_otp", "message": "Invalid OTP or mobile number. Please check and try again."},
        )
    if code == 20003:
        return HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail={"code": "twilio_auth_failed", "message": "SMS verification service credentials could not be authenticated."},
        )
    if code == 20404:
        return HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail={
                "code": "twilio_verify_service_not_found",
                "message": "Twilio Verify Service SID was not found. Please check TWILIO_VERIFY_SERVICE_SID (must start with VA).",
            },
        )
    return HTTPException(
        status_code=status.HTTP_502_BAD_GATEWAY,
        detail={"code": "otp_verification_failed", "message": "Unable to verify OTP right now. Please try again shortly."},
    )


def send_verification_sms(phone_e164: str) -> str:
    """Trigger SMS OTP delivery via Twilio Verify API. Returns Twilio verification status."""
    client, service_sid = _build_client()
    phone_masked = mask_phone_number(phone_e164)
    try:
        verification = client.verify.v2.services(service_sid).verifications.create(
            to=phone_e164,
            channel="sms",
        )
        logger.info("Twilio Verify SMS dispatched for %s (status=%s)", phone_masked, verification.status)
        return str(verification.status or "pending")
    except TwilioRestException as exc:
        raise _translate_twilio_send_error(exc, phone_masked) from exc
    except HTTPException:
        raise
    except Exception as exc:
        logger.error("Unexpected error during Twilio Verify send for %s: %s", phone_masked, type(exc).__name__)
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail={"code": "sms_delivery_failed", "message": "Unable to send OTP via SMS right now. Please try again shortly."},
        ) from exc


def check_verification_code(phone_e164: str, otp_code: str) -> str:
    """
    Validate a 6-digit SMS OTP code via Twilio Verify API.
    Returns Twilio's authoritative verification check status ('approved', 'pending', etc.).
    """
    client, service_sid = _build_client()
    phone_masked = mask_phone_number(phone_e164)
    try:
        check = client.verify.v2.services(service_sid).verification_checks.create(
            to=phone_e164,
            code=otp_code,
        )
        return str(check.status or "pending")
    except TwilioRestException as exc:
        raise _translate_twilio_check_error(exc, phone_masked) from exc
    except HTTPException:
        raise
    except Exception as exc:
        logger.error("Unexpected error during Twilio Verify check for %s: %s", phone_masked, type(exc).__name__)
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail={"code": "otp_verification_failed", "message": "Unable to verify OTP right now. Please try again shortly."},
        ) from exc
