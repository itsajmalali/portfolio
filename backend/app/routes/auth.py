from datetime import datetime, timedelta, timezone

from fastapi import APIRouter, Depends, HTTPException, Request, Response, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.config import get_settings
from app.core.database import get_db
from app.core.deps import get_optional_admin
from app.core.security import (
    generate_session_token,
    hash_session_token,
    login_rate_limiter,
    privacy_hash,
    verify_password,
)
from app.models import AdminSession, AdminUser
from app.schemas.schemas import AdminUserOut, AuthStatusOut, LoginRequest

router = APIRouter(prefix="/api/admin/auth", tags=["Admin Auth"])


@router.post("/login", response_model=AuthStatusOut)
def admin_login(
    payload: LoginRequest,
    request: Request,
    response: Response,
    db: Session = Depends(get_db),
) -> AuthStatusOut:
    settings = get_settings()
    client_ip = request.client.host if request.client else "unknown"
    rate_key = f"login:{client_ip}"

    if login_rate_limiter.is_blocked(
        rate_key,
        settings.login_rate_limit_max_attempts,
        settings.login_rate_limit_window_seconds,
    ):
        raise HTTPException(
            status_code=status.HTTP_429_TOO_MANY_REQUESTS,
            detail="Too many failed login attempts. Please wait a few minutes and try again.",
        )

    email = payload.email.strip().lower()
    user = db.scalar(select(AdminUser).where(AdminUser.email == email))
    if not user or not user.is_active or not verify_password(payload.password, user.password_hash):
        login_rate_limiter.record_failure(rate_key, settings.login_rate_limit_window_seconds)
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password.",
        )

    login_rate_limiter.reset(rate_key)
    raw_token = generate_session_token()
    expires_at = datetime.now(timezone.utc) + timedelta(hours=settings.session_ttl_hours)

    db.add(
        AdminSession(
            admin_user_id=user.id,
            token_hash=hash_session_token(raw_token),
            expires_at=expires_at,
            ip_hash=privacy_hash(client_ip, scope="session"),
            user_agent=(request.headers.get("user-agent") or "")[:500] or None,
        )
    )
    user.last_login_at = datetime.now(timezone.utc)
    db.commit()
    db.refresh(user)

    response.set_cookie(
        key=settings.session_cookie_name,
        value=raw_token,
        httponly=True,
        secure=settings.cookie_secure,
        samesite=settings.cookie_samesite,
        max_age=settings.session_ttl_hours * 3600,
        path="/",
    )

    return AuthStatusOut(authenticated=True, user=AdminUserOut.model_validate(user))


@router.post("/logout")
def admin_logout(
    response: Response,
    auth: tuple[AdminUser, AdminSession] | None = Depends(get_optional_admin),
    db: Session = Depends(get_db),
) -> dict[str, str]:
    settings = get_settings()
    if auth:
        _, session_row = auth
        session_row.revoked_at = datetime.now(timezone.utc)
        db.commit()

    response.delete_cookie(
        key=settings.session_cookie_name,
        path="/",
        samesite=settings.cookie_samesite,
    )
    return {"message": "Signed out successfully."}


@router.get("/me", response_model=AuthStatusOut)
def admin_me(
    auth: tuple[AdminUser, AdminSession] | None = Depends(get_optional_admin),
) -> AuthStatusOut:
    if not auth:
        return AuthStatusOut(authenticated=False, user=None)
    user, _ = auth
    return AuthStatusOut(authenticated=True, user=AdminUserOut.model_validate(user))
