"""
Pluggable SMS OTP Provider Interface for PlantAI.

Supports:
1. DevTestOTPProvider ('dev') — free local TEST MODE without SMS delivery.
   - Generates a random 6-digit OTP on the FastAPI backend.
   - Stores only a keyed HMAC-SHA256 hash (salted with per-session token hash).
   - Never pretends an SMS was sent.
   - Never exposes or logs OTP values in production.
2. TwilioVerifyOTPProvider ('twilio') — optional real SMS delivery via Twilio Verify v2.
3. TwilioProgrammableSMSProvider ('twilio_sms') — optional real SMS delivery via
   Twilio Programmable Messaging API (generates 6-digit OTP server-side, stores only
   keyed HMAC-SHA256 hash in PostgreSQL, verifies locally with 5-minute expiry).

Additional SMS providers (e.g., MSG91, AWS SNS, Fast2SMS) can be added by
subclassing SMSOTPProvider and registering them in get_otp_provider().
"""

from abc import ABC, abstractmethod
from dataclasses import dataclass
import hashlib
import hmac
import secrets
from typing import Optional

from fastapi import HTTPException, status

from backend.app.core.config import settings
from backend.app.services.twilio_verify import (
    send_verification_sms,
    check_verification_code,
    send_programmable_sms,
)


def generate_otp_code() -> str:
    """Generate a cryptographically random 6-digit numeric OTP code."""
    return f"{secrets.randbelow(1_000_000):06d}"


def hash_otp_code(otp_code: str, session_salt: str) -> str:
    """Compute keyed HMAC-SHA256 digest of a 6-digit OTP bound to its session salt."""
    key = settings.SECRET_KEY.encode("utf-8")
    message = f"{session_salt}:{otp_code.strip()}".encode("utf-8")
    return hmac.new(key, message, hashlib.sha256).hexdigest()


def verify_otp_hash(otp_code: str, session_salt: str, expected_hash: Optional[str]) -> bool:
    """Constant-time verification of a submitted OTP code against stored HMAC digest."""
    if not expected_hash:
        return False
    computed = hash_otp_code(otp_code, session_salt)
    return hmac.compare_digest(computed, expected_hash)


@dataclass(frozen=True)
class OTPDispatchResult:
    provider: str
    mode: str                 # 'test' | 'sms'
    status: str               # 'test_mode' | 'pending'
    sms_sent: bool
    message: str
    otp_hash: Optional[str] = None
    dev_otp: Optional[str] = None


@dataclass(frozen=True)
class OTPCheckResult:
    verified: bool
    status: str               # 'approved' | 'pending'


class SMSOTPProvider(ABC):
    """Configurable SMS/OTP provider contract."""

    provider_name: str = ""
    mode: str = "sms"
    sends_sms: bool = True

    @abstractmethod
    def dispatch(self, phone_e164: str, session_salt: str) -> OTPDispatchResult:
        """Issue and dispatch (or prepare in TEST MODE) an OTP challenge."""

    @abstractmethod
    def verify(
        self,
        phone_e164: str,
        otp_code: str,
        session_salt: str,
        stored_otp_hash: Optional[str],
    ) -> OTPCheckResult:
        """Verify a submitted 6-digit OTP code."""


class DevTestOTPProvider(SMSOTPProvider):
    """
    Development/testing OTP provider (no external SMS service required).
    Generates a random 6-digit code server-side and stores only its HMAC hash.
    """

    provider_name = "dev"
    mode = "test"
    sends_sms = False

    def dispatch(self, phone_e164: str, session_salt: str) -> OTPDispatchResult:
        if settings.is_production:
            raise HTTPException(
                status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
                detail={
                    "code": "dev_provider_disabled_in_production",
                    "message": "Development TEST MODE OTP provider is disabled in production.",
                },
            )
        otp_code = generate_otp_code()
        otp_hash = hash_otp_code(otp_code, session_salt)
        exposed_code = otp_code if settings.can_expose_dev_otp else None
        return OTPDispatchResult(
            provider=self.provider_name,
            mode=self.mode,
            status="test_mode",
            sms_sent=False,
            message="TEST MODE: Verification code generated locally (no SMS was sent).",
            otp_hash=otp_hash,
            dev_otp=exposed_code,
        )

    def verify(
        self,
        phone_e164: str,
        otp_code: str,
        session_salt: str,
        stored_otp_hash: Optional[str],
    ) -> OTPCheckResult:
        if settings.is_production:
            raise HTTPException(
                status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
                detail={
                    "code": "dev_provider_disabled_in_production",
                    "message": "Development TEST MODE OTP provider is disabled in production.",
                },
            )
        is_match = verify_otp_hash(otp_code, session_salt, stored_otp_hash)
        return OTPCheckResult(
            verified=is_match,
            status="approved" if is_match else "pending",
        )


class TwilioVerifyOTPProvider(SMSOTPProvider):
    """Optional real SMS delivery via official Twilio Verify v2 API."""

    provider_name = "twilio"
    mode = "sms"
    sends_sms = True

    def dispatch(self, phone_e164: str, session_salt: str) -> OTPDispatchResult:
        tw_status = send_verification_sms(phone_e164)
        return OTPDispatchResult(
            provider=self.provider_name,
            mode=self.mode,
            status=tw_status,
            sms_sent=True,
            message="OTP sent successfully via SMS.",
            otp_hash=None,
            dev_otp=None,
        )

    def verify(
        self,
        phone_e164: str,
        otp_code: str,
        session_salt: str,
        stored_otp_hash: Optional[str],
    ) -> OTPCheckResult:
        tw_status = check_verification_code(phone_e164, otp_code)
        return OTPCheckResult(
            verified=(tw_status == "approved"),
            status=tw_status,
        )


class TwilioProgrammableSMSProvider(SMSOTPProvider):
    """Real SMS delivery via Twilio Programmable Messaging API (no Verify Service SID needed)."""

    provider_name = "twilio_sms"
    mode = "sms"
    sends_sms = True

    def dispatch(self, phone_e164: str, session_salt: str) -> OTPDispatchResult:
        otp_code = generate_otp_code()
        otp_hash = hash_otp_code(otp_code, session_salt)
        msg_status = send_programmable_sms(phone_e164, otp_code)
        return OTPDispatchResult(
            provider=self.provider_name,
            mode=self.mode,
            status=msg_status,
            sms_sent=True,
            message="OTP sent successfully via SMS.",
            otp_hash=otp_hash,
            dev_otp=None,
        )

    def verify(
        self,
        phone_e164: str,
        otp_code: str,
        session_salt: str,
        stored_otp_hash: Optional[str],
    ) -> OTPCheckResult:
        is_match = verify_otp_hash(otp_code, session_salt, stored_otp_hash)
        return OTPCheckResult(
            verified=is_match,
            status="approved" if is_match else "pending",
        )


def get_otp_provider(explicit_name: Optional[str] = None) -> SMSOTPProvider:
    """
    Resolve the active SMS OTP provider based on configuration (or the provider
    that created a specific session). Fails closed in production.
    """
    selected = (explicit_name or settings.OTP_PROVIDER or "twilio").strip().lower()
    if selected in ("twilio", "twilio_verify", "verify"):
        return TwilioVerifyOTPProvider()
    if selected in ("twilio_sms", "twilio_messaging", "programmable_sms", "messaging"):
        return TwilioProgrammableSMSProvider()
    if selected in ("dev", "test", "console"):
        if settings.is_production:
            raise HTTPException(
                status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
                detail={
                    "code": "sms_provider_not_configured",
                    "message": "SMS OTP provider is not configured for production.",
                },
            )
        return DevTestOTPProvider()
    raise HTTPException(
        status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
        detail={
            "code": "unsupported_otp_provider",
            "message": "Configured OTP provider is not supported.",
        },
    )
