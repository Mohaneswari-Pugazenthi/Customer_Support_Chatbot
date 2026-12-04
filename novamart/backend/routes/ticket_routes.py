"""
Support ticket CRUD endpoints.
"""

from fastapi import APIRouter, Depends, HTTPException

from backend.auth import get_current_user
from backend.database import get_db
from backend.schemas import TicketCreate, TicketOut, TicketStatusUpdate
from backend.services.ticket_service import TicketService

router = APIRouter(prefix="/tickets", tags=["Tickets"])


def _serialize(doc: dict) -> TicketOut:
    return TicketOut(
        id=str(doc["_id"]),
        user_id=doc["user_id"],
        subject=doc["subject"],
        description=doc["description"],
        status=doc["status"],
        created_at=doc["created_at"],
        updated_at=doc["updated_at"],
    )


@router.post("/", response_model=TicketOut)
async def create_ticket(payload: TicketCreate, user: dict = Depends(get_current_user)):
    if not payload.subject.strip() or not payload.description.strip():
        raise HTTPException(status_code=400, detail="Subject and description are required.")

    service = TicketService(get_db())
    doc = await service.create_ticket(
        user_id=str(user["_id"]),
        subject=payload.subject.strip(),
        description=payload.description.strip(),
    )
    return _serialize(doc)


@router.get("/", response_model=list[TicketOut])
async def list_tickets(user: dict = Depends(get_current_user)):
    service = TicketService(get_db())
    docs = await service.list_tickets(str(user["_id"]))
    return [_serialize(d) for d in docs]


@router.patch("/{ticket_id}", response_model=TicketOut)
async def update_ticket_status(
    ticket_id: str,
    payload: TicketStatusUpdate,
    user: dict = Depends(get_current_user),
):
    service = TicketService(get_db())
    doc = await service.update_status(ticket_id, payload.status)
    if not doc:
        raise HTTPException(status_code=404, detail="Ticket not found.")
    return _serialize(doc)
