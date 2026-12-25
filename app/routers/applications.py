from fastapi import APIRouter, HTTPException, Depends, Query
from sqlalchemy.orm import Session
from sqlalchemy import select
from typing import Literal

from app.database import get_db
from app.models import Application
from app.schemas import ApplicationCreate, ApplicationUpdate

router = APIRouter(
    prefix="/applications",
    tags=["Applications"]
)

@router.get("")
def fetch_applications(status: str | None = None,
                       company: str | None = None,
                       sort_by: Literal["id", "company_name"] = "id",
                       order: Literal["asc", "desc"] = "desc",
                       page: int = Query(default=1, ge=1),
                       limit: int = Query(default=10, ge=1, le=100),
                       db: Session = Depends(get_db)):
    query = select(Application)
    
    # Filtering
    if status is not None:
        query = query.where(Application.status == status)
    
    # Searching
    if company:
        query = query.where(Application.company_name.ilike(f"%{company}%"))
    
    # Sorting
    sort_columns = {
        "id": Application.id,
        "company_name": Application.company_name
    }
    
    column = sort_columns[sort_by]
    
    if order == "asc":
        query = query.order_by(column.asc())
    else:
        query = query.order_by(column.desc())
        
    if sort_by != "id":
        query = query.order_by(Application.id.asc())
    
    # Pagination
    offset = (page-1) * limit
    
    query = query.offset(offset).limit(limit)
        
    applications = db.scalars(query).all()
    
    return applications
    
@router.get("/{application_id}")
def fetch_application_by_id(application_id: int, db: Session = Depends(get_db)):
    application = db.get(Application, application_id)
    
    if application is None:
        raise HTTPException(status_code=404, detail="Application not found")
    
    return application

@router.post("", status_code=201)
def create_application(application: ApplicationCreate, db: Session = Depends(get_db)):
    
    new_application = Application(
        company_name = application.company_name,
        role = application.role,
        stipend = application.stipend,
        application_date = application.application_date,
        status = application.status,
        job_link = str(application.job_link)
    )
    
    db.add(new_application)
    db.commit()
    db.refresh(new_application)
    
    return new_application

@router.put("/{application_id}")
def update_application(application_id: int, application: ApplicationCreate, db: Session = Depends(get_db)):
    existing_application = db.get(Application, application_id)
        
    if existing_application is None:
        raise HTTPException(status_code=404, detail="Application not found")
    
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
def delete_application(application_id: int, db: Session = Depends(get_db)):
    application = db.get(Application, application_id)
    
    if application is None: 
        raise HTTPException(status_code=404, detail="Application not found")
    
    db.delete(application)
    db.commit()
    
    return {"message": "Application deleted successfully"}
        
    

@router.patch("/{application_id}")
def update_application_partially(
    application_id: int,
    application: ApplicationUpdate,
    db: Session = Depends(get_db)
):
    existing_application = db.get(Application, application_id)

    if existing_application is None:
        raise HTTPException(status_code=404, detail="Application not found")

    update_data = application.model_dump(
        exclude_unset=True,
        exclude_none=True
    )

    for key, value in update_data.items():
        if key == "job_link":
            value = str(value)

        setattr(existing_application, key, value)

    db.commit()
    db.refresh(existing_application)

    return existing_application