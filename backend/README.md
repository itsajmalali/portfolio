# Portfolio CMS Backend (FastAPI + PostgreSQL)

Modular, database-driven backend API for the AI/ML Engineer Portfolio and Private Admin CMS.

## Architecture

- `app/main.py` — FastAPI application factory, CORS, static `/uploads`, health endpoint
- `app/core/` — Pydantic Settings (`config.py`), SQLAlchemy 2.x engine/session (`database.py`), Argon2id hashing + opaque session tokens + rate limiter (`security.py`), auth dependencies (`deps.py`)
- `app/models/entities.py` — 19 normalized SQLAlchemy ORM tables (PostgreSQL-first with SQLite compatibility for local testing)
- `app/schemas/schemas.py` — Pydantic v2 request/response validation schemas
- `app/repositories/portfolio_repo.py` — Query & aggregation helpers (public payload, dashboard overview, daily/weekly/monthly analytics)
- `app/services/` — Idempotent seed (`seed_service.py`), validated uploads (`uploads.py`), optional SMTP notification (`email_service.py`)
- `app/routes/` — `auth.py`, `public.py`, `admin_dashboard.py`, `admin_content.py`
- `app/cli.py` — Local CLI (`init-db`, `seed`, `create-admin`)
- `migrations/` — Alembic schema migrations
- `tests/` — Pytest API test suite

## Local Setup

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
```

### Option A: PostgreSQL (recommended for production)

Start PostgreSQL via Docker Compose (or your local/cloud Postgres instance):

```bash
docker compose up -d postgres
```

Update `DATABASE_URL` in `.env`:

```env
DATABASE_URL=postgresql+psycopg://portfolio_user:change_me_strong_password@localhost:5432/portfolio_db
```

### Option B: Temporary SQLite (for local dev without Postgres installed)

```env
DATABASE_URL=sqlite:///./portfolio_dev.db
```

## Database Migration, Seeding & Admin Provisioning

```bash
alembic upgrade head
python -m app.cli seed
python -m app.cli create-admin --email you@example.com --name "Ajmal Panthalan"
```

There is **no public admin registration endpoint**. Admin accounts can only be provisioned via the local CLI (supports `ADMIN_PASSWORD` env var or interactive prompt). Re-running `seed` never overwrites existing records.

## Running the API Server

```bash
uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

Interactive OpenAPI docs: `http://127.0.0.1:8000/docs`

## Running Tests

```bash
pytest -v
```
