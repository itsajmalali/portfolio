# Stage 1 Audit Report

Audit performed before destructive changes. This report records findings only; it does not authorize deletion of existing records or media.

## Backup

- Development SQLite database backup: `backups/portfolio_dev.db.<timestamp>.backup`
- Media inventory: `backups/media-inventory.txt`
- Database row counts were inventoried before cleanup.

## Original problems discovered

### Single source of truth

- `frontend/src/context/PortfolioContext.tsx` imports `frontend/src/data/profile.ts` and `frontend/src/data/projects.ts`.
- The context defines complete fallback profile and project objects and uses static content when the public API is unavailable.
- The static modules duplicate database-managed personal information, experience, education, certifications, projects, skills, metrics, and case-study content.
- The public frontend is therefore a second persistent and fallback source of truth.

### Hardcoded content

- Personal names, roles, education, social links, project descriptions, metrics, and resume filenames are present in frontend data modules and components.
- Several components contain a fixed `stocksense-ai` or other content-specific lookup.
- Old design placeholders and fallback copy remain in the context.
- Seed data contains real portfolio content, but it is currently the initial bootstrap path rather than a production source.

### Backend architecture

- CRUD routes are large and business logic is concentrated in route modules.
- Public and private portfolio payload types are assembled in repository code plus route code.
- Public endpoint behavior largely excludes drafts, but ordering and automatic/manual modes need centralization and verification.
- Publish status fields exist across entities, though not every public payload is filtered consistently at nested relationships.

### Database

- The local application currently uses SQLite, despite the documented PostgreSQL-first architecture.
- The database has 19 application tables plus Alembic metadata and currently preserves 217 portfolio/analytics records.
- Important portfolio records exist and must not be deleted.
- Date fields for experience are strings rather than normalized date fields.
- Ordering is stored as integer fields, but automatic ordering is only partially service-layer logic.
- There are multiple JSON columns used for structured values; this is acceptable where the data is genuinely list-like and not relational, but nested child entities should remain normalized.
- Missing and duplicate constraints should be verified through migration diffs rather than inferred from ORM definitions.

### Media

- Resume, logo, image, certificate, and project directories exist.
- Upload validation is implemented, but orphan detection and shared-file reference accounting need a cleanup report before any deletion.
- Existing media was inventoried but not deleted.

### Testing

- The backend already has an idempotent-seed test and broad CMS API coverage.
- Tests assert real portfolio content, which couples tests to seed data and should be replaced with neutral fixtures where appropriate.
- Frontend tests and end-to-end CMS-to-public-publishing tests are not currently established in the package scripts.

### Documentation

- The root README contains no setup or architecture documentation.
- Backend documentation has setup steps but environment and migration documentation needs synchronization.
- No API convention or data lifecycle document is present.

## Unused code not yet removed

No files or dependencies have been removed. The static frontend data modules are candidates for removal only after all references are migrated and the API-first context is verified.

## Destructive cleanup deferral

No portfolio records, migrations, uploads, contact messages, or resume records were deleted.

## Final changes implemented

### Single source of truth

- Removed static frontend profile and project data modules.
- Replaced the context fallback content with an empty/loading state and an API error state.
- Removed fixed project slug and project-name lookups from public components.
- Added a centralized frontend portfolio type module with no managed content values.

### Verified file removals

- `frontend/src/data/profile.ts` — duplicate profile, skills, experience, education, and certification content.
- `frontend/src/data/projects.ts` — duplicate project and case-study content.
- `frontend/src/data/resume.ts` — duplicate resume view data and an unreferenced export.
- `frontend/src/pages/About.tsx`, `frontend/src/pages/Contact.tsx`, `frontend/src/pages/Now.tsx` — unreferenced legacy pages.
- `frontend/src/components/PageNav.tsx`, `frontend/src/components/PageTransition.tsx` — unreferenced legacy components.
- `frontend/public/resume.pdf` — unreferenced static resume copy; active resume remains database-managed in `backend/uploads/resumes/`.
- `frontend/public/vite.svg` and `frontend/src/assets/react.svg` — unreferenced template assets.
- Root `package.json` and `package-lock.json` — unused standalone package manifest with no application scripts or source imports.

No unreferenced images, logos, certificates, project media, or backend uploads were deleted. `backups/media-inventory.txt` preserves the pre-cleanup media inventory.

### Database and migration changes

- Added migration `c7f8b2e1a4d6_cleanup_integrity_constraints.py`.
- Added publish-status checks for publishable entities.
- Added non-negative display-order checks.
- Added a unique constraint for project technologies per project and name.
- Added a published/featured/display-order composite index.
- Added a partial unique index ensuring at most one active resume.
- Applied the migration to the local database at revision `c7f8b2e1a4d6`.
- Existing database records and relationships were preserved.

### Seed safety

- Seed data is now prohibited when `APP_ENV=production`.
- Existing seed behavior remains idempotent and preserves administrator edits.

### Documentation

- Updated the root README with architecture, setup, PostgreSQL, migrations, API conventions, publishing lifecycle, security, and testing.
- Replaced the frontend template README with project-specific instructions.

## Preserved data

- All existing portfolio records, administrator records, and relationship records were preserved.
- Contact message records were not deleted.
- Resume records and stored resume files were not deleted.
- The original database backup remains in `backups/`.

## Tests and validation

- Backend: 10 tests passed.
- Frontend: production build passed.
- Frontend: ESLint passed.
- Alembic: database is at head revision `c7f8b2e1a4d6`.

## Remaining issues

- Experience, education, and other date-like fields are partly stored as strings. A future migration should normalize them to true date fields only after parsing and preserving existing values.
- Full frontend CMS integration tests and browser end-to-end tests are not yet implemented.
- Unreferenced public image assets and backend upload files remain intentionally protected and require manual review.
- PostgreSQL migration and deployment smoke tests should be run before production rollout.

## Education CMS completeness pass

The education workflow was extended to close the field coverage gap identified in the audit:

- Added institution location, study mode, start date, expected graduation date, and actual completion date.
- Replaced the ambiguous education status label with explicit `Pursuing`, `Completed`, and `Discontinued` values.
- Kept publication status separate as `draft` or `published`.
- Added conditional admin fields: expected graduation date for pursuing records and actual completion date for completed records.
- Added database/API/admin/public mapping for location, study mode, dates, and education status.
- Updated chronological ordering to prioritize pursuing education and use the appropriate normalized date.
- Added Alembic migration `d2f7a8c19b34_add_complete_education_fields.py`.
- Added an API test covering education creation, public visibility, location/status updates, and deletion.

### Validation performed

- Local SQLite migration applied successfully: `c7f8b2e1a4d6 -> d2f7a8c19b34`.
- Backend pytest suite: 10 tests passed.
- Frontend production build: passed.
- Frontend ESLint: passed.

## Exact application commands

```bash
# Backend
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
alembic upgrade head
python -m app.cli create-admin --email you@example.com --name "Your Name"
uvicorn app.main:app --reload --host 127.0.0.1 --port 8000

# Frontend
cd frontend
npm install
npm run dev
```
