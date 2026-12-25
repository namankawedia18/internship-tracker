from datetime import date
from pydantic import BaseModel, ConfigDict, HttpUrl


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


class ApplicationResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    company_name: str
    role: str
    stipend: int
    application_date: date
    status: str
    job_link: str


class ApplicationSummary(BaseModel):
    total: int
    applied: int
    interview: int
    offer: int
    rejected: int


class PaginatedApplicationsResponse(BaseModel):
    items: list[ApplicationResponse]
    total: int
    page: int
    limit: int
    total_pages: int
    summary: ApplicationSummary
