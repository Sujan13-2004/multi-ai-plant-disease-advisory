from pathlib import Path
from pydantic_settings import BaseSettings, SettingsConfigDict
from typing import List

ROOT_ENV_PATH = Path(__file__).resolve().parents[3] / ".env"


class Settings(BaseSettings):
    PROJECT_NAME: str = "Multi-AI Plant Disease Prediction and Advisory"
    PROJECT_ID: str = "PRJ-17"
    API_V1_STR: str = "/api/v1"
    
    # Security / JWT
    SECRET_KEY: str = "09d25e094faa6ca2556c818166b7a9563b93f7099f6f0f4caa6cf63b88e8d3e7"
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60 * 24  # 1 day
    
    # CORS
    BACKEND_CORS_ORIGINS: List[str] = [
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:3000",
    ]
    
    # Database (PostgreSQL)
    POSTGRES_SERVER: str = "127.0.0.1"
    POSTGRES_PORT: int = 5432
    POSTGRES_USER: str = "plantai_user"
    POSTGRES_PASSWORD: str = ""
    POSTGRES_DB: str = "plant_disease_db"

    # Environment & OTP Verification Configuration
    APP_ENV: str = "development"  # 'development' | 'testing' | 'production'
    OTP_PROVIDER: str = "twilio"  # 'twilio' (Verify API) | 'twilio_sms' (Programmable Messaging) | 'dev'
    OTP_EXPIRY_MINUTES: int = 5
    OTP_EXPOSE_DEV_CODE: bool = False

    # Twilio Shared Credentials (server-side only)
    TWILIO_ACCOUNT_SID: str = ""
    TWILIO_AUTH_TOKEN: str = ""

    # Service A: Twilio Verify API v2
    TWILIO_VERIFY_SERVICE_SID: str = ""

    # Service B: Twilio Programmable Messaging API
    TWILIO_PHONE_NUMBER: str = ""
    TWILIO_MESSAGING_SERVICE_SID: str = ""

    OTP_RESEND_COOLDOWN_SECONDS: int = 60
    OTP_MAX_SEND_PER_WINDOW: int = 5
    OTP_SEND_WINDOW_SECONDS: int = 900
    OTP_MAX_VERIFY_ATTEMPTS: int = 5
    OTP_VERIFICATION_SESSION_TTL_MINUTES: int = 15

    @property
    def is_production(self) -> bool:
        return self.APP_ENV.strip().lower() in ("production", "prod")

    @property
    def twilio_base_configured(self) -> bool:
        return bool(
            self.TWILIO_ACCOUNT_SID.strip()
            and self.TWILIO_AUTH_TOKEN.strip()
        )

    @property
    def twilio_verify_configured(self) -> bool:
        return bool(
            self.twilio_base_configured
            and self.TWILIO_VERIFY_SERVICE_SID.strip()
        )

    @property
    def twilio_sms_configured(self) -> bool:
        return bool(
            self.twilio_base_configured
            and (
                self.TWILIO_PHONE_NUMBER.strip()
                or self.TWILIO_MESSAGING_SERVICE_SID.strip()
            )
        )

    @property
    def twilio_configured(self) -> bool:
        selected = (self.OTP_PROVIDER or "twilio").strip().lower()
        if selected in ("twilio_sms", "twilio_messaging", "programmable_sms", "messaging"):
            return self.twilio_sms_configured
        return self.twilio_verify_configured

    @property
    def can_expose_dev_otp(self) -> bool:
        return (
            not self.is_production
            and self.OTP_PROVIDER.strip().lower() == "dev"
            and bool(self.OTP_EXPOSE_DEV_CODE)
        )

    @property
    def DATABASE_URL(self) -> str:
        return f"postgresql://{self.POSTGRES_USER}:{self.POSTGRES_PASSWORD}@{self.POSTGRES_SERVER}:{self.POSTGRES_PORT}/{self.POSTGRES_DB}"

    model_config = SettingsConfigDict(
        case_sensitive=True,
        env_file=str(ROOT_ENV_PATH),
        extra="ignore"
    )


settings = Settings()
