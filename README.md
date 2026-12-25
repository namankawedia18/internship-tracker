<div align="center">

# ApplyFlow · Internship Application Tracker

Track internship applications from first submission to interview or offer, with job links, dates and monthly stipends in one place.

<p>
  <img src="https://img.shields.io/badge/Python-3776AB?style=flat-square&logo=python&logoColor=white" alt="Python" />
  <img src="https://img.shields.io/badge/FastAPI-009688?style=flat-square&logo=fastapi&logoColor=white" alt="FastAPI" />
  <img src="https://img.shields.io/badge/React-61DAFB?style=flat-square&logo=react&logoColor=black" alt="React" />
  <img src="https://img.shields.io/badge/MySQL-4479A1?style=flat-square&logo=mysql&logoColor=white" alt="MySQL" />
  <img src="https://img.shields.io/badge/SQLAlchemy-D71F00?style=flat-square&logo=sqlalchemy&logoColor=white" alt="SQLAlchemy" />
  <img src="https://img.shields.io/badge/Tailwind_CSS-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white" alt="Tailwind CSS" />
  <img src="https://img.shields.io/badge/Vite-646CFF?style=flat-square&logo=vite&logoColor=white" alt="Vite" />
  <img src="https://img.shields.io/badge/Clerk-6C47FF?style=flat-square&logo=clerk&logoColor=white" alt="Clerk" />
</p>

[Local setup](#local-setup) · [Architecture](#architecture) · [API reference](#api-reference) · [Testing](#testing) · [Author](#author)

</div>

<!-- ![ApplyFlow dashboard showing status totals and application records](docs/screenshots/dashboard.png) -->

## How it works

Sign in with Google through Clerk and add a role from any job board. Edit the application as its status changes, reopen the original listing or remove an entry after confirmation.

- **Find an application.** Search by part of a company name, filter by status and sort by company or entry ID. The dashboard uses a table on desktop and cards on mobile.
- **See overall progress.** Five summary cards show your total applications and counts for Applied, Interview, Offer and Rejected. Searching for one company changes the results while keeping your account totals visible.
- **Keep records private.** FastAPI checks ownership when reading, editing and deleting records. It assigns new applications to the signed-in user.


![Landing page](docs/screenshots/landing-page.png)
![Google sign-in](docs/screenshots/sign-in-page.png)
![Add an application](docs/screenshots/add-application-modal.png)


## Technology stack

| Layer | Tools |
| --- | --- |
| Interface | React, React Router, Vite, Tailwind CSS, Lucide React |
| API | Python, FastAPI, Pydantic, Uvicorn |
| Data | MySQL, SQLAlchemy, PyMySQL |
| Authentication | Clerk React SDK and Clerk Python SDK |
| Requests | Fetch API and AbortController |

## Local setup

Use Python 3.11, Node.js 22.12+ on the 22.x line or a newer compatible LTS release, npm, MySQL 8 and a Clerk development application.

### 1. Install the backend

```sh
git clone https://github.com/namankawedia18/internship-tracker.git
cd internship-tracker
```

**Windows PowerShell**

```powershell
python -m venv venv
.\venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
```

**macOS or Linux**

```bash
python3 -m venv venv
source venv/bin/activate
python -m pip install -r requirements.txt
```

### 2. Configure MySQL and Clerk

Run this in MySQL with an account that can create databases.

```sql
CREATE DATABASE IF NOT EXISTS applyflow;
```

Use a MySQL account with permission to create tables and read and write data in `applyflow`. On startup, SQLAlchemy creates missing tables. It does not migrate existing tables.

In the [Clerk dashboard](https://dashboard.clerk.com/), select the development instance, enable Google under **SSO connections** and open **API keys**. Use keys from the same instance for both services.

Create `.env` in the repository root. Replace the placeholders with your local values.

```dotenv
DB_USER=your_mysql_user
DB_PASSWORD=your_mysql_password
DB_HOST=127.0.0.1
DB_PORT=3306
DB_NAME=applyflow
CLERK_SECRET_KEY=sk_test_replace_me
```

Create `frontend/.env` using `frontend/.env.example` as a template.

```dotenv
VITE_CLERK_PUBLISHABLE_KEY=pk_test_replace_me
VITE_API_BASE_URL=http://127.0.0.1:8000
```

Keep both local environment files out of Git. Anything prefixed with `VITE_` can be read in the browser. Keep the Clerk secret key and database credentials on the server.

### 3. Start both services

In the first terminal, run FastAPI from the repository root with the virtual environment active.

```sh
python -m uvicorn app.main:app --reload
```

In a second terminal, start from the repository root.

```sh
cd frontend
npm install
npm run dev -- --port 5173 --strictPort
```

Open [ApplyFlow](http://localhost:5173) and sign in. Use the exact origin `http://localhost:5173` because both the CORS configuration and Clerk token checks expect it. The [API documentation](http://127.0.0.1:8000/docs) lists the endpoints and request schemas.

## Architecture

```mermaid
flowchart TD
    A["React dashboard"] <-->|"Google sign-in and session"| B["Clerk"]
    A -->|"Bearer token and request"| C["FastAPI"]
    C -->|"First sign-in profile lookup"| B
    C --> D["SQLAlchemy"]
    D --> E[("MySQL")]
```

<details>
<summary>Authentication and record ownership</summary>

```mermaid
sequenceDiagram
    participant R as React
    participant C as Clerk
    participant A as FastAPI
    participant D as MySQL
    R->>C: Request current session token
    C-->>R: Signed JWT
    R->>A: GET /applications with bearer token
    A->>A: Verify session and read subject
    A->>D: Find user by clerk_id
    alt First authenticated request
        A->>C: Fetch user profile
        C-->>A: Profile and email verification status
        A->>A: Require a verified primary email
        A->>D: Create local user
    end
    A->>D: Fetch records and counts for local user ID
    D-->>A: Page and totals
    A-->>R: JSON response
```

FastAPI dependencies resolve the current user and check ownership. A missing or invalid session returns `401`. A record outside the user's account returns the same `404` as a missing record.

</details>

<details>
<summary>Database design</summary>

```mermaid
erDiagram
    users ||--o{ applications : owns

    users {
        int id PK
        string name
        string email UK
        string clerk_id UK
    }

    applications {
        int id PK
        string company_name
        string role
        int stipend
        date application_date
        string status
        string job_link
        int user_id FK
    }
```

The unique `users.clerk_id` maps a Clerk account to a local user. Each new application stores the local `users.id` in `applications.user_id`.

</details>

### Project structure

| Path | Responsibility |
| --- | --- |
| `app/main.py` | FastAPI entry point, CORS and route registration |
| `app/auth.py`, `app/clerk_config.py` | Session verification and local user lookup |
| `app/database.py`, `app/models.py`, `app/schemas.py` | Database sessions, tables and validation |
| `app/routers/applications.py` | Application endpoints, ownership checks and SQL queries |
| `frontend/src/pages/`, `frontend/src/components/` | Screens, forms, table and mobile cards |
| `frontend/src/hooks/`, `frontend/src/services/` | Authenticated requests and API error handling |

## API reference

All `/applications` endpoints and `/test-auth` require a valid Clerk session JWT in the `Authorization: Bearer <token>` header.

| HTTP Method | Endpoint | Description | Authentication Required |
| :--- | :--- | :--- | :--- |
| `GET` | `/` | Service welcome check | No |
| `GET` | `/test-auth` | Returns authenticated user's MySQL `id`, `name`, and `email` | Yes |
| `GET` | `/applications` | Fetch paginated, filtered, sorted applications + dataset summary | Yes |
| `GET` | `/applications/{application_id}` | Fetch a single application owned by the user | Yes |
| `POST` | `/applications` | Create a new internship application (`201 Created`) | Yes |
| `PUT` | `/applications/{application_id}` | Replace the editable fields of an application | Yes |
| `PATCH` | `/applications/{application_id}` | Partially update one or more fields of an application | Yes |
| `DELETE` | `/applications/{application_id}` | Delete an application owned by the user | Yes |

### List parameters

| Parameter | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| `company` | `string \| null` | `null` | Case-insensitive partial match against `company_name` |
| `status` | `string \| null` | `null` | Exact match filter (`Applied`, `Interview`, `Offer`, `Rejected`) |
| `sort_by` | `"id" \| "company_name"` | `"id"` | Primary sort column (`id` used as secondary sort when sorting by `company_name`) |
| `order` | `"asc" \| "desc"` | `"desc"` | Sort direction |
| `page` | `integer (>= 1)` | `1` | 1-based page number |
| `limit` | `integer (1–100)` | `10` | Number of records per page |

### Example request

```http
GET /applications?company=razor&status=Interview&sort_by=company_name&order=asc&page=1&limit=5 HTTP/1.1
Host: 127.0.0.1:8000
Authorization: Bearer <clerk_session_jwt>
```

<details>
<summary>Example response (<code>PaginatedApplicationsResponse</code>)</summary>

```json
{
  "items": [
    {
      "id": 14,
      "company_name": "Razorpay",
      "role": "Software Engineering Intern (Backend)",
      "stipend": 50000,
      "application_date": "2026-12-18",
      "status": "Interview",
      "job_link": "https://razorpay.com/jobs/"
    }
  ],
  "total": 1,
  "page": 1,
  "limit": 5,
  "total_pages": 1,
  "summary": {
    "total": 25,
    "applied": 12,
    "interview": 5,
    "offer": 3,
    "rejected": 5
  }
}
```

</details>

### How the dashboard uses the response

In this example, the search matches **one** interview at Razorpay. The user has **25** applications overall, including **five** interviews.

- `total` counts matching records before pagination. `total_pages` is zero when there are no matches.
- `summary` covers all of the user's applications. MySQL calculates per-status counts with conditional aggregation.
- `items` contains only the requested page. Sorting by company uses the application ID to break ties.
- React waits 300 ms after typing stops before searching and cancels stale requests with `AbortController`.

## Testing

Run the Python syntax check from the repository root with the virtual environment active, then lint and build the frontend.

```sh
python -m compileall -q app
cd frontend
npm run lint
npm run build
```

For an end-to-end check with MySQL and Clerk, use two development accounts.

1. Open `/dashboard` while signed out and confirm the redirect to sign-in.
2. Sign in and create six applications across several statuses. Refresh and confirm the records persist.
3. Select five rows per page. Search for a company on page two, then filter and sort. The table should update while the summary stays constant.
4. Clear the filters, change one status and verify both affected counts. Delete the last record on page two and check that the dashboard returns to page one.
5. Switch accounts and verify that each dashboard shows only its own applications and totals.

## Author

**Naman Kawedia** · [GitHub](https://github.com/namankawedia18)  
B.Tech in Computer Science and Engineering (AI & ML) · Vishwakarma Institute of Technology, Pune
<!-- Add a verified LinkedIn profile here when available. -->
