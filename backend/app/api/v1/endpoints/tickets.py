from typing import List
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy import or_
from sqlalchemy.orm import Session, joinedload
from app.db.session import get_db
from app.models.project import Project
from app.models.ticket import Ticket
from app.schemas.ticket import TicketCreate, TicketOut, TicketStatusUpdate, TicketUpdate
from app.services.constants import TICKET_CATEGORIES, TICKET_PRIORITIES, TICKET_STATUSES

router = APIRouter()

def _validate_ticket_values(data: dict):
    if "status" in data and data["status"] not in TICKET_STATUSES:
        raise HTTPException(status_code=400, detail="Invalid ticket status")
    if "priority" in data and data["priority"] not in TICKET_PRIORITIES:
        raise HTTPException(status_code=400, detail="Invalid ticket priority")
    if "category" in data and data["category"] not in TICKET_CATEGORIES:
        raise HTTPException(status_code=400, detail="Invalid ticket category")

@router.post("", response_model=TicketOut)
def create_ticket(payload: TicketCreate, db: Session = Depends(get_db)):
    data = payload.model_dump()
    _validate_ticket_values(data)
    if not db.get(Project, payload.project_id):
        raise HTTPException(status_code=404, detail="Project not found")
    ticket = Ticket(**data)
    db.add(ticket)
    db.commit()
    db.refresh(ticket)
    return db.query(Ticket).options(joinedload(Ticket.project)).filter(Ticket.id == ticket.id).one()

@router.get("", response_model=List[TicketOut])
def list_tickets(
    q: str | None = Query(default=None),
    status: str | None = Query(default=None),
    priority: str | None = Query(default=None),
    project_id: int | None = Query(default=None),
    db: Session = Depends(get_db),
):
    query = db.query(Ticket).options(joinedload(Ticket.project))
    if q:
        search = f"%{q}%"
        query = query.filter(or_(Ticket.title.ilike(search), Ticket.description.ilike(search)))
    if status and status != "All":
        query = query.filter(Ticket.status == status)
    if priority and priority != "All":
        query = query.filter(Ticket.priority == priority)
    if project_id:
        query = query.filter(Ticket.project_id == project_id)
    return query.order_by(Ticket.created_at.desc()).all()

@router.get("/{ticket_id}", response_model=TicketOut)
def get_ticket(ticket_id: int, db: Session = Depends(get_db)):
    ticket = db.query(Ticket).options(joinedload(Ticket.project)).filter(Ticket.id == ticket_id).first()
    if not ticket:
        raise HTTPException(status_code=404, detail="Ticket not found")
    return ticket

@router.patch("/{ticket_id}", response_model=TicketOut)
def update_ticket(ticket_id: int, payload: TicketUpdate, db: Session = Depends(get_db)):
    ticket = db.get(Ticket, ticket_id)
    if not ticket:
        raise HTTPException(status_code=404, detail="Ticket not found")
    data = payload.model_dump(exclude_unset=True)
    _validate_ticket_values(data)
    if "project_id" in data and data["project_id"] and not db.get(Project, data["project_id"]):
        raise HTTPException(status_code=404, detail="Project not found")
    for key, value in data.items():
        setattr(ticket, key, value)
    db.commit()
    return db.query(Ticket).options(joinedload(Ticket.project)).filter(Ticket.id == ticket_id).one()

@router.patch("/{ticket_id}/status", response_model=TicketOut)
def update_ticket_status(ticket_id: int, payload: TicketStatusUpdate, db: Session = Depends(get_db)):
    if payload.status not in TICKET_STATUSES:
        raise HTTPException(status_code=400, detail="Invalid ticket status")
    ticket = db.get(Ticket, ticket_id)
    if not ticket:
        raise HTTPException(status_code=404, detail="Ticket not found")
    ticket.status = payload.status
    db.commit()
    return db.query(Ticket).options(joinedload(Ticket.project)).filter(Ticket.id == ticket_id).one()

@router.delete("/{ticket_id}")
def delete_ticket(ticket_id: int, db: Session = Depends(get_db)):
    ticket = db.get(Ticket, ticket_id)
    if not ticket:
        raise HTTPException(status_code=404, detail="Ticket not found")
    db.delete(ticket)
    db.commit()
    return {"message": "Ticket deleted"}
