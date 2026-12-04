from pydantic import BaseModel


class ChatRequest(BaseModel):
    message: str
    # Optional: lets the server group messages into a conversation so the
    # admin Live Chats page can show them. Older clients may omit it.
    conversation_id: str | None = None


class Source(BaseModel):
    title: str
    content: str


class ChatResponse(BaseModel):
    success: bool
    question: str
    answer: str
    sources: list[Source]