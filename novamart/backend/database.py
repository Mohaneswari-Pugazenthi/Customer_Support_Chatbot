"""
MongoDB connection layer with automatic in-memory fallback.
"""

from motor.motor_asyncio import AsyncIOMotorClient

from backend.config import MONGO_URI, MONGO_DB_NAME, USE_MOCK_DB


class Database:
    """Holds the Mongo client + database handle for the app lifetime."""

    client = None
    db = None
    is_mock: bool = False


database = Database()


async def _seed_initial_data(db):
    """Seed initial admin and demo customer if not present."""
    from datetime import datetime, timezone
    from passlib.context import CryptContext

    pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
    users_col = db[USERS_COLLECTION]

    # Seed Admin
    existing_admin = await users_col.find_one({"email": "admin@novamart.com"})
    if not existing_admin:
        await users_col.insert_one(
            {
                "name": "NovaMart Admin",
                "email": "admin@novamart.com",
                "hashed_password": pwd_context.hash("admin123"),
                "role": "admin",
                "created_at": datetime.now(timezone.utc),
            }
        )
        print("[DATABASE] Seeded default admin: admin@novamart.com (password: admin123)")

    # Seed Demo Customer
    existing_demo = await users_col.find_one({"email": "demo@novamart.com"})
    if not existing_demo:
        await users_col.insert_one(
            {
                "name": "Demo Customer",
                "email": "demo@novamart.com",
                "hashed_password": pwd_context.hash("demo123"),
                "role": "customer",
                "created_at": datetime.now(timezone.utc),
            }
        )
        print("[DATABASE] Seeded default customer: demo@novamart.com (password: demo123)")


async def connect_to_mongo():
    if USE_MOCK_DB or not MONGO_URI:
        print("[DATABASE] Using in-memory MongoDB (mongomock)...")
        from mongomock_motor import AsyncMongoMockClient

        database.client = AsyncMongoMockClient()
        database.db = database.client[MONGO_DB_NAME]
        database.is_mock = True
        await _seed_initial_data(database.db)
        print("[DATABASE] In-memory database initialized and ready.")
        return

    try:
        # Test connection with a 3-second timeout
        temp_client = AsyncIOMotorClient(MONGO_URI, serverSelectionTimeoutMS=3000)
        await temp_client.admin.command("ping")
        database.client = temp_client
        database.db = database.client[MONGO_DB_NAME]
        database.is_mock = False
        print("[DATABASE] Connected to MongoDB Atlas successfully.")
        # Idempotent: only creates the admin/demo users if they don't exist yet.
        await _seed_initial_data(database.db)
    except Exception as exc:
        print(f"[DATABASE] Remote MongoDB connection failed: {exc}")
        print("[DATABASE] Falling back to in-memory MongoDB (mongomock-motor)...")
        from mongomock_motor import AsyncMongoMockClient

        database.client = AsyncMongoMockClient()
        database.db = database.client[MONGO_DB_NAME]
        database.is_mock = True
        await _seed_initial_data(database.db)
        print("[DATABASE] In-memory database initialized and ready.")


async def close_mongo_connection():
    if database.client:
        database.client.close()


def get_db():
    """FastAPI dependency — yields the active database handle."""
    return database.db


# Collection name constants (kept in one place to avoid typos across services)
USERS_COLLECTION = "users"
TICKETS_COLLECTION = "tickets"
FEEDBACK_COLLECTION = "feedback"
CHAT_EVENTS_COLLECTION = "chat_events"
CONVERSATIONS_COLLECTION = "conversations"