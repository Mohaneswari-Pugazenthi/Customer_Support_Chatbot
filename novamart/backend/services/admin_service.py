"""
Admin business logic: user management, conversation oversight, and
feedback listing for the admin dashboards.
"""

from backend.database import (
    CONVERSATIONS_COLLECTION,
    FEEDBACK_COLLECTION,
    TICKETS_COLLECTION,
    USERS_COLLECTION,
)


class AdminService:
    def __init__(self, db):
        self.db = db

    async def list_users(self) -> list[dict]:
        cursor = self.db[USERS_COLLECTION].find().sort("created_at", -1)
        return [doc async for doc in cursor]

    async def list_conversations(self) -> list[dict]:
        # No server-side conversation store exists yet — chat history is
        # kept client-side per user (see frontend hooks/useConversations.ts).
        # This returns whatever has been persisted here, which today is
        # nothing; it's wired up so a future conversation-logging feature
        # needs no route changes.
        cursor = self.db[CONVERSATIONS_COLLECTION].find().sort("updated_at", -1)
        return [doc async for doc in cursor]

    async def list_feedback(self) -> list[dict]:
        cursor = self.db[FEEDBACK_COLLECTION].find().sort("created_at", -1)
        return [doc async for doc in cursor]

    async def list_tickets(self) -> list[dict]:
        cursor = self.db[TICKETS_COLLECTION].find().sort("created_at", -1)
        return [doc async for doc in cursor]

    async def get_user_lookup(self) -> dict[str, dict]:
        """Map str(user _id) -> {"name", "email"} for labelling admin lists."""
        cursor = self.db[USERS_COLLECTION].find({}, {"name": 1, "email": 1})
        return {
            str(doc["_id"]): {"name": doc.get("name"), "email": doc.get("email")}
            async for doc in cursor
        }
