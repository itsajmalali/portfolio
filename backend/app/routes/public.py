from urllib.parse import urlparse

from fastapi import APIRouter, Depends, HTTPException, Query, Request, status
from fastapi.responses import FileResponse
from sqlalchemy import select
from sqlalchemy.orm import Session, selectinload

from app.core.config import get_settings
from app.core.database import get_db
from app.core.deps import get_optional_admin
from app.core.security import privacy_hash
from app.models import AdminSession, AdminUser, AnalyticsEvent, ContactMessage, Project, ResumeVersion
from app.repositories.portfolio_repo import get_public_portfolio
from app.schemas.schemas import (
    AnalyticsEventCreate,
    ContactMessageCreate,
    ProjectOut,
    PublicPortfolioOut,
)
from app.services.email_service import send_contact_notification

router = APIRouter(prefix="/api/public", tags=["Public Portfolio"])


def _extract_referrer_host(referrer: str | None) -> str | None:
    if not referrer:
        return None
    try:
        host = urlparse(referrer).hostname
        return host[:200] if host else None
    except ValueError:
        return None


@router.get("/portfolio", response_model=PublicPortfolioOut)
def fetch_public_portfolio(db: Session = Depends(get_db)):
    return get_public_portfolio(db)


@router.get("/projects", response_model=list[ProjectOut])
def fetch_public_projects(db: Session = Depends(get_db)):
    return list(
        db.scalars(
            select(Project)
            .options(
                selectinload(Project.technologies),
                selectinload(Project.metrics),
                selectinload(Project.images),
            )
            .where(Project.publish_status == "published")
            .order_by(Project.display_order, Project.id)
        ).all()
    )


@router.get("/projects/{slug}", response_model=ProjectOut)
def fetch_public_project_by_slug(
    slug: str,
    preview: bool = Query(default=False),
    auth: tuple[AdminUser, AdminSession] | None = Depends(get_optional_admin),
    db: Session = Depends(get_db),
):
    stmt = (
        select(Project)
        .options(
            selectinload(Project.technologies),
            selectinload(Project.metrics),
            selectinload(Project.images),
        )
        .where(Project.slug == slug)
    )
    if not (preview and auth is not None):
        stmt = stmt.where(Project.publish_status == "published")
    project = db.scalar(stmt)
    if not project:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Project not found.")
    return project


@router.get("/resume/download")
def download_active_resume(request: Request, db: Session = Depends(get_db)):
    resume = db.scalar(
        select(ResumeVersion).where(ResumeVersion.is_active.is_(True)).limit(1)
    )
    if not resume:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="No active resume is currently available.",
        )

    settings = get_settings()
    file_path = (settings.upload_path / resume.storage_key).resolve()
    if not str(file_path).startswith(str(settings.upload_path)) or not file_path.is_file():
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Active resume file could not be located on the server.",
        )

    # Record privacy-conscious resume download analytics
    client_ip = request.client.host if request.client else None
    db.add(
        AnalyticsEvent(
            event_type="resume_download",
            path="/api/public/resume/download",
            referrer_host=_extract_referrer_host(request.headers.get("referer")),
            visitor_hash=privacy_hash(client_ip, scope="analytics"),
        )
    )
    db.commit()

    return FileResponse(
        path=file_path,
        media_type=resume.mime_type or "application/pdf",
        filename=resume.file_name,
    )


@router.post("/contact", status_code=status.HTTP_201_CREATED)
def submit_contact_message(
    payload: ContactMessageCreate,
    request: Request,
    db: Session = Depends(get_db),
) -> dict[str, str]:
    client_ip = request.client.host if request.client else None
    msg = ContactMessage(
        sender_name=payload.sender_name.strip(),
        sender_email=payload.sender_email.strip().lower(),
        subject=payload.subject.strip(),
        message=payload.message.strip(),
        status="unread",
        ip_hash=privacy_hash(client_ip, scope="contact"),
        user_agent=(request.headers.get("user-agent") or "")[:500] or None,
    )
    db.add(msg)
    db.add(
        AnalyticsEvent(
            event_type="contact_submit",
            path="/#contact",
            referrer_host=_extract_referrer_host(request.headers.get("referer")),
            visitor_hash=privacy_hash(client_ip, scope="analytics"),
        )
    )
    db.commit()

    send_contact_notification(
        sender_name=msg.sender_name,
        sender_email=msg.sender_email,
        subject=msg.subject,
        message=msg.message,
    )

    return {"message": "Thank you! Your message has been received."}


@router.post("/analytics/event", status_code=status.HTTP_202_ACCEPTED)
def track_analytics_event(
    payload: AnalyticsEventCreate,
    request: Request,
    db: Session = Depends(get_db),
) -> dict[str, bool]:
    client_ip = request.client.host if request.client else None
    db.add(
        AnalyticsEvent(
            event_type=payload.event_type,
            path=payload.path[:255] or "/",
            project_slug=payload.project_slug[:200] if payload.project_slug else None,
            referrer_host=_extract_referrer_host(payload.referrer or request.headers.get("referer")),
            visitor_hash=privacy_hash(client_ip, scope="analytics"),
        )
    )
    db.commit()
    return {"accepted": True}
