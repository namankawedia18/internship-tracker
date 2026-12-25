from fastapi import Request, HTTPException
from clerk_backend_api import AuthenticateRequestOptions
from app.clerk_config import clerk_client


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