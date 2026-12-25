import math
from typing import Literal

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy import case, func, select
from sqlalchemy.orm import Session

from app.auth import get_current_user
from app.database import get_db
from app.models import Application, User
from app.schemas import (
    ApplicationCreate,
    ApplicationSummary,
    ApplicationUpdate,
    PaginatedApplicationsResponse,
)

router = APIRouter(
    prefix="/applications",
    tags=["Applications"]
)


def get_user_application(
    application_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
) -> Application:

    query = select(Application).where(
        Application.id == application_id,
        Application.user_id == current_user.id
    )

    application = db.scalar(query)

    if application is None:
        raise HTTPException(
            status_code=404,
            detail="Application not found"
        )

    return application


@router.get("", response_model=PaginatedApplicationsResponse)
def fetch_applications(
    status: str | None = None,
    company: str | None = None,
    sort_by: Literal["id", "company_name"] = "id",
    order: Literal["asc", "desc"] = "desc",
    page: int = Query(default=1, ge=1),
    limit: int = Query(default=10, ge=1, le=100),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    # Summary counts across all applications belonging to the authenticated user
    summary_query = select(
        func.count(Application.id).label("total"),
        func.coalesce(
            func.sum(case((Application.status == "Applied", 1), else_=0)),
            0,
        ).label("applied"),
        func.coalesce(
            func.sum(case((Application.status == "Interview", 1), else_=0)),
            0,
        ).label("interview"),
        func.coalesce(
            func.sum(case((Application.status == "Offer", 1), else_=0)),
            0,
        ).label("offer"),
        func.coalesce(
            func.sum(case((Application.status == "Rejected", 1), else_=0)),
            0,
        ).label("rejected"),
    ).where(Application.user_id == current_user.id)

    summary_row = db.execute(summary_query).one()
    summary = ApplicationSummary(
        total=int(summary_row.total or 0),
        applied=int(summary_row.applied or 0),
        interview=int(summary_row.interview or 0),
        offer=int(summary_row.offer or 0),
        rejected=int(summary_row.rejected or 0),
    )

    # Filtering & Searching (strictly scoped to authenticated user)
    filters = [Application.user_id == current_user.id]

    if status is not None and status.strip():
        filters.append(Application.status == status.strip())

    if company is not None and company.strip():
        filters.append(Application.company_name.ilike(f"%{company.strip()}%"))

    total_query = (
        select(func.count(Application.id))
        .select_from(Application)
        .where(*filters)
    )
    total = int(db.scalar(total_query) or 0)
    total_pages = math.ceil(total / limit) if total > 0 else 0

    # Sorting
    sort_columns = {
        "id": Application.id,
        "company_name": Application.company_name,
    }
    column = sort_columns[sort_by]

    items_query = select(Application).where(*filters)

    if order == "asc":
        items_query = items_query.order_by(column.asc())
    else:
        items_query = items_query.order_by(column.desc())

    if sort_by != "id":
        items_query = items_query.order_by(Application.id.asc())

    # Pagination
    offset = (page - 1) * limit
    items_query = items_query.offset(offset).limit(limit)

    items = db.scalars(items_query).all()

    return PaginatedApplicationsResponse(
        items=items,
        total=total,
        page=page,
        limit=limit,
        total_pages=total_pages,
        summary=summary,
    )


@router.get("/{application_id}")
def fetch_application_by_id(
    application: Application = Depends(get_user_application)
):
    return application


@router.post("", status_code=201)
def create_application(
    application: ApplicationCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    new_application = Application(
        company_name=application.company_name,
        role=application.role,
        stipend=application.stipend,
        application_date=application.application_date,
        status=application.status,
        job_link=str(application.job_link),
        user_id=current_user.id
    )

    db.add(new_application)
    db.commit()
    db.refresh(new_application)

    return new_application


@router.put("/{application_id}")
def update_application(
    application: ApplicationCreate,
    existing_application: Application = Depends(get_user_application),
    db: Session = Depends(get_db)
):

    existing_application.company_name = application.company_name
    existing_application.role = application.role
    existing_application.stipend = application.stipend
    existing_application.application_date = application.application_date
    existing_application.status = application.status
    existing_application.job_link = str(application.job_link)

    db.commit()
    db.refresh(existing_application)

    return existing_application


@router.delete("/{application_id}")
def delete_application(
    application: Application = Depends(get_user_application),
    db: Session = Depends(get_db)
):

    db.delete(application)
    db.commit()

    return {"message": "Application deleted successfully"}


@router.patch("/{application_id}")
def update_application_partially(
    application: ApplicationUpdate,
    existing_application: Application = Depends(get_user_application),
    db: Session = Depends(get_db)
):

    update_data = application.model_dump(
        exclude_unset=True,
        exclude_none=True,
        include={
            "company_name",
            "role",
            "stipend",
            "application_date",
            "status",
            "job_link"
        }
    )

    for key, value in update_data.items():
        if key == "job_link":
            value = str(value)

        setattr(existing_application, key, value)

    db.commit()
    db.refresh(existing_application)

    return existing_application
