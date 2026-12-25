from fastapi import FastAPI, HTTPException
from pydantic import BaseModel, HttpUrl
from datetime import date

app = FastAPI()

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

applications = [
    {
        "id": 1,
        "company_name": "Google",
        "role": "Software Engineering Intern",
        "stipend": 50000,
        "application_date": "2026-12-20",
        "status": "Applied",
        "job_link": "https://careers.google.com/"
    },
    {
        "id": 2,
        "company_name": "Microsoft",
        "role": "Backend Developer Intern",
        "stipend": 45000,
        "application_date": "2026-12-22",
        "status": "Interview Scheduled",
        "job_link": "https://careers.microsoft.com/"
    },
    {
        "id": 3,
        "company_name": "Amazon",
        "role": "Data Science Intern",
        "stipend": 40000,
        "application_date": "2026-12-23",
        "status": "Applied",
        "job_link": "https://www.amazon.jobs/"
    }
]


@app.get("/applications")
def fetch_applications():
    return applications
    
@app.get("/applications/{application_id}")
def fetch_application_by_id(id: int):
    for application in applications:
        if application["id"] == id:
            return application
        
    raise HTTPException(status_code=404, detail="Application not found")

@app.post("/applications", status_code=201)
def create_application(application: ApplicationCreate):
    new_id = 0
    
    for data in applications:
        new_id = max(new_id, data["id"])
    
    application_data = application.model_dump(mode="json")
    application_data["id"] = new_id+1
    
    applications.append(application_data)
    
    return application_data

@app.put("/applications/{application_id}")
def update_application(application_id: int, application: ApplicationCreate):
    for index, data in enumerate(applications):
        if(data["id"] == application_id):
            updated_data = application.model_dump(mode="json")
            updated_data["id"] = application_id
            
            applications[index] = updated_data
            
            return updated_data
        
    raise HTTPException(status_code=404, detail="Application not found")

@app.delete("/applications/{application_id}")
def delete_application(application_id: int):
    for index, data in enumerate(applications):
        if data["id"] == application_id:
            del applications[index]
            
            return {"message": "Application deleted successfully"}
        
    raise HTTPException(status_code=404, detail="Application not found")

@app.patch("/applications/{application_id}")
def update_application_partially(application_id: int, application: ApplicationUpdate):
    for data in applications:
        if(data["id"] == application_id):
            update_data = application.model_dump(exclude_unset=True, mode="json")
            data.update(update_data)
            
            return data
        
    raise HTTPException(status_code=404, detail="Application not found")