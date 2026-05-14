from pydantic import BaseModel

class DashboardSummary(BaseModel):
    total_projects: int
    active_projects: int
    total_tickets: int
    open_tickets: int
    in_progress_tickets: int
    testing_tickets: int
    resolved_tickets: int
    critical_tickets: int
