from datetime import date
from pydantic import BaseModel, HttpUrl


class ApplicationCreate(BaseModel):
    company_name: str
    role: str
    stipend: int
    application_date: date
    status: str
    job_link: HttpUrl


class ApplicationUpdate(BaseModel):
    company_name: str | None = None
    role: str | None = None
    stipend: int | None = None
    application_date: date | None = None
    status: str | None = None
    job_link: HttpUrl | None = None