# Admin CMS UI (`admin/`)

Isolated React + TypeScript Admin Dashboard mounted at `/admin/login` and `/admin` via lazy-loading (`@admin` alias) so:

- Public visitors on `/` never download the admin CMS bundle.
- Authentication uses same-origin `HttpOnly` `SameSite=Lax` session cookies against `/api/admin/auth/*`.
- All admin source files live cleanly under `admin/src/` separate from `frontend/src/`.

## Included Modules

- **Login (`LoginPage.tsx`)** — Private `/admin/login`, clear errors, zero public signup.
- **Overview (`OverviewPanel.tsx`)** — Real database counts & recently updated items.
- **Profile & Settings (`ProfileSectionsPanel.tsx`)** — Personal profile, Hero copy/CTAs, About content/interests, Social links, SEO & section visibility/ordering.
- **Projects (`ProjectsPanel.tsx`)** — Full CRUD, draft/publish, reorder, metrics, technologies, model metadata, thumbnail/architecture uploads.
- **Skills (`SkillsPanel.tsx`)** — Category & skill CRUD, reorder, show/hide toggles.
- **Career & Certs (`CareerPanel.tsx`)** — Experience, Education, and Certifications CRUD with logo/certificate uploads.
- **Resumes (`ResumesPanel.tsx`)** — PDF upload, version history, inline preview, activate version for public Download Resume button.
- **Contact Inbox (`InboxPanel.tsx`)** — Private inbox with search, status filters, read/unread, archive, delete confirmations.
- **Analytics (`AnalyticsPanel.tsx`)** — Daily/weekly/monthly activity charts and top viewed projects.
