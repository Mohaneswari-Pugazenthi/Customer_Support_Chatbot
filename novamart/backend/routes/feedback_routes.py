"""
Message feedback (like/dislike) endpoint.
"""

from datetime import datetime, timezone

from fastapi import APIRouter, Depends

from backend.auth import get_current_user
from backend.database import FEEDBACK_COLLECTION, get_db
from backend.schemas import FeedbackCreate

router = APIRouter(prefix="/feedback", tags=["Feedback"])


@router.post("/")
async def submit_feedback(payload: FeedbackCreate, user: dict = Depends(get_current_user)):
    db = get_db()
    await db[FEEDBACK_COLLECTION].insert_one(
        {
            "user_id": str(user["_id"]),
            "message_id": payload.message_id,
            "rating": payload.rating,
            "answer": (payload.answer or "")[:500] or None,
            "created_at": datetime.now(timezone.utc),
        }
    )
    return {"success": True}
