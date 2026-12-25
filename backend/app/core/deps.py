from datetime import datetime, timezone

from fastapi import Depends, HTTPException, Request, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.config import get_settings
from app.core.database import get_db
from app.core.security import hash_session_token
from app.models import AdminSession, AdminUser


def _as_utc(dt: datetime) -> datetime:
    if dt.tzinfo is None:
        return dt.replace(tzinfo=timezone.utc)
    return dt.astimezone(timezone.utc)


def get_optional_admin(
    request: Request,
    db: Session = Depends(get_db),
) -> tuple[AdminUser, AdminSession] | None:
    settings = get_settings()
    raw_token = request.cookies.get(settings.session_cookie_name)
    if not raw_token:
        return None

    token_hash = hash_session_token(raw_token)
    session_row = db.scalar(
        select(AdminSession).where(
            AdminSession.token_hash == token_hash,
            AdminSession.revoked_at.is_(None),
        )
    )
    if not session_row:
        return None

    if _as_utc(session_row.expires_at) <= datetime.now(timezone.utc):
        return None

    user = db.get(AdminUser, session_row.admin_user_id)
    if not user or not user.is_active:
        return None

    return user, session_row


def require_admin(
    auth: tuple[AdminUser, AdminSession] | None = Depends(get_optional_admin),
) -> AdminUser:
    if not auth:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Authentication required.",
        )
    return auth[0]
