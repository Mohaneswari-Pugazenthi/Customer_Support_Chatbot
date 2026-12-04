"""
Support ticket business logic.
"""

from datetime import datetime, timezone

from bson import ObjectId
from bson.errors import InvalidId

from backend.database import TICKETS_COLLECTION


class TicketService:
    def __init__(self, db):
        self.db = db

    async def create_ticket(self, user_id: str, subject: str, description: str) -> dict:
        doc = {
            "user_id": user_id,
            "subject": subject,
            "description": description,
            "status": "open",
            "created_at": datetime.now(timezone.utc),
            "updated_at": datetime.now(timezone.utc),
        }
        result = await self.db[TICKETS_COLLECTION].insert_one(doc)
        doc["_id"] = result.inserted_id
        return doc

    async def list_tickets(self, user_id: str) -> list[dict]:
        cursor = self.db[TICKETS_COLLECTION].find({"user_id": user_id}).sort("created_at", -1)
        return [doc async for doc in cursor]

    async def list_all_tickets(self) -> list[dict]:
        cursor = self.db[TICKETS_COLLECTION].find().sort("created_at", -1)
        return [doc async for doc in cursor]

    async def update_status(self, ticket_id: str, status: str) -> dict | None:
        try:
            object_id = ObjectId(ticket_id)
        except InvalidId:
            return None

        await self.db[TICKETS_COLLECTION].update_one(
            {"_id": object_id},
            {"$set": {"status": status, "updated_at": datetime.now(timezone.utc)}},
        )
        return await self.db[TICKETS_COLLECTION].find_one({"_id": object_id})
