from fastapi import FastAPI

from app.database import Base, engine
from app.routers import applications

app = FastAPI()

Base.metadata.create_all(bind=engine)

app.include_router(applications.router)


@app.get("/")
def greet():
    return {"message": "Welcome to Internship Application Tracker"}

from fastapi import Depends
from app.auth import get_current_user_id


@app.get("/test-auth")
def test_auth(
    clerk_id: str = Depends(get_current_user_id)
):
    return {"clerk_id": clerk_id}