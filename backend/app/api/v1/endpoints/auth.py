"""
Authentication & Farmer Management API Endpoints (PRJ-17).
Provides:
1. POST /register: Farmer registration with full validation and duplicate email prevention.
2. POST /login: Farmer authentication returning signed JWT token and user profile.
3. GET  /me: Protected endpoint returning the authenticated farmer's profile.
4. POST /logout: Secure logout endpoint.
"""

from datetime import timedelta
from typing import Dict, Any, Union
from fastapi import APIRouter, Depends, HTTPException, status

from backend.app.schemas.user import (
    FarmerCreate,
    UserCreate,
    FarmerLogin,
    UserLogin,
    FarmerProfileResponse,
    FarmerAuthResponse,
)
from backend.app.core.security import create_access_token, get_password_hash, verify_password
from backend.app.core.config import settings
from backend.app.api.deps import get_current_farmer
from backend.app.db.database import get_farmer_by_email, create_farmer

router = APIRouter()


@router.post(
    "/register",
    response_model=FarmerProfileResponse,
    status_code=status.HTTP_201_CREATED,
    summary="Register a new farmer account"
)
def register(farmer_in: FarmerCreate):
    """
    Registers a new farmer account with:
    - Full name
    - Email address (unique)
    - Mobile number (10-15 digits)
    - Password & Confirm Password (verified and bcrypt hashed)
    - Preferred language ('en' for English or 'kn' for Kannada)
    """
    existing_farmer = get_farmer_by_email(farmer_in.email)
    if existing_farmer:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="A farmer account with this email address already exists in the system.",
        )

    # Hash password securely using bcrypt
    hashed_pwd = get_password_hash(farmer_in.password)

    # Persist in database
    created = create_farmer(
        full_name=farmer_in.full_name,
        email=farmer_in.email,
        mobile_number=farmer_in.mobile_number,
        hashed_password=hashed_pwd,
        preferred_language=farmer_in.preferred_language,
    )

    return FarmerProfileResponse(
        id=created["id"],
        full_name=created["full_name"],
        email=created["email"],
        mobile_number=created["mobile_number"],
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
