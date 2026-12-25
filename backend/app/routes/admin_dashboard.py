from typing import Literal

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.deps import require_admin
from app.models import (
    AboutContent,
    AdminUser,
    HeroContent,
    PersonalProfile,
    SocialLink,
    WebsiteSettings,
)
from app.repositories.portfolio_repo import get_analytics_summary, get_dashboard_overview
from app.services.ordering import get_ordering_modes
from app.schemas.schemas import (
    AboutContentBase,
    AboutContentOut,
    AnalyticsSummaryOut,
    DashboardOverviewOut,
    HeroContentBase,
    HeroContentOut,
    PersonalProfileBase,
    PersonalProfileOut,
    ReorderRequest,
    SocialLinkCreate,
    SocialLinkOut,
    SocialLinkUpdate,
    WebsiteSettingsBase,
    WebsiteSettingsOut,
)

router = APIRouter(prefix="/api/admin", tags=["Admin Overview & Settings"])


@router.get("/overview", response_model=DashboardOverviewOut)
def admin_overview(
    _: AdminUser = Depends(require_admin),
    db: Session = Depends(get_db),
):
    return get_dashboard_overview(db)


@router.get("/ordering-modes")
def admin_ordering_modes(
    _: AdminUser = Depends(require_admin),
    db: Session = Depends(get_db),
) -> dict[str, str]:
    return get_ordering_modes(db)


@router.get("/analytics", response_model=AnalyticsSummaryOut)
def admin_analytics(
    granularity: Literal["daily", "weekly", "monthly"] = Query(default="daily"),
    _: AdminUser = Depends(require_admin),
    db: Session = Depends(get_db),
):
    return get_analytics_summary(db, granularity=granularity)


# --- Personal Profile ---
@router.get("/profile", response_model=PersonalProfileOut | None)
def get_profile(
    _: AdminUser = Depends(require_admin),
    db: Session = Depends(get_db),
):
    return db.scalar(select(PersonalProfile).order_by(PersonalProfile.id).limit(1))


@router.put("/profile", response_model=PersonalProfileOut)
def upsert_profile(
    payload: PersonalProfileBase,
    _: AdminUser = Depends(require_admin),
    db: Session = Depends(get_db),
):
    row = db.scalar(select(PersonalProfile).order_by(PersonalProfile.id).limit(1))
    if not row:
        row = PersonalProfile(**payload.model_dump())
        db.add(row)
    else:
        for key, value in payload.model_dump().items():
            setattr(row, key, value)
    db.commit()
    db.refresh(row)
    return row


# --- Hero Content ---
@router.get("/hero", response_model=HeroContentOut | None)
def get_hero(
    _: AdminUser = Depends(require_admin),
    db: Session = Depends(get_db),
):
    return db.scalar(select(HeroContent).order_by(HeroContent.id).limit(1))


@router.put("/hero", response_model=HeroContentOut)
def upsert_hero(
    payload: HeroContentBase,
    _: AdminUser = Depends(require_admin),
    db: Session = Depends(get_db),
):
    row = db.scalar(select(HeroContent).order_by(HeroContent.id).limit(1))
    if not row:
        row = HeroContent(**payload.model_dump())
        db.add(row)
    else:
        for key, value in payload.model_dump().items():
            setattr(row, key, value)
    db.commit()
    db.refresh(row)
    return row


# --- About Content ---
@router.get("/about", response_model=AboutContentOut | None)
def get_about(
    _: AdminUser = Depends(require_admin),
    db: Session = Depends(get_db),
):
    return db.scalar(select(AboutContent).order_by(AboutContent.id).limit(1))


@router.put("/about", response_model=AboutContentOut)
def upsert_about(
    payload: AboutContentBase,
    _: AdminUser = Depends(require_admin),
    db: Session = Depends(get_db),
):
    row = db.scalar(select(AboutContent).order_by(AboutContent.id).limit(1))
    data = payload.model_dump()
    if not row:
        row = AboutContent(**data)
        db.add(row)
    else:
        for key, value in data.items():
            setattr(row, key, value)
    db.commit()
    db.refresh(row)
    return row


# --- Website Settings ---
@router.get("/settings", response_model=WebsiteSettingsOut | None)
def get_site_settings(
    _: AdminUser = Depends(require_admin),
    db: Session = Depends(get_db),
):
    return db.scalar(select(WebsiteSettings).order_by(WebsiteSettings.id).limit(1))


@router.put("/settings", response_model=WebsiteSettingsOut)
def upsert_site_settings(
    payload: WebsiteSettingsBase,
    _: AdminUser = Depends(require_admin),
    db: Session = Depends(get_db),
):
    row = db.scalar(select(WebsiteSettings).order_by(WebsiteSettings.id).limit(1))
    if not row:
        row = WebsiteSettings(**payload.model_dump())
        db.add(row)
    else:
        for key, value in payload.model_dump().items():
            setattr(row, key, value)
    db.commit()
    db.refresh(row)
    return row


# --- Social Links ---
@router.get("/social-links", response_model=list[SocialLinkOut])
def list_social_links(
    _: AdminUser = Depends(require_admin),
    db: Session = Depends(get_db),
):
    return list(
        db.scalars(select(SocialLink).order_by(SocialLink.display_order, SocialLink.id)).all()
    )


@router.post("/social-links", response_model=SocialLinkOut, status_code=status.HTTP_201_CREATED)
def create_social_link(
    payload: SocialLinkCreate,
    _: AdminUser = Depends(require_admin),
    db: Session = Depends(get_db),
):
    row = SocialLink(**payload.model_dump())
    db.add(row)
    db.commit()
    db.refresh(row)
    return row


@router.put("/social-links/reorder")
def reorder_social_links(
    payload: ReorderRequest,
    _: AdminUser = Depends(require_admin),
    db: Session = Depends(get_db),
) -> dict[str, bool]:
    for idx, item_id in enumerate(payload.ordered_ids):
        row = db.get(SocialLink, item_id)
        if row:
            row.display_order = idx
    db.commit()
    return {"ok": True}


@router.patch("/social-links/{link_id}", response_model=SocialLinkOut)
def update_social_link(
    link_id: int,
    payload: SocialLinkUpdate,
    _: AdminUser = Depends(require_admin),
    db: Session = Depends(get_db),
):
    row = db.get(SocialLink, link_id)
    if not row:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Social link not found.")
    for key, value in payload.model_dump(exclude_unset=True).items():
        setattr(row, key, value)
    db.commit()
    db.refresh(row)
    return row


@router.delete("/social-links/{link_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_social_link(
    link_id: int,
    _: AdminUser = Depends(require_admin),
    db: Session = Depends(get_db),
) -> None:
    row = db.get(SocialLink, link_id)
    if not row:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Social link not found.")
    db.delete(row)
    db.commit()
