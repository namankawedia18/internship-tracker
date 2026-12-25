import os
from dotenv import load_dotenv
from clerk_backend_api import Clerk

load_dotenv()

clerk_client = Clerk(
    bearer_auth=os.environ["CLERK_SECRET_KEY"]
)