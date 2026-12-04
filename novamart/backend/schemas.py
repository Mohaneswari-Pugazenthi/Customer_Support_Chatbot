"""
Pydantic models for the new features (auth, tickets, feedback, analytics).

Kept separate from backend/models.py, which holds the ORIGINAL chat
request/response models and is left untouched.

Field sets finalized as each step (4, 8, 9, 10) is implemented.
"""

from datetime import datetime
from enum import Enum

from pydantic import BaseModel, EmailStr, Field


# ---------- Auth / Users ----------

class UserRole(str, Enum):
    customer = "customer"
    admin = "admin"


class UserSignup(BaseModel):
    name: str
    email: EmailStr
    password: str


class UserLogin(BaseModel):
    email: EmailStr
    password: str


class UserOut(BaseModel):
    id: str
    name: str
    email: EmailStr
    role: UserRole
    created_at: datetime


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserOut


# ---------- Support Tickets ----------

class TicketStatus(str, Enum):
    open = "open"
    in_progress = "in_progress"
    resolved = "resolved"
    closed = "closed"


class TicketCreate(BaseModel):
    subject: str
    description: str


class TicketOut(BaseModel):
    id: str
    user_id: str
    subject: str
    description: str
    status: TicketStatus
    created_at: datetime
    updated_at: datetime


class TicketStatusUpdate(BaseModel):
    status: TicketStatus


# ---------- Feedback ----------

class FeedbackCreate(BaseModel):
    message_id: str
    rating: str = Field(pattern="^(like|dislike)$")
    # Optional snippet of the rated answer, so admins can see what was rated.
    answer: str | None = Field(default=None, max_length=2000)


# ---------- Analytics ----------

class ChatEventOut(BaseModel):
    user_id: str
    response_time_ms: float
    resolved: bool
    timestamp: datetime
