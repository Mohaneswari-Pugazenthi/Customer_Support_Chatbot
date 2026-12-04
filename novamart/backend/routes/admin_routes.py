"""
Admin endpoints: user management, conversation monitoring, feedback
review, and analytics. All protected by require_admin.
"""

from fastapi import APIRouter, Depends

from backend.auth import require_admin
from backend.database import get_db
from backend.services.admin_service import AdminService
from backend.services.analytics_service import AnalyticsService

router = APIRouter(prefix="/admin", tags=["Admin"])


def _serialize_user(doc: dict) -> dict:
    return {
        "id": str(doc["_id"]),
        "name": doc.get("name"),
        "email": doc.get("email"),
        "role": doc.get("role", "customer"),
        "created_at": doc.get("created_at"),
    }


def _utc_iso(dt):
    """Mongo returns naive datetimes (always UTC here). Tag them so browsers
    convert to the viewer's local time instead of showing UTC as local."""
    if dt is None or not hasattr(dt, "isoformat"):
        return dt
    return dt.isoformat() + ("Z" if dt.tzinfo is None else "")


@router.get("/users")
async def list_users(admin: dict = Depends(require_admin)):
    service = AdminService(get_db())
    docs = await service.list_users()
    return [_serialize_user(d) for d in docs]


@router.get("/conversations")
async def list_conversations(admin: dict = Depends(require_admin)):
    service = AdminService(get_db())
    docs = await service.list_conversations()
    # Shaped to match the frontend `Conversation` type (+ user info). Raw Mongo
    # docs can't be returned directly because ObjectId isn't JSON-serializable.
    return [
        {
            "id": d.get("conversation_id") or str(d["_id"]),
            "user_id": d.get("user_id"),
            "user_name": d.get("user_name"),
            "title": d.get("title") or "Conversation",
            "updatedAt": _utc_iso(d.get("updated_at")),
            "messages": [
                {
                    "id": f"{d['_id']}-{i}",
                    "role": m.get("role"),
                    "content": m.get("content", ""),
                    "createdAt": _utc_iso(m.get("createdAt")),
                }
                for i, m in enumerate(d.get("messages", []))
            ],
        }
        for d in docs
    ]


@router.get("/feedback")
async def list_feedback(admin: dict = Depends(require_admin)):
    service = AdminService(get_db())
    docs = await service.list_feedback()
    users = await service.get_user_lookup()
    return [
        {
            "user_id": d.get("user_id"),
            "user_name": users.get(d.get("user_id"), {}).get("name"),
            "user_email": users.get(d.get("user_id"), {}).get("email"),
            "message_id": d.get("message_id"),
            "rating": d.get("rating"),
            "answer": d.get("answer"),
            "created_at": _utc_iso(d.get("created_at")),
        }
        for d in docs
    ]


@router.get("/analytics")
async def get_analytics(admin: dict = Depends(require_admin)):
    service = AnalyticsService(get_db())
    return await service.get_summary()


@router.get("/tickets")
async def list_all_tickets(admin: dict = Depends(require_admin)):
    service = AdminService(get_db())
    docs = await service.list_tickets()
    return [
        {
            "id": str(d["_id"]),
            "user_id": d.get("user_id"),
            "subject": d.get("subject"),
            "description": d.get("description"),
            "status": d.get("status", "open"),
            "created_at": d.get("created_at"),
            "updated_at": d.get("updated_at"),
        }
        for d in docs
    ]