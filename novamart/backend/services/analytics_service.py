"""
Logs chat events (response time, resolution) for the admin analytics
dashboard. Called from the route layer as a thin wrapper AROUND
rag.ask() — never imported into rag_service.py itself, so the existing
RAG code stays untouched.
"""

from datetime import datetime, timezone

from backend.database import CHAT_EVENTS_COLLECTION, TICKETS_COLLECTION, USERS_COLLECTION


class AnalyticsService:
    def __init__(self, db):
        self.db = db

    async def log_chat_event(self, user_id: str, response_time_ms: float, resolved: bool):
        await self.db[CHAT_EVENTS_COLLECTION].insert_one(
            {
                "user_id": user_id,
                "response_time_ms": response_time_ms,
                "resolved": resolved,
                "timestamp": datetime.now(timezone.utc),
            }
        )

    async def get_summary(self) -> dict:
        events = [e async for e in self.db[CHAT_EVENTS_COLLECTION].find()]
        total_conversations = len(events)
        total_users = await self.db[USERS_COLLECTION].count_documents({})

        avg_response_time_ms = (
            sum(e["response_time_ms"] for e in events) / total_conversations
            if total_conversations
            else 0
        )
        resolved_count = sum(1 for e in events if e.get("resolved"))
        resolution_rate = (resolved_count / total_conversations) if total_conversations else 0

        by_date: dict[str, int] = {}
        for e in events:
            day = e["timestamp"].strftime("%Y-%m-%d")
            by_date[day] = by_date.get(day, 0) + 1
        conversations_over_time = [{"date": d, "count": c} for d, c in sorted(by_date.items())]

        status_counts: dict[str, int] = {}
        async for t in self.db[TICKETS_COLLECTION].find():
            status = t.get("status", "open")
            status_counts[status] = status_counts.get(status, 0) + 1
        tickets_by_status = [{"status": s, "count": c} for s, c in status_counts.items()]

        return {
            "total_conversations": total_conversations,
            "total_users": total_users,
            "avg_response_time_ms": round(avg_response_time_ms, 1),
            "resolution_rate": round(resolution_rate, 3),
            "conversations_over_time": conversations_over_time,
            "tickets_by_status": tickets_by_status,
        }
