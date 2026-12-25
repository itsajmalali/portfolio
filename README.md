# AI/ML Portfolio CMS

A database-driven full-stack portfolio with a public React website and a private FastAPI Admin CMS.

## Technology stack

- Frontend: React, TypeScript, Vite, Tailwind CSS
- Admin CMS: React, TypeScript, lazy-loaded from `/admin`
- Backend: FastAPI, SQLAlchemy, Pydantic, Alembic
- Database: PostgreSQL in production; SQLite supported for local development
- Authentication: Argon2 password hashes and opaque HttpOnly session cookies

## Architecture

```text
frontend/src/       Public React application
admin/src/          Private CMS application
backend/app/
  routes/           HTTP endpoints
  schemas/          Pydantic request/response models
  models/           SQLAlchemy entities
  repositories/     Database query helpers
  services/         Business and infrastructure logic
  core/             Configuration, database, auth, security
backend/migrations/ Alembic migrations
backend/tests/      FastAPI API tests
```

PostgreSQL is the source of truth for administrator-managed content. The public frontend fetches only `/api/public/*` data and has no portfolio-content fallback. Draft and hidden records remain unavailable publicly.

## Local setup

### Backend

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
alembic upgrade head
python -m app.cli create-admin \
  --email you@example.com \
  --name "Your Name"
uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

Set `ADMIN_PASSWORD` before the create-admin command to avoid interactive password prompts.

For PostgreSQL:

```bash
cd backend
docker compose up -d postgres
```

Set `DATABASE_URL=postgresql+psycopg://...` in `backend/.env`, then run migrations and create the administrator.

### Frontend

```bash
cd frontend
npm install
npm run dev
```

The public site is available at `http://localhost:5173`. The CMS is at `http://localhost:5173/admin/login`.

## Database operations

```bash
cd backend
alembic upgrade head
alembic downgrade -1
alembic current
alembic history
```

Create a database backup before production migrations. Never edit migration files after they have been applied to shared databases; add a new revision instead.

The development seed is idempotent and refuses to run when `APP_ENV=production`.

```bash
python -m app.cli seed
```

## API conventions

- Public endpoints use `/api/public/*`.
- Private CMS endpoints use `/api/admin/*` and require an authenticated admin session.
- `GET` reads return the current database state.
- `POST` creates a record and returns `201`.
- `PATCH` updates a record.
- `PUT` replaces reorder lists or singleton profile sections.
- `DELETE` returns `204` on success.
- Pydantic validation errors use `422`; application errors use documented `4xx`/`5xx` responses.
- Draft and hidden content is excluded from public endpoints.

## Publishing lifecycle

Create or edit content in the CMS, choose draft or published status, and refresh the public site to verify updates. Unpublishing removes the record from public responses. Deleting the record requires a confirmation dialog and deletes only its database relationships; uploaded files are handled through the upload lifecycle and are never deleted merely because they are unreferenced.

## Testing

```bash
cd backend
.venv/bin/python -m pytest -q
```

```bash
cd frontend
npm run build
npm run lint
```

## Security

- Never commit `backend/.env` or production secrets.
- Use a strong `SECRET_KEY`, `ANALYTICS_SALT`, database password, and admin password.
- Production cookies should use `COOKIE_SECURE=true`.
- Restrict CORS origins to deployed frontend origins.
- Uploaded images and PDFs are validated by extension, MIME type, magic bytes, and size.
- Contact message IPs are hashed; raw IP addresses are not stored.
