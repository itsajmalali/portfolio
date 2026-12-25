from io import BytesIO

from fastapi.testclient import TestClient
from sqlalchemy.orm import Session

from app.services.seed_service import seed_database
from tests.conftest import ADMIN_EMAIL, ADMIN_PASS


def test_health_and_public_portfolio(client: TestClient) -> None:
    health = client.get("/api/health")
    assert health.status_code == 200
    assert health.json()["status"] == "ok"

    res = client.get("/api/public/portfolio")
    assert res.status_code == 200
    data = res.json()
    assert data["profile"]["full_name"] == "Ajmal Panthalan"
    assert len(data["projects"]) == 3
    slugs = {p["slug"] for p in data["projects"]}
    assert "stocksense-ai" in slugs
    assert "student-performance-predictor" in slugs
    assert len(data["skill_categories"]) == 7
    assert len(data["experiences"]) == 1
    assert data["experiences"][0]["company_name"] == "Aakam360"
    assert len(data["certifications"]) == 1
    assert data["certifications"][0]["title"] == "Compiler Design"


def test_seed_is_idempotent_and_preserves_edits(db_session: Session) -> None:
    counts_second = seed_database(db_session)
    assert counts_second == {}

    # Modify a project title via ORM and confirm re-seeding never overwrites it
    from sqlalchemy import select
    from app.models import Project

    proj = db_session.scalar(select(Project).where(Project.slug == "stocksense-ai"))
    assert proj is not None
    proj.title = "StockSense AI Custom Title"
    db_session.commit()

    counts_third = seed_database(db_session)
    assert counts_third == {}
    db_session.refresh(proj)
    assert proj.title == "StockSense AI Custom Title"


def test_admin_endpoints_require_auth(client: TestClient) -> None:
    for path in [
        "/api/admin/overview",
        "/api/admin/analytics",
        "/api/admin/projects",
        "/api/admin/messages",
        "/api/admin/resumes",
        "/api/admin/profile",
    ]:
        res = client.get(path)
        assert res.status_code == 401, f"Expected 401 on {path}, got {res.status_code}"

    # No public signup endpoint exists
    assert client.post("/api/admin/auth/register", json={}).status_code == 404


def test_login_logout_and_rate_limiting(client: TestClient) -> None:
    bad = client.post(
        "/api/admin/auth/login",
        json={"email": ADMIN_EMAIL, "password": "wrong-password"},
    )
    assert bad.status_code == 401
    assert bad.json()["detail"] == "Invalid email or password."

    # Login succeeds
    ok = client.post(
        "/api/admin/auth/login",
        json={"email": ADMIN_EMAIL, "password": ADMIN_PASS},
    )
    assert ok.status_code == 200
    assert client.get("/api/admin/auth/me").json()["authenticated"] is True
    assert client.get("/api/admin/overview").status_code == 200

    # Logout revokes session
    out = client.post("/api/admin/auth/logout")
    assert out.status_code == 200
    assert client.get("/api/admin/auth/me").json()["authenticated"] is False
    assert client.get("/api/admin/overview").status_code == 401

    # Brute-force rate limiter triggers 429
    for _ in range(5):
        client.post(
            "/api/admin/auth/login",
            json={"email": ADMIN_EMAIL, "password": "wrong"},
        )
    blocked = client.post(
        "/api/admin/auth/login",
        json={"email": ADMIN_EMAIL, "password": "wrong"},
    )
    assert blocked.status_code == 429


def test_project_crud_draft_publish_visibility(auth_client: TestClient) -> None:
    create_res = auth_client.post(
        "/api/admin/projects",
        json={
            "title": "Demand Forecast Lab",
            "slug": "demand-forecast-lab",
            "short_description": "Experimental forecasting sandbox",
            "category": "AI/ML",
            "project_type": "ai_ml",
            "model_name": "LightGBM",
            "technologies": ["Python", "FastAPI", "Pandas"],
            "metrics": [
                {"label": "MAE", "value": "5.12", "context": "Validation", "accent": "blue"}
            ],
            "publish_status": "draft",
        },
    )
    assert create_res.status_code == 201, create_res.text
    project_id = create_res.json()["id"]

    # Draft is NOT visible publicly
    assert auth_client.get("/api/public/projects/demand-forecast-lab").status_code == 404

    # Publish project
    pub = auth_client.patch(
        f"/api/admin/projects/{project_id}",
        json={"publish_status": "published", "title": "Demand Forecast Lab v2"},
    )
    assert pub.status_code == 200
    public_res = auth_client.get("/api/public/projects/demand-forecast-lab")
    assert public_res.status_code == 200
    assert public_res.json()["title"] == "Demand Forecast Lab v2"
    assert len(public_res.json()["technologies"]) == 3
    assert public_res.json()["metrics"][0]["value"] == "5.12"

    # Unpublish hides it again
    auth_client.patch(f"/api/admin/projects/{project_id}", json={"publish_status": "draft"})
    assert auth_client.get("/api/public/projects/demand-forecast-lab").status_code == 404

    # Delete removes it completely
    del_res = auth_client.delete(f"/api/admin/projects/{project_id}")
    assert del_res.status_code == 204
    assert auth_client.get(f"/api/admin/projects/{project_id}").status_code == 404


def test_skills_experience_education_certifications_crud(auth_client: TestClient) -> None:
    # Skill category + skill + hide
    cat = auth_client.post(
        "/api/admin/skill-categories",
        json={
            "name": "Deep Learning",
            "slug": "deep-learning",
            "subtitle": "Neural networks",
            "icon": "brain",
            "accent": "violet",
        },
    )
    assert cat.status_code == 201
    cat_id = cat.json()["id"]

    skill = auth_client.post(
        "/api/admin/skills",
        json={"category_id": cat_id, "name": "PyTorch", "is_visible": False},
    )
    assert skill.status_code == 201
    skill_id = skill.json()["id"]

    # Hidden skill excluded from public portfolio
    pub_cats = auth_client.get("/api/public/portfolio").json()["skill_categories"]
    dl_cat = next(c for c in pub_cats if c["slug"] == "deep-learning")
    assert dl_cat["skills"] == []

    # Show skill
    auth_client.patch(f"/api/admin/skills/{skill_id}", json={"is_visible": True})
    pub_cats2 = auth_client.get("/api/public/portfolio").json()["skill_categories"]
    dl_cat2 = next(c for c in pub_cats2 if c["slug"] == "deep-learning")
    assert [s["name"] for s in dl_cat2["skills"]] == ["PyTorch"]

    # Clean up
    assert auth_client.delete(f"/api/admin/skill-categories/{cat_id}").status_code == 204

    # Certification CRUD
    cert = auth_client.post(
        "/api/admin/certifications",
        json={
            "title": "Applied ML Workshop",
            "issuing_organization": "Test Org",
            "publish_status": "published",
        },
    )
    assert cert.status_code == 201
    assert auth_client.delete(f"/api/admin/certifications/{cert.json()['id']}").status_code == 204

    education = auth_client.post(
        "/api/admin/educations",
        json={
            "institution_name": "Test University",
            "institution_location": "Coimbatore, India",
            "degree": "B.E. Computer Science",
            "department": "Computer Science",
            "study_mode": "Full-time",
            "start_date": "2023-08-01",
            "expected_graduation_date": "2027-05-31",
            "status": "Pursuing",
            "publish_status": "published",
        },
    )
    assert education.status_code == 201, education.text
    education_id = education.json()["id"]
    assert education.json()["institution_location"] == "Coimbatore, India"
    assert education.json()["status"] == "Pursuing"
    assert education.json()["expected_graduation_date"] == "2027-05-31"

    public_portfolio = auth_client.get("/api/public/portfolio")
    assert public_portfolio.status_code == 200
    public_education = next(
        item for item in public_portfolio.json()["educations"]
        if item["id"] == education_id
    )
    assert public_education["institution_location"] == "Coimbatore, India"
    assert public_education["status"] == "Pursuing"

    updated = auth_client.patch(
        f"/api/admin/educations/{education_id}",
        json={
            "institution_location": "Chennai, India",
            "status": "Completed",
            "actual_completion_date": "2027-05-31",
        },
    )
    assert updated.status_code == 200
    assert updated.json()["institution_location"] == "Chennai, India"
    assert updated.json()["status"] == "Completed"
    assert updated.json()["actual_completion_date"] == "2027-05-31"

    assert auth_client.delete(f"/api/admin/educations/{education_id}").status_code == 204


def test_uploads_validation_and_active_resume(auth_client: TestClient) -> None:
    # Reject spoofed PDF (wrong magic bytes)
    bad_pdf = auth_client.post(
        "/api/admin/resumes",
        files={"file": ("fake.pdf", BytesIO(b"NOT A REAL PDF"), "application/pdf")},
        data={"version_label": "Fake PDF", "set_active": "true"},
    )
    assert bad_pdf.status_code == 400

    # Accept valid PDF bytes and activate it
    minimal_pdf = b"%PDF-1.4\n1 0 obj<<>>endobj\ntrailer<<>>\n%%EOF\n"
    good_pdf = auth_client.post(
        "/api/admin/resumes",
        files={"file": ("Ajmal-v2.pdf", BytesIO(minimal_pdf), "application/pdf")},
        data={"version_label": "AI/ML Resume v2", "set_active": "true"},
    )
    assert good_pdf.status_code == 201, good_pdf.text
    assert good_pdf.json()["is_active"] is True

    # Public download serves the active resume and tracks analytics
    dl = auth_client.get("/api/public/resume/download")
    assert dl.status_code == 200
    assert dl.content.startswith(b"%PDF-")

    # Reject invalid image
    bad_img = auth_client.post(
        "/api/admin/uploads/image",
        files={"file": ("evil.png", BytesIO(b"fake png bytes"), "image/png")},
        data={"subdir": "images"},
    )
    assert bad_img.status_code == 400

    # Accept minimal valid PNG
    png_bytes = (
        b"\x89PNG\r\n\x1a\n\x00\x00\x00\rIHDR\x00\x00\x00\x01\x00\x00\x00\x01"
        b"\x08\x02\x00\x00\x00\x90wS\xde\x00\x00\x00\x0cIDATx\x9cc\xf8\xcf\xc0"
        b"\x00\x00\x03\x01\x01\x00\x18\xdd\x8d\xb0\x00\x00\x00\x00IEND\xaeB`\x82"
    )
    good_img = auth_client.post(
        "/api/admin/uploads/image",
        files={"file": ("avatar.png", BytesIO(png_bytes), "image/png")},
        data={"subdir": "images"},
    )
    assert good_img.status_code == 200
    assert good_img.json()["url"].startswith("/uploads/images/")


def test_contact_inbox_and_analytics_flow(auth_client: TestClient) -> None:
    # Public contact submission
    sub = auth_client.post(
        "/api/public/contact",
        json={
            "sender_name": "Recruiter Jane",
            "sender_email": "jane@techcorp.example",
            "subject": "AI/ML Internship",
            "message": "We loved StockSense AI and would like to schedule an introductory chat.",
        },
    )
    assert sub.status_code == 201

    # Analytics tracking
    assert auth_client.post(
        "/api/public/analytics/event",
        json={"event_type": "page_view", "path": "/"},
    ).status_code == 202
    assert auth_client.post(
        "/api/public/analytics/event",
        json={"event_type": "project_view", "path": "/projects/stocksense-ai", "project_slug": "stocksense-ai"},
    ).status_code == 202

    # Admin reads, filters, marks read, archives
    msgs = auth_client.get("/api/admin/messages?status=unread&search=StockSense").json()
    assert len(msgs) == 1
    msg_id = msgs[0]["id"]
    assert msgs[0]["sender_name"] == "Recruiter Jane"

    read_res = auth_client.patch(f"/api/admin/messages/{msg_id}", json={"status": "read"})
    assert read_res.status_code == 200
    assert read_res.json()["read_at"] is not None

    overview = auth_client.get("/api/admin/overview").json()
    assert overview["total_contact_messages"] == 1
    assert overview["unread_messages"] == 0
    assert overview["portfolio_page_views"] >= 1
    assert overview["project_views"] >= 1
    assert overview["contact_submissions"] >= 1

    for gran in ("daily", "weekly", "monthly"):
        an = auth_client.get(f"/api/admin/analytics?granularity={gran}")
        assert an.status_code == 200
        assert an.json()["granularity"] == gran
        assert len(an.json()["series"]) >= 12
        assert an.json()["top_projects"][0]["project_slug"] == "stocksense-ai"

    # Archive & delete
    arch = auth_client.patch(f"/api/admin/messages/{msg_id}", json={"status": "archived"})
    assert arch.status_code == 200
    assert auth_client.delete(f"/api/admin/messages/{msg_id}").status_code == 204


def test_experience_chronological_auto_and_manual_ordering(auth_client: TestClient) -> None:
    # Seeded Aakam360 has no dates; add an older role, a newer completed role, and a current role
    old_exp = auth_client.post(
        "/api/admin/experiences",
        json={
            "company_name": "Past Labs",
            "job_title": "Junior Dev",
            "start_date": "2022-01",
            "end_date": "2022-12",
            "is_current": False,
        },
    ).json()
    mid_exp = auth_client.post(
        "/api/admin/experiences",
        json={
            "company_name": "Mid Corp",
            "job_title": "Backend Intern",
            "start_date": "2024-06",
            "end_date": "2025-01",
            "is_current": False,
        },
    ).json()
    curr_exp = auth_client.post(
        "/api/admin/experiences",
        json={
            "company_name": "Current AI",
            "job_title": "ML Intern",
            "start_date": "2025-03",
            "end_date": "Present",
            "is_current": True,
        },
    ).json()

    ordered = auth_client.get("/api/admin/experiences").json()
    titles = [e["company_name"] for e in ordered]
    # Current first, then 2025-01 completed, then 2022-12 completed, then undated Aakam360
    assert titles[:3] == ["Current AI", "Mid Corp", "Past Labs"]

    # Manual reorder persists and switches ordering mode to manual
    manual_ids = [old_exp["id"], mid_exp["id"], curr_exp["id"]] + [
        e["id"] for e in ordered if e["id"] not in {old_exp["id"], mid_exp["id"], curr_exp["id"]}
    ]
    assert auth_client.put("/api/admin/experiences/reorder", json={"ordered_ids": manual_ids}).status_code == 200
    assert auth_client.get("/api/admin/ordering-modes").json()["experiences"] == "manual"
    after_manual = [e["company_name"] for e in auth_client.get("/api/admin/experiences").json()]
    assert after_manual[:3] == ["Past Labs", "Mid Corp", "Current AI"]

    # Restore automatic chronological ordering
    restored = auth_client.post("/api/admin/experiences/auto-order").json()
    assert auth_client.get("/api/admin/ordering-modes").json()["experiences"] == "auto"
    assert [e["company_name"] for e in restored[:3]] == ["Current AI", "Mid Corp", "Past Labs"]

    # Clean up test roles
    for eid in (old_exp["id"], mid_exp["id"], curr_exp["id"]):
        assert auth_client.delete(f"/api/admin/experiences/{eid}").status_code == 204


def test_certification_education_ordering_duplicate_and_draft_preview(
    client: TestClient,
    auth_client: TestClient,
) -> None:
    # Certifications auto-order by most recent issue_date
    c_old = auth_client.post(
        "/api/admin/certifications",
        json={"title": "Older Cert", "issuing_organization": "Org A", "issue_date": "2023-05-01"},
    ).json()
    c_new = auth_client.post(
        "/api/admin/certifications",
        json={"title": "Newer Cert", "issuing_organization": "Org B", "issue_date": "2025-11-10"},
    ).json()
    cert_list = auth_client.get("/api/admin/certifications").json()
    assert [c["title"] for c in cert_list[:2]] == ["Newer Cert", "Older Cert"]
    assert auth_client.delete(f"/api/admin/certifications/{c_old['id']}").status_code == 204
    assert auth_client.delete(f"/api/admin/certifications/{c_new['id']}").status_code == 204

    # Duplicate project creates a draft copy
    orig = auth_client.get("/api/admin/projects").json()[0]
    dup = auth_client.post(f"/api/admin/projects/{orig['id']}/duplicate")
    assert dup.status_code == 201
    dup_data = dup.json()
    assert dup_data["publish_status"] == "draft"
    assert dup_data["is_featured"] is False

    # Authenticated admin can preview draft via ?preview=1
    assert auth_client.get(f"/api/public/projects/{dup_data['slug']}").status_code == 404
    assert auth_client.get(f"/api/public/projects/{dup_data['slug']}?preview=1").status_code == 200

    # Logout and confirm draft preview is strictly blocked (404) for unauthenticated visitors
    client.post("/api/admin/auth/logout")
    assert client.get(f"/api/public/projects/{dup_data['slug']}?preview=1").status_code == 404

    # Log back in to clean up duplicate
    client.post("/api/admin/auth/login", json={"email": ADMIN_EMAIL, "password": ADMIN_PASS})
    assert client.delete(f"/api/admin/projects/{dup_data['id']}").status_code == 204

