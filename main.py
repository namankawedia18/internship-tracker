from fastapi import FastAPI, HTTPException, Depends
from pydantic import BaseModel, HttpUrl
from datetime import date
from database import Base, engine, get_db
from models import Application
from sqlalchemy.orm import Session
from sqlalchemy import select

app = FastAPI()
Base.metadata.create_all(bind=engine)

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

@app.get("/")
def greet():
    return {"message": "Welcome to Internship Application Tracker"}

@app.get("/applications")
def fetch_applications(db: Session = Depends(get_db)):
    applications = db.scalars(select(Application)).all()
    
    return applications
    
@app.get("/applications/{application_id}")
def fetch_application_by_id(application_id: int, db: Session = Depends(get_db)):
    application = db.get(Application, application_id)
    
    if application is None:
        raise HTTPException(status_code=404, detail="Application not found")
    
    return application

@app.post("/applications", status_code=201)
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

@app.put("/applications/{application_id}")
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
    

@app.delete("/applications/{application_id}")
def delete_application(application_id: int, db: Session = Depends(get_db)):
    application = db.get(Application, application_id)
    
    if application is None: 
        raise HTTPException(status_code=404, detail="Application not found")
    
    db.delete(application)
    db.commit()
    
    return {"message": "Application deleted successfully"}
        
    

@app.patch("/applications/{application_id}")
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