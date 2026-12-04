"""
Auth endpoints: signup, login, forgot-password, me.
Router is wired into main.py.
"""

from datetime import datetime, timezone

from fastapi import APIRouter, Depends, HTTPException, status

from backend.auth import (
    create_access_token,
    get_current_user,
    hash_password,
    verify_password,
)
from backend.database import USERS_COLLECTION, get_db
from backend.schemas import TokenResponse, UserLogin, UserOut, UserRole, UserSignup

router = APIRouter(prefix="/auth", tags=["Auth"])


def _serialize_user(user_doc: dict) -> UserOut:
    return UserOut(
        id=str(user_doc["_id"]),
        name=user_doc["name"],
        email=user_doc["email"],
        role=user_doc.get("role", UserRole.customer.value),
        created_at=user_doc["created_at"],
    )


@router.post("/signup", response_model=TokenResponse)
async def signup(payload: UserSignup):
    db = get_db()
    email = payload.email.lower()

    existing_user = await db[USERS_COLLECTION].find_one({"email": email})
    if existing_user:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="An account with this email already exists.",
        )

    user_doc = {
        "name": payload.name.strip(),
        "email": email,
        "hashed_password": hash_password(payload.password),
        # All self-service signups are customers. Admin accounts are
        # provisioned directly in the database.
        "role": UserRole.customer.value,
        "created_at": datetime.now(timezone.utc),
    }

    result = await db[USERS_COLLECTION].insert_one(user_doc)
    user_doc["_id"] = result.inserted_id

    token = create_access_token({"sub": str(user_doc["_id"]), "role": user_doc["role"]})

    return TokenResponse(access_token=token, user=_serialize_user(user_doc))


@router.post("/login", response_model=TokenResponse)
async def login(payload: UserLogin):
    db = get_db()
    user_doc = await db[USERS_COLLECTION].find_one({"email": payload.email.lower()})

    if not user_doc or not verify_password(payload.password, user_doc["hashed_password"]):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password.",
        )

    token = create_access_token(
        {"sub": str(user_doc["_id"]), "role": user_doc.get("role", UserRole.customer.value)}
    )

    return TokenResponse(access_token=token, user=_serialize_user(user_doc))


@router.post("/forgot-password")
async def forgot_password(email: str):
    # No email provider is wired up yet. Responding with a generic message
    # (rather than revealing whether the address is registered) either way.
    return {
        "message": "If an account exists for that email, password reset instructions have been sent."
    }


@router.get("/me", response_model=UserOut)
async def me(user: dict = Depends(get_current_user)):
    return _serialize_user(user)
