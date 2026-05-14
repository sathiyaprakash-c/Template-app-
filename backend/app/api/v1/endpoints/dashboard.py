from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app.db.session import get_db
from app.models.project import Project
from app.models.ticket import Ticket
from app.schemas.dashboard import DashboardSummary

router = APIRouter()

@router.get("/summary", response_model=DashboardSummary)
def dashboard_summary(db: Session = Depends(get_db)):
    return DashboardSummary(
        total_projects=db.query(Project).count(),
        active_projects=db.query(Project).filter(Project.status == "Active").count(),
        total_tickets=db.query(Ticket).count(),
        open_tickets=db.query(Ticket).filter(Ticket.status == "Open").count(),
        in_progress_tickets=db.query(Ticket).filter(Ticket.status == "In Progress").count(),
        testing_tickets=db.query(Ticket).filter(Ticket.status == "Testing").count(),
        resolved_tickets=db.query(Ticket).filter(Ticket.status == "Resolved").count(),
        critical_tickets=db.query(Ticket).filter(Ticket.priority == "Critical").count(),
    )
