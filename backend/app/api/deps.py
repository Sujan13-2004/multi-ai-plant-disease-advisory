from typing import Optional, Dict, Any
from fastapi import Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer
from jose import jwt, JWTError
from backend.app.core.config import settings
from backend.app.schemas.token import TokenPayload
from backend.app.db.database import get_farmer_by_email

oauth2_scheme = OAuth2PasswordBearer(
    tokenUrl=f"{settings.API_V1_STR}/auth/login"
)


def get_current_user_email(token: str = Depends(oauth2_scheme)) -> str:
    """Validate JWT token and return current user's email."""
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Could not validate credentials",
        headers={"WWW-Authenticate": "Bearer"},
    )
    try:
        payload = jwt.decode(token, settings.SECRET_KEY, algorithms=[settings.ALGORITHM])
        email: Optional[str] = payload.get("sub")
        if email is None:
            raise credentials_exception
        return email
    except JWTError:
        raise credentials_exception


def get_current_farmer(email: str = Depends(get_current_user_email)) -> Dict[str, Any]:
    """Dependency to retrieve the authenticated farmer profile from database."""
    farmer = get_farmer_by_email(email)
    if not farmer:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Authenticated farmer profile not found",
            headers={"WWW-Authenticate": "Bearer"},
        )
    return farmer
