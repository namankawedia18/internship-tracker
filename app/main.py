from fastapi import FastAPI

from app.database import Base, engine
from app.routers import applications

app = FastAPI()

Base.metadata.create_all(bind=engine)

app.include_router(applications.router)


@app.get("/")
def greet():
    return {"message": "Welcome to Internship Application Tracker"}