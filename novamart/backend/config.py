import os
from pathlib import Path
from dotenv import load_dotenv

BASE_DIR = Path(__file__).resolve().parent
load_dotenv(BASE_DIR / ".env", override=True)

GOOGLE_API_KEY = (os.getenv("GOOGLE_API_KEY") or "").strip()

CHUNK_SIZE = 500
CHUNK_OVERLAP = 100
TOP_K = 3

EMBEDDING_MODEL = "all-MiniLM-L6-v2"

CHROMA_DB_PATH = "chroma_db"
COLLECTION_NAME = "novamart_knowledge"

GEMINI_MODEL = "gemini-3.5-flash-lite"

MONGO_URI = os.getenv("MONGO_URI")
MONGO_DB_NAME = os.getenv("MONGO_DB_NAME", "novamart_support")
USE_MOCK_DB = os.getenv("USE_MOCK_DB", "true").lower() in ("true", "1", "yes")

JWT_SECRET = os.getenv("JWT_SECRET")
JWT_ALGORITHM = "HS256"
JWT_EXPIRE_MINUTES = int(os.getenv("JWT_EXPIRE_MINUTES", "60"))