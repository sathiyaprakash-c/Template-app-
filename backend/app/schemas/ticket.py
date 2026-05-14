from datetime import date, datetime
from pydantic import BaseModel, ConfigDict, Field
from app.schemas.project import ProjectOut

class TicketBase(BaseModel):
    title: str = Field(min_length=1, max_length=180)
    description: str = Field(min_length=1)
    priority: str = "Medium"
    status: str = "Open"
    category: str = "Bug"
    due_date: date | None = None
    project_id: int

class TicketCreate(TicketBase):
    pass

class TicketUpdate(BaseModel):
    title: str | None = Field(default=None, min_length=1, max_length=180)
    description: str | None = Field(default=None, min_length=1)
    priority: str | None = None
    status: str | None = None
    category: str | None = None
    due_date: date | None = None
    project_id: int | None = None

class TicketStatusUpdate(BaseModel):
    status: str

class TicketOut(TicketBase):
    model_config = ConfigDict(from_attributes=True)
    id: int
    created_at: datetime
    updated_at: datetime | None = None
    project: ProjectOut
