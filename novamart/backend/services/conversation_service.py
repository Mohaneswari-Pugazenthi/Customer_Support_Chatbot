"""
Server-side conversation log used by the admin "Live Chats" page.

Called from the route layer (routes/chat.py) as a background task, the same
way AnalyticsService is — it is never imported into rag_service.py, so the
RAG code stays untouched.
"""

from datetime import datetime, timezone

from backend.database import CONVERSATIONS_COLLECTION


class ConversationService:
    def __init__(self, db):
        self.db = db

    async def log_exchange(
        self,
        conversation_id: str,
        user_id: str,
        user_name: str,
        question: str,
        answer: str,
    ):
        now = datetime.now(timezone.utc)
        await self.db[CONVERSATIONS_COLLECTION].update_one(
            {"conversation_id": conversation_id, "user_id": user_id},
            {
                "$push": {
                    "messages": {
                        "$each": [
                            {"role": "user", "content": question, "createdAt": now},
                            {"role": "assistant", "content": answer, "createdAt": now},
                        ]
                    }
                },
                "$set": {"updated_at": now, "user_name": user_name},
                "$setOnInsert": {
                    "conversation_id": conversation_id,
                    "user_id": user_id,
                    "title": question.strip()[:48] or "New conversation",
                    "created_at": now,
                },
            },
            upsert=True,
        )
