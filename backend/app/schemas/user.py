import re
from datetime import datetime
from typing import Optional, Any
from pydantic import BaseModel, EmailStr, ConfigDict, Field, field_validator, model_validator


class FarmerBase(BaseModel):
    email: EmailStr
    full_name: str = Field(..., min_length=2, max_length=100, description="Farmer's full name")
    mobile_number: str = Field(..., min_length=10, max_length=15, description="Farmer's 10-digit mobile contact number")
    preferred_language: str = Field(default="en", description="Preferred language: 'en' for English or 'kn' for Kannada")
    is_active: Optional[bool] = True

    @field_validator("full_name")
    @classmethod
    def validate_full_name(cls, v: str) -> str:
        cleaned = v.strip()
        if not cleaned:
            raise ValueError("Full name cannot be empty or only spaces.")
        return cleaned

    @field_validator("mobile_number")
    @classmethod
    def validate_mobile(cls, v: str) -> str:
        cleaned = re.sub(r"[\s\-\(\)]", "", v.strip())
        # Check standard 10-15 digit phone format (with optional + country code)
        if not re.match(r"^\+?[0-9]{10,15}$", cleaned):
            raise ValueError("Mobile number must contain between 10 and 15 digits.")
        return cleaned

    @field_validator("preferred_language")
    @classmethod
    def validate_language(cls, v: str) -> str:
        lang = v.strip().lower()
        if lang not in ["en", "kn"]:
            raise ValueError("Preferred language must be either 'en' (English) or 'kn' (Kannada).")
        return lang


class FarmerCreate(FarmerBase):
    password: str = Field(..., min_length=6, description="Account password (minimum 6 characters)")
    confirm_password: str = Field(..., min_length=6, description="Password confirmation")

    @model_validator(mode="after")
    def verify_passwords_match(self):
        if self.password != self.confirm_password:
            raise ValueError("Passwords do not match. Please re-enter identical passwords.")
        return self


# Backward-compatible User classes for existing tests
class UserBase(BaseModel):
    email: EmailStr
    full_name: Optional[str] = "Farmer"
    is_active: Optional[bool] = True


class UserCreate(UserBase):
    password: str
    mobile_number: Optional[str] = "9876543210"
    confirm_password: Optional[str] = None
    preferred_language: Optional[str] = "en"


class UserLogin(BaseModel):
    email: EmailStr
    password: str


class FarmerLogin(UserLogin):
    pass


class FarmerProfileResponse(BaseModel):
    id: int
    full_name: str
    email: EmailStr
    mobile_number: str
    preferred_language: str
    is_active: bool = True
    created_at: Optional[Any] = None

    model_config = ConfigDict(from_attributes=True)


class UserResponse(UserBase):
    id: int
    mobile_number: Optional[str] = "9876543210"
    preferred_language: Optional[str] = "en"
    created_at: Optional[Any] = None

    model_config = ConfigDict(from_attributes=True)


class FarmerAuthResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: FarmerProfileResponse
