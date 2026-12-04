import time

from fastapi import APIRouter, BackgroundTasks, Depends, HTTPException

from backend.auth import get_current_user
from backend.database import get_db
from backend.models import ChatRequest, ChatResponse, Source
from backend.services.analytics_service import AnalyticsService
from backend.services.conversation_service import ConversationService
from backend.services.rag_service import RAGService

router = APIRouter(tags=["Chat"])

# Single RAG instance for the application
rag = RAGService()


@router.post("/chat", response_model=ChatResponse)
def chat(
    request: ChatRequest,
    background_tasks: BackgroundTasks,
    user: dict = Depends(get_current_user),
):
    """
    Chat endpoint for NovaMart AI Customer Support.
    """

    start = time.perf_counter()
    response = rag.ask(request.message)
    elapsed_ms = (time.perf_counter() - start) * 1000

    if not response["success"]:
        raise HTTPException(
            status_code=500,
            detail=response["answer"]
        )

    # Logged in the background (after the response is sent) so a slow or
    # failed analytics write never delays or breaks the chat reply itself.
    analytics = AnalyticsService(get_db())
    background_tasks.add_task(
        analytics.log_chat_event,
        user_id=str(user["_id"]),
        response_time_ms=elapsed_ms,
        resolved=bool(response["sources"]),
    )

    # Feeds the admin Live Chats page. Skipped if the client didn't send an id.
    if request.conversation_id:
        background_tasks.add_task(
            ConversationService(get_db()).log_exchange,
            conversation_id=request.conversation_id,
            user_id=str(user["_id"]),
            user_name=user.get("name") or user.get("email") or "Unknown",
            question=request.message,
            answer=response["answer"],
        )

    return ChatResponse(
        success=True,
        question=response["question"],
        answer=response["answer"],
        sources=[
            Source(
                title=source["title"],
                content=source["content"]
            )
            for source in response["sources"]
        ]
    )


@router.post("/clear-memory")
def clear_memory():
    """
    Clear the current conversation history.
    """

    rag.clear_memory()

    return {
        "success": True,
        "message": "Conversation history cleared successfully."
    }
