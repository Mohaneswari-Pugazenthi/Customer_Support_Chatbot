"""
Knowledge base list/upload/rebuild endpoints.

Wraps the existing RAGPipeline.build_vector_database() as-is — does not
modify text_splitter.py or chroma_service.py. document_loader.py gained
PDF/DOCX readers alongside its original .txt/.md support so uploaded
files of any of those types get picked up automatically.
"""

from datetime import datetime, timezone
from pathlib import Path

from fastapi import APIRouter, Depends, File, HTTPException, UploadFile

from backend.auth import get_current_user, require_admin
from backend.services.document_loader import DocumentLoader
from backend.services.rag_pipeline import RAGPipeline

router = APIRouter(prefix="/knowledge-base", tags=["Knowledge Base"])

KNOWLEDGE_BASE_DIR = Path("data/knowledge_base")
ALLOWED_EXTENSIONS = {".txt", ".md", ".pdf", ".docx"}
MAX_UPLOAD_BYTES = 20 * 1024 * 1024  # 20 MB


@router.get("/")
def list_documents(user: dict = Depends(get_current_user)):
    """
    Customer-facing browse/search list. Reads and extracts every file
    under data/knowledge_base on each call (fine at prototype scale) using
    the same DocumentLoader the ingestion pipeline uses, so this list
    always matches what's actually stored on disk.
    """
    loader = DocumentLoader()
    documents = loader.load_documents()

    articles = []
    for doc in documents:
        file_path = KNOWLEDGE_BASE_DIR / doc["filename"]
        try:
            updated_at = datetime.fromtimestamp(
                file_path.stat().st_mtime, tz=timezone.utc
            ).isoformat()
        except OSError:
            updated_at = None

        stem = Path(doc["filename"]).stem.replace("_", " ").replace("-", " ")
        content = doc["content"].strip()
        preview = content[:600] + ("…" if len(content) > 600 else "")

        articles.append(
            {
                "id": doc["filename"],
                "title": stem.title(),
                "content": preview,
                "category": Path(doc["filename"]).suffix.lstrip(".").upper(),
                "updated_at": updated_at,
            }
        )

    return articles


@router.post("/upload")
async def upload_document(file: UploadFile = File(...), admin: dict = Depends(require_admin)):
    if not file.filename:
        raise HTTPException(status_code=400, detail="No filename provided.")

    extension = Path(file.filename).suffix.lower()
    if extension not in ALLOWED_EXTENSIONS:
        raise HTTPException(
            status_code=400,
            detail=(
                f"Unsupported file type '{extension}'. "
                f"Allowed types: {', '.join(sorted(ALLOWED_EXTENSIONS))}."
            ),
        )

    contents = await file.read()

    if not contents:
        raise HTTPException(status_code=400, detail="Uploaded file is empty.")

    if len(contents) > MAX_UPLOAD_BYTES:
        raise HTTPException(status_code=400, detail="File too large (20 MB max).")

    KNOWLEDGE_BASE_DIR.mkdir(parents=True, exist_ok=True)

    # Keep the original filename but guard against path traversal.
    safe_name = Path(file.filename).name
    destination = KNOWLEDGE_BASE_DIR / safe_name

    with open(destination, "wb") as f:
        f.write(contents)

    return {
        "success": True,
        "filename": safe_name,
        "message": "Document uploaded. Click 'Rebuild index' to make it searchable.",
    }


@router.post("/rebuild")
def rebuild_index(admin: dict = Depends(require_admin)):
    try:
        pipeline = RAGPipeline()
        pipeline.build_vector_database()
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to rebuild the index: {e}")

    return {"success": True, "message": "Knowledge base index rebuilt successfully."}

async def upload_document(file: UploadFile = File(...), admin: dict = Depends(require_admin)):
    if not file.filename:
        raise HTTPException(status_code=400, detail="No filename provided.")

    extension = Path(file.filename).suffix.lower()
    if extension not in ALLOWED_EXTENSIONS:
        raise HTTPException(
            status_code=400,
            detail=(
                f"Unsupported file type '{extension}'. "
                f"Allowed types: {', '.join(sorted(ALLOWED_EXTENSIONS))}."
            ),
        )

    contents = await file.read()

    if not contents:
        raise HTTPException(status_code=400, detail="Uploaded file is empty.")

    if len(contents) > MAX_UPLOAD_BYTES:
        raise HTTPException(status_code=400, detail="File too large (20 MB max).")

    KNOWLEDGE_BASE_DIR.mkdir(parents=True, exist_ok=True)

    # Keep the original filename but guard against path traversal.
    safe_name = Path(file.filename).name
    destination = KNOWLEDGE_BASE_DIR / safe_name

    with open(destination, "wb") as f:
        f.write(contents)

    return {
        "success": True,
        "filename": safe_name,
        "message": "Document uploaded. Click 'Rebuild index' to make it searchable.",
    }


@router.post("/rebuild")
def rebuild_index(admin: dict = Depends(require_admin)):
    try:
        pipeline = RAGPipeline()
        pipeline.build_vector_database()
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to rebuild the index: {e}")

    return {"success": True, "message": "Knowledge base index rebuilt successfully."}
