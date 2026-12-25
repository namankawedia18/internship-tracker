from fastapi import FastAPI, Depends

from app.database import Base, engine
from app.routers import applications
from app.auth import get_current_user_id, get_current_user
from app.models import User

app = FastAPI()

Base.metadata.create_all(bind=engine)

app.include_router(applications.router)


@app.get("/")
def greet():
    return {"message": "Welcome to Internship Application Tracker"}


@app.get("/test-auth")
def test_auth(
    current_user: User = Depends(get_current_user)
):
    return {
        "id": current_user.id,
        "name": current_user.name,
        "email": current_user.email
    }