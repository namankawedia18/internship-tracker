from fastapi import Request, HTTPException, Depends
from clerk_backend_api import AuthenticateRequestOptions
from app.clerk_config import clerk_client
from sqlalchemy import select
from sqlalchemy.orm import Session
from sqlalchemy.exc import IntegrityError

from app.database import get_db
from app.models import User


def get_current_user_id(request: Request) -> str:

    request_state = clerk_client.authenticate_request(
        request,
        AuthenticateRequestOptions(
            authorized_parties=["http://localhost:5173"],
            accepts_token=["session_token"]
        )
    )

    if not request_state.is_signed_in:
        raise HTTPException(
            status_code=401,
            detail="Unauthorized"
        )

    return request_state.payload["sub"]

def get_current_user(
    clerk_id: str = Depends(get_current_user_id),
    db: Session = Depends(get_db)
) -> User:

    # Search for existing user
    query = select(User).where(User.clerk_id == clerk_id)
    user = db.scalar(query)

    if user:
        return user

    # Fetch user details from Clerk
    clerk_user = clerk_client.users.get(user_id=clerk_id)

    # Find primary email
    primary_email = next(
        (
            email for email in clerk_user.email_addresses
            if email.id == clerk_user.primary_email_address_id
        ),
        None
    )

    # Verify email
    if (
        not primary_email
        or not primary_email.verification
        or primary_email.verification.status != "verified"
    ):
        raise HTTPException(
            status_code=403,
            detail="Verified email required"
        )

    # Create new user
    user = User(
        clerk_id=clerk_id,
        name=clerk_user.first_name,
        email=primary_email.email_address
    )

    db.add(user)

    try:
        db.commit()
    except IntegrityError:
        db.rollback()

        existing_user = db.scalar(query)

        if existing_user:
            return existing_user

        raise HTTPException(
            status_code=409,
            detail="Unable to create user due to a conflict"
        )

    db.refresh(user)

    return user