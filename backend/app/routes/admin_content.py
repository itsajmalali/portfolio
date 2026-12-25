from datetime import datetime, timezone

from fastapi import APIRouter, Depends, File, Form, HTTPException, Query, UploadFile, status
from fastapi.responses import FileResponse
from sqlalchemy import desc, or_, select
from sqlalchemy.orm import Session, selectinload

from app.core.config import get_settings
from app.core.database import get_db
from app.core.deps import require_admin
from app.models import (
    AdminUser,
    Certification,
    ContactMessage,
    Education,
    Experience,
    Project,
    ResumeVersion,
    Skill,
    SkillCategory,
)
from app.repositories.portfolio_repo import replace_project_children
from app.schemas.schemas import (
    CertificationCreate,
    CertificationOut,
    CertificationUpdate,
    ContactMessageOut,
    ContactMessageStatusUpdate,
    EducationCreate,
    EducationOut,
    EducationUpdate,
    ExperienceCreate,
    ExperienceOut,
    ExperienceUpdate,
    ProjectCreate,
    ProjectOut,
    ProjectUpdate,
    ReorderRequest,
    ResumeVersionOut,
    ResumeVersionUpdate,
    SkillCategoryCreate,
    SkillCategoryOut,
    SkillCategoryUpdate,
    SkillCreate,
    SkillOut,
    SkillUpdate,
)
from app.services.ordering import (
    apply_auto_certification_order,
    apply_auto_education_order,
    apply_auto_experience_order,
    apply_auto_project_order,
    set_ordering_mode,
)
from app.services.uploads import delete_stored_file, save_validated_upload

router = APIRouter(prefix="/api/admin", tags=["Admin Content CMS"])


# ===========================================================================
# File Uploads (Images & PDFs)
# ===========================================================================

@router.post("/uploads/image")
async def upload_image(
    file: UploadFile = File(...),
    subdir: str = Form(default="images"),
    _: AdminUser = Depends(require_admin),
) -> dict:
    if subdir not in {"images", "projects", "logos", "certificates"}:
        subdir = "images"
    clean_name, storage_key, size_bytes, mime_type, public_url = await save_validated_upload(
        file, subdir=subdir, kind="image"
    )
    return {
        "file_name": clean_name,
        "storage_key": storage_key,
        "file_size_bytes": size_bytes,
        "mime_type": mime_type,
        "url": public_url,
    }


@router.post("/uploads/pdf")
async def upload_pdf(
    file: UploadFile = File(...),
    subdir: str = Form(default="certificates"),
    _: AdminUser = Depends(require_admin),
) -> dict:
    if subdir not in {"certificates", "resumes"}:
        subdir = "certificates"
    clean_name, storage_key, size_bytes, mime_type, public_url = await save_validated_upload(
        file, subdir=subdir, kind="pdf"
    )
    return {
        "file_name": clean_name,
        "storage_key": storage_key,
        "file_size_bytes": size_bytes,
        "mime_type": mime_type,
        "url": public_url,
    }


# ===========================================================================
# Projects CRUD
# ===========================================================================

@router.get("/projects", response_model=list[ProjectOut])
def list_projects(
    _: AdminUser = Depends(require_admin),
    db: Session = Depends(get_db),
):
    return list(
        db.scalars(
            select(Project)
            .options(
                selectinload(Project.technologies),
                selectinload(Project.metrics),
                selectinload(Project.images),
            )
            .order_by(Project.display_order, Project.id)
        ).all()
    )


@router.get("/projects/{project_id}", response_model=ProjectOut)
def get_project(
    project_id: int,
    _: AdminUser = Depends(require_admin),
    db: Session = Depends(get_db),
):
    project = db.scalar(
        select(Project)
        .options(
            selectinload(Project.technologies),
            selectinload(Project.metrics),
            selectinload(Project.images),
        )
        .where(Project.id == project_id)
    )
    if not project:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Project not found.")
    return project


@router.post("/projects", response_model=ProjectOut, status_code=status.HTTP_201_CREATED)
def create_project(
    payload: ProjectCreate,
    _: AdminUser = Depends(require_admin),
    db: Session = Depends(get_db),
):
    if db.scalar(select(Project.id).where(Project.slug == payload.slug)):
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="A project with this URL slug already exists.",
        )

    data = payload.model_dump(exclude={"technologies", "metrics", "images"})
    project = Project(**data)
    db.add(project)
    db.flush()

    replace_project_children(
        db,
        project,
        technologies=payload.technologies,
        metrics=[m.model_dump() for m in payload.metrics],
        images=[img.model_dump() for img in payload.images],
    )
    apply_auto_project_order(db)
    db.commit()
    return get_project(project.id, _, db)


@router.post("/projects/{project_id}/duplicate", response_model=ProjectOut, status_code=status.HTTP_201_CREATED)
def duplicate_project(
    project_id: int,
    _: AdminUser = Depends(require_admin),
    db: Session = Depends(get_db),
):
    src = db.scalar(
        select(Project)
        .options(
            selectinload(Project.technologies),
            selectinload(Project.metrics),
            selectinload(Project.images),
        )
        .where(Project.id == project_id)
    )
    if not src:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Project not found.")

    suffix = 2
    candidate_slug = f"{src.slug}-copy"
    while db.scalar(select(Project.id).where(Project.slug == candidate_slug)):
        candidate_slug = f"{src.slug}-copy-{suffix}"
        suffix += 1

    copy_proj = Project(
        title=f"{src.title} (Copy)",
        slug=candidate_slug,
        short_description=src.short_description,
        tagline=src.tagline,
        detailed_description=src.detailed_description,
        category=src.category,
        project_type=src.project_type,
        role=src.role,
        status_label=src.status_label,
        github_url=src.github_url,
        live_demo_url=src.live_demo_url,
        thumbnail_url=src.thumbnail_url,
        architecture_diagram_url=src.architecture_diagram_url,
        architecture_nodes=list(src.architecture_nodes or []),
        chart_data=list(src.chart_data or []),
        dataset_description=src.dataset_description,
        dataset_note_title=src.dataset_note_title,
        dataset_note_body=src.dataset_note_body,
        model_name=src.model_name,
        approach=src.approach,
        model_selection=src.model_selection,
        challenges=src.challenges,
        results=src.results,
        deployment_notes=src.deployment_notes,
        features=list(src.features or []),
        limitations=list(src.limitations or []),
        is_featured=False,
        is_secondary=src.is_secondary,
        display_order=src.display_order + 1,
        publish_status="draft",
    )
    db.add(copy_proj)
    db.flush()
    replace_project_children(
        db,
        copy_proj,
        technologies=[t.name for t in src.technologies],
        metrics=[
            {
                "label": m.label,
                "value": m.value,
                "context": m.context,
                "accent": m.accent,
                "display_order": m.display_order,
            }
            for m in src.metrics
        ],
        images=[
            {
                "image_url": img.image_url,
                "caption": img.caption,
                "alt_text": img.alt_text,
                "is_cover": img.is_cover,
                "display_order": img.display_order,
            }
            for img in src.images
        ],
    )
    apply_auto_project_order(db)
    db.commit()
    return get_project(copy_proj.id, _, db)


@router.put("/projects/reorder")
def reorder_projects(
    payload: ReorderRequest,
    _: AdminUser = Depends(require_admin),
    db: Session = Depends(get_db),
) -> dict[str, bool]:
    for idx, item_id in enumerate(payload.ordered_ids):
        row = db.get(Project, item_id)
        if row:
            row.display_order = idx
    set_ordering_mode(db, "projects", "manual")
    db.commit()
    return {"ok": True}


@router.post("/projects/auto-order", response_model=list[ProjectOut])
def auto_order_projects(
    _: AdminUser = Depends(require_admin),
    db: Session = Depends(get_db),
):
    apply_auto_project_order(db, force_mode=True)
    db.commit()
    return list_projects(_, db)


@router.patch("/projects/{project_id}", response_model=ProjectOut)
def update_project(
    project_id: int,
    payload: ProjectUpdate,
    _: AdminUser = Depends(require_admin),
    db: Session = Depends(get_db),
):
    project = db.scalar(
        select(Project)
        .options(
            selectinload(Project.technologies),
            selectinload(Project.metrics),
            selectinload(Project.images),
        )
        .where(Project.id == project_id)
    )
    if not project:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Project not found.")

    updates = payload.model_dump(exclude_unset=True, exclude={"technologies", "metrics", "images"})
    if "slug" in updates and updates["slug"] != project.slug:
        conflict = db.scalar(
            select(Project.id).where(Project.slug == updates["slug"], Project.id != project_id)
        )
        if conflict:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="Another project already uses this URL slug.",
            )

    for key, value in updates.items():
        setattr(project, key, value)

    if payload.technologies is not None or payload.metrics is not None or payload.images is not None:
        replace_project_children(
            db,
            project,
            technologies=payload.technologies,
            metrics=[m.model_dump() for m in payload.metrics] if payload.metrics is not None else None,
            images=[img.model_dump() for img in payload.images] if payload.images is not None else None,
        )

    if "is_featured" in updates or "is_secondary" in updates:
        apply_auto_project_order(db)
    db.commit()
    return get_project(project.id, _, db)


@router.delete("/projects/{project_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_project(
    project_id: int,
    _: AdminUser = Depends(require_admin),
    db: Session = Depends(get_db),
) -> None:
    project = db.get(Project, project_id)
    if not project:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Project not found.")
    db.delete(project)
    db.commit()


# ===========================================================================
# Skill Categories & Skills CRUD
# ===========================================================================

@router.get("/skill-categories", response_model=list[SkillCategoryOut])
def list_skill_categories(
    _: AdminUser = Depends(require_admin),
    db: Session = Depends(get_db),
):
    return list(
        db.scalars(
            select(SkillCategory)
            .options(selectinload(SkillCategory.skills))
            .order_by(SkillCategory.display_order, SkillCategory.id)
        ).all()
    )


@router.post("/skill-categories", response_model=SkillCategoryOut, status_code=status.HTTP_201_CREATED)
def create_skill_category(
    payload: SkillCategoryCreate,
    _: AdminUser = Depends(require_admin),
    db: Session = Depends(get_db),
):
    if db.scalar(select(SkillCategory.id).where(SkillCategory.slug == payload.slug)):
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="A skill category with this slug already exists.",
        )
    cat = SkillCategory(**payload.model_dump())
    db.add(cat)
    db.commit()
    db.refresh(cat)
    return db.scalar(
        select(SkillCategory)
        .options(selectinload(SkillCategory.skills))
        .where(SkillCategory.id == cat.id)
    )


@router.put("/skill-categories/reorder")
def reorder_skill_categories(
    payload: ReorderRequest,
    _: AdminUser = Depends(require_admin),
    db: Session = Depends(get_db),
) -> dict[str, bool]:
    for idx, item_id in enumerate(payload.ordered_ids):
        row = db.get(SkillCategory, item_id)
        if row:
            row.display_order = idx
    db.commit()
    return {"ok": True}


@router.patch("/skill-categories/{category_id}", response_model=SkillCategoryOut)
def update_skill_category(
    category_id: int,
    payload: SkillCategoryUpdate,
    _: AdminUser = Depends(require_admin),
    db: Session = Depends(get_db),
):
    cat = db.get(SkillCategory, category_id)
    if not cat:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Skill category not found.")
    updates = payload.model_dump(exclude_unset=True)
    if "slug" in updates and updates["slug"] != cat.slug:
        conflict = db.scalar(
            select(SkillCategory.id).where(
                SkillCategory.slug == updates["slug"],
                SkillCategory.id != category_id,
            )
        )
        if conflict:
            raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="Slug already exists.")
    for key, value in updates.items():
        setattr(cat, key, value)
    db.commit()
    return db.scalar(
        select(SkillCategory)
        .options(selectinload(SkillCategory.skills))
        .where(SkillCategory.id == category_id)
    )


@router.delete("/skill-categories/{category_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_skill_category(
    category_id: int,
    _: AdminUser = Depends(require_admin),
    db: Session = Depends(get_db),
) -> None:
    cat = db.get(SkillCategory, category_id)
    if not cat:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Skill category not found.")
    db.delete(cat)
    db.commit()


@router.post("/skills", response_model=SkillOut, status_code=status.HTTP_201_CREATED)
def create_skill(
    payload: SkillCreate,
    _: AdminUser = Depends(require_admin),
    db: Session = Depends(get_db),
):
    if not db.get(SkillCategory, payload.category_id):
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Skill category not found.")
    duplicate = db.scalar(
        select(Skill.id).where(
            Skill.category_id == payload.category_id,
            Skill.name == payload.name.strip(),
        )
    )
    if duplicate:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Skill already exists in this category.",
        )
    row = Skill(**{**payload.model_dump(), "name": payload.name.strip()})
    db.add(row)
    db.commit()
    db.refresh(row)
    return row


@router.put("/skills/reorder")
def reorder_skills(
    payload: ReorderRequest,
    _: AdminUser = Depends(require_admin),
    db: Session = Depends(get_db),
) -> dict[str, bool]:
    for idx, item_id in enumerate(payload.ordered_ids):
        row = db.get(Skill, item_id)
        if row:
            row.display_order = idx
    db.commit()
    return {"ok": True}


@router.patch("/skills/{skill_id}", response_model=SkillOut)
def update_skill(
    skill_id: int,
    payload: SkillUpdate,
    _: AdminUser = Depends(require_admin),
    db: Session = Depends(get_db),
):
    row = db.get(Skill, skill_id)
    if not row:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Skill not found.")
    updates = payload.model_dump(exclude_unset=True)
    if "category_id" in updates and not db.get(SkillCategory, updates["category_id"]):
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Skill category not found.")
    for key, value in updates.items():
        setattr(row, key, value.strip() if isinstance(value, str) else value)
    db.commit()
    db.refresh(row)
    return row


@router.delete("/skills/{skill_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_skill(
    skill_id: int,
    _: AdminUser = Depends(require_admin),
    db: Session = Depends(get_db),
) -> None:
    row = db.get(Skill, skill_id)
    if not row:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Skill not found.")
    db.delete(row)
    db.commit()


# ===========================================================================
# Experience CRUD
# ===========================================================================

@router.get("/experiences", response_model=list[ExperienceOut])
def list_experiences(
    _: AdminUser = Depends(require_admin),
    db: Session = Depends(get_db),
):
    return list(
        db.scalars(select(Experience).order_by(Experience.display_order, Experience.id)).all()
    )


@router.post("/experiences", response_model=ExperienceOut, status_code=status.HTTP_201_CREATED)
def create_experience(
    payload: ExperienceCreate,
    _: AdminUser = Depends(require_admin),
    db: Session = Depends(get_db),
):
    row = Experience(**payload.model_dump())
    db.add(row)
    db.flush()
    apply_auto_experience_order(db)
    db.commit()
    db.refresh(row)
    return row


@router.post("/experiences/{exp_id}/duplicate", response_model=ExperienceOut, status_code=status.HTTP_201_CREATED)
def duplicate_experience(
    exp_id: int,
    _: AdminUser = Depends(require_admin),
    db: Session = Depends(get_db),
):
    src = db.get(Experience, exp_id)
    if not src:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Experience not found.")
    copy_row = Experience(
        company_name=src.company_name,
        job_title=f"{src.job_title} (Copy)",
        employment_type=src.employment_type,
        start_date=src.start_date,
        end_date=src.end_date,
        is_current=src.is_current,
        location=src.location,
        summary=src.summary,
        responsibilities=list(src.responsibilities or []),
        technologies=list(src.technologies or []),
        company_logo_url=src.company_logo_url,
        display_order=src.display_order + 1,
        publish_status="draft",
    )
    db.add(copy_row)
    db.flush()
    apply_auto_experience_order(db)
    db.commit()
    db.refresh(copy_row)
    return copy_row


@router.put("/experiences/reorder")
def reorder_experiences(
    payload: ReorderRequest,
    _: AdminUser = Depends(require_admin),
    db: Session = Depends(get_db),
) -> dict[str, bool]:
    for idx, item_id in enumerate(payload.ordered_ids):
        row = db.get(Experience, item_id)
        if row:
            row.display_order = idx
    set_ordering_mode(db, "experiences", "manual")
    db.commit()
    return {"ok": True}


@router.post("/experiences/auto-order", response_model=list[ExperienceOut])
def auto_order_experiences(
    _: AdminUser = Depends(require_admin),
    db: Session = Depends(get_db),
):
    apply_auto_experience_order(db, force_mode=True)
    db.commit()
    return list_experiences(_, db)


@router.patch("/experiences/{exp_id}", response_model=ExperienceOut)
def update_experience(
    exp_id: int,
    payload: ExperienceUpdate,
    _: AdminUser = Depends(require_admin),
    db: Session = Depends(get_db),
):
    row = db.get(Experience, exp_id)
    if not row:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Experience not found.")
    updates = payload.model_dump(exclude_unset=True)
    for key, value in updates.items():
        setattr(row, key, value)
    if any(k in updates for k in ("start_date", "end_date", "is_current")):
        apply_auto_experience_order(db)
    db.commit()
    db.refresh(row)
    return row


@router.delete("/experiences/{exp_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_experience(
    exp_id: int,
    _: AdminUser = Depends(require_admin),
    db: Session = Depends(get_db),
) -> None:
    row = db.get(Experience, exp_id)
    if not row:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Experience not found.")
    db.delete(row)
    db.commit()


# ===========================================================================
# Education CRUD
# ===========================================================================

@router.get("/educations", response_model=list[EducationOut])
def list_educations(
    _: AdminUser = Depends(require_admin),
    db: Session = Depends(get_db),
):
    return list(
        db.scalars(select(Education).order_by(Education.display_order, Education.id)).all()
    )


@router.post("/educations", response_model=EducationOut, status_code=status.HTTP_201_CREATED)
def create_education(
    payload: EducationCreate,
    _: AdminUser = Depends(require_admin),
    db: Session = Depends(get_db),
):
    data = payload.model_dump(exclude={"status_label"})
    legacy_status = payload.status_label
    if legacy_status:
        data["status"] = {
            "In Progress": "Pursuing",
            "Pursuing": "Pursuing",
            "Completed": "Completed",
            "Discontinued": "Discontinued",
        }.get(legacy_status, "Pursuing")
    row = Education(**data)
    db.add(row)
    db.flush()
    apply_auto_education_order(db)
    db.commit()
    db.refresh(row)
    return row


@router.post("/educations/{edu_id}/duplicate", response_model=EducationOut, status_code=status.HTTP_201_CREATED)
def duplicate_education(
    edu_id: int,
    _: AdminUser = Depends(require_admin),
    db: Session = Depends(get_db),
):
    src = db.get(Education, edu_id)
    if not src:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Education record not found.")
    copy_row = Education(
        institution_name=src.institution_name,
        institution_location=src.institution_location,
        degree=f"{src.degree} (Copy)",
        department=src.department,
        study_mode=src.study_mode,
        start_year=src.start_year,
        start_date=src.start_date,
        graduation_year=src.graduation_year,
        expected_graduation_date=src.expected_graduation_date,
        actual_completion_date=src.actual_completion_date,
        grade_or_cgpa=src.grade_or_cgpa,
        status=src.status,
        description=src.description,
        relevant_coursework=list(src.relevant_coursework or []),
        institution_logo_url=src.institution_logo_url,
        display_order=src.display_order + 1,
        publish_status="draft",
    )
    db.add(copy_row)
    db.flush()
    apply_auto_education_order(db)
    db.commit()
    db.refresh(copy_row)
    return copy_row


@router.put("/educations/reorder")
def reorder_educations(
    payload: ReorderRequest,
    _: AdminUser = Depends(require_admin),
    db: Session = Depends(get_db),
) -> dict[str, bool]:
    for idx, item_id in enumerate(payload.ordered_ids):
        row = db.get(Education, item_id)
        if row:
            row.display_order = idx
    set_ordering_mode(db, "educations", "manual")
    db.commit()
    return {"ok": True}


@router.post("/educations/auto-order", response_model=list[EducationOut])
def auto_order_educations(
    _: AdminUser = Depends(require_admin),
    db: Session = Depends(get_db),
):
    apply_auto_education_order(db, force_mode=True)
    db.commit()
    return list_educations(_, db)


@router.patch("/educations/{edu_id}", response_model=EducationOut)
def update_education(
    edu_id: int,
    payload: EducationUpdate,
    _: AdminUser = Depends(require_admin),
    db: Session = Depends(get_db),
):
    row = db.get(Education, edu_id)
    if not row:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Education record not found.")
    updates = payload.model_dump(exclude_unset=True, exclude={"status_label"})
    if payload.status_label is not None and "status" not in updates:
        updates["status"] = {
            "In Progress": "Pursuing",
            "Pursuing": "Pursuing",
            "Completed": "Completed",
            "Discontinued": "Discontinued",
        }.get(payload.status_label, "Pursuing")
    for key, value in updates.items():
        setattr(row, key, value)
    if any(k in updates for k in ("start_year", "graduation_year")):
        apply_auto_education_order(db)
    db.commit()
    db.refresh(row)
    return row


@router.delete("/educations/{edu_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_education(
    edu_id: int,
    _: AdminUser = Depends(require_admin),
    db: Session = Depends(get_db),
) -> None:
    row = db.get(Education, edu_id)
    if not row:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Education record not found.")
    db.delete(row)
    db.commit()


# ===========================================================================
# Certifications CRUD
# ===========================================================================

@router.get("/certifications", response_model=list[CertificationOut])
def list_certifications(
    _: AdminUser = Depends(require_admin),
    db: Session = Depends(get_db),
):
    return list(
        db.scalars(
            select(Certification).order_by(Certification.display_order, Certification.id)
        ).all()
    )


@router.post("/certifications", response_model=CertificationOut, status_code=status.HTTP_201_CREATED)
def create_certification(
    payload: CertificationCreate,
    _: AdminUser = Depends(require_admin),
    db: Session = Depends(get_db),
):
    row = Certification(**payload.model_dump())
    db.add(row)
    db.flush()
    apply_auto_certification_order(db)
    db.commit()
    db.refresh(row)
    return row


@router.post("/certifications/{cert_id}/duplicate", response_model=CertificationOut, status_code=status.HTTP_201_CREATED)
def duplicate_certification(
    cert_id: int,
    _: AdminUser = Depends(require_admin),
    db: Session = Depends(get_db),
):
    src = db.get(Certification, cert_id)
    if not src:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Certification not found.")
    copy_row = Certification(
        title=f"{src.title} (Copy)",
        issuing_organization=src.issuing_organization,
        issue_date=src.issue_date,
        description=src.description,
        certificate_image_url=src.certificate_image_url,
        certificate_pdf_url=src.certificate_pdf_url,
        verification_url=src.verification_url,
        status_label=src.status_label,
        display_order=src.display_order + 1,
        publish_status="draft",
    )
    db.add(copy_row)
    db.flush()
    apply_auto_certification_order(db)
    db.commit()
    db.refresh(copy_row)
    return copy_row


@router.put("/certifications/reorder")
def reorder_certifications(
    payload: ReorderRequest,
    _: AdminUser = Depends(require_admin),
    db: Session = Depends(get_db),
) -> dict[str, bool]:
    for idx, item_id in enumerate(payload.ordered_ids):
        row = db.get(Certification, item_id)
        if row:
            row.display_order = idx
    set_ordering_mode(db, "certifications", "manual")
    db.commit()
    return {"ok": True}


@router.post("/certifications/auto-order", response_model=list[CertificationOut])
def auto_order_certifications(
    _: AdminUser = Depends(require_admin),
    db: Session = Depends(get_db),
):
    apply_auto_certification_order(db, force_mode=True)
    db.commit()
    return list_certifications(_, db)


@router.patch("/certifications/{cert_id}", response_model=CertificationOut)
def update_certification(
    cert_id: int,
    payload: CertificationUpdate,
    _: AdminUser = Depends(require_admin),
    db: Session = Depends(get_db),
):
    row = db.get(Certification, cert_id)
    if not row:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Certification not found.")
    updates = payload.model_dump(exclude_unset=True)
    for key, value in updates.items():
        setattr(row, key, value)
    if "issue_date" in updates:
        apply_auto_certification_order(db)
    db.commit()
    db.refresh(row)
    return row


@router.delete("/certifications/{cert_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_certification(
    cert_id: int,
    _: AdminUser = Depends(require_admin),
    db: Session = Depends(get_db),
) -> None:
    row = db.get(Certification, cert_id)
    if not row:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Certification not found.")
    db.delete(row)
    db.commit()


# ===========================================================================
# Resume Versions Management
# ===========================================================================

@router.get("/resumes", response_model=list[ResumeVersionOut])
def list_resumes(
    _: AdminUser = Depends(require_admin),
    db: Session = Depends(get_db),
):
    return list(db.scalars(select(ResumeVersion).order_by(desc(ResumeVersion.created_at))).all())


@router.post("/resumes", response_model=ResumeVersionOut, status_code=status.HTTP_201_CREATED)
async def upload_resume_version(
    file: UploadFile = File(...),
    version_label: str = Form(default="Updated Resume"),
    notes: str | None = Form(default=None),
    set_active: bool = Form(default=True),
    _: AdminUser = Depends(require_admin),
    db: Session = Depends(get_db),
):
    clean_name, storage_key, size_bytes, mime_type, public_url = await save_validated_upload(
        file, subdir="resumes", kind="pdf"
    )
    if set_active:
        for existing in db.scalars(select(ResumeVersion).where(ResumeVersion.is_active.is_(True))).all():
            existing.is_active = False

    row = ResumeVersion(
        version_label=version_label.strip() or clean_name,
        file_name=clean_name,
        storage_key=storage_key,
        file_url=public_url,
        file_size_bytes=size_bytes,
        mime_type=mime_type,
        notes=notes,
        is_active=set_active,
    )
    db.add(row)
    db.commit()
    db.refresh(row)
    return row


@router.post("/resumes/{resume_id}/activate", response_model=ResumeVersionOut)
def activate_resume_version(
    resume_id: int,
    _: AdminUser = Depends(require_admin),
    db: Session = Depends(get_db),
):
    target = db.get(ResumeVersion, resume_id)
    if not target:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Resume version not found.")
    for row in db.scalars(select(ResumeVersion).where(ResumeVersion.is_active.is_(True))).all():
        row.is_active = False
    target.is_active = True
    db.commit()
    db.refresh(target)
    return target


@router.patch("/resumes/{resume_id}", response_model=ResumeVersionOut)
def update_resume_metadata(
    resume_id: int,
    payload: ResumeVersionUpdate,
    _: AdminUser = Depends(require_admin),
    db: Session = Depends(get_db),
):
    target = db.get(ResumeVersion, resume_id)
    if not target:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Resume version not found.")
    for key, value in payload.model_dump(exclude_unset=True).items():
        setattr(target, key, value)
    db.commit()
    db.refresh(target)
    return target


@router.get("/resumes/{resume_id}/preview")
def preview_resume_version(
    resume_id: int,
    _: AdminUser = Depends(require_admin),
    db: Session = Depends(get_db),
):
    target = db.get(ResumeVersion, resume_id)
    if not target:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Resume version not found.")
    settings = get_settings()
    file_path = (settings.upload_path / target.storage_key).resolve()
    if not str(file_path).startswith(str(settings.upload_path)) or not file_path.is_file():
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Resume file missing.")
    return FileResponse(path=file_path, media_type="application/pdf")


@router.delete("/resumes/{resume_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_resume_version(
    resume_id: int,
    _: AdminUser = Depends(require_admin),
    db: Session = Depends(get_db),
) -> None:
    target = db.get(ResumeVersion, resume_id)
    if not target:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Resume version not found.")
    storage_key = target.storage_key
    was_active = target.is_active
    db.delete(target)
    db.flush()
    if was_active:
        next_resume = db.scalar(select(ResumeVersion).order_by(desc(ResumeVersion.created_at)).limit(1))
        if next_resume:
            next_resume.is_active = True
    db.commit()
    delete_stored_file(storage_key)


# ===========================================================================
# Contact Inbox Management (Admin Only)
# ===========================================================================

@router.get("/messages", response_model=list[ContactMessageOut])
def list_contact_messages(
    status_filter: str | None = Query(default=None, alias="status"),
    search: str | None = Query(default=None),
    _: AdminUser = Depends(require_admin),
    db: Session = Depends(get_db),
):
    stmt = select(ContactMessage)
    if status_filter in {"unread", "read", "archived"}:
        stmt = stmt.where(ContactMessage.status == status_filter)
    if search and search.strip():
        term = f"%{search.strip()}%"
        stmt = stmt.where(
            or_(
                ContactMessage.sender_name.ilike(term),
                ContactMessage.sender_email.ilike(term),
                ContactMessage.subject.ilike(term),
                ContactMessage.message.ilike(term),
            )
        )
    stmt = stmt.order_by(desc(ContactMessage.created_at))
    return list(db.scalars(stmt).all())


@router.patch("/messages/{message_id}", response_model=ContactMessageOut)
def update_contact_message_status(
    message_id: int,
    payload: ContactMessageStatusUpdate,
    _: AdminUser = Depends(require_admin),
    db: Session = Depends(get_db),
):
    msg = db.get(ContactMessage, message_id)
    if not msg:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Message not found.")
    msg.status = payload.status
    now = datetime.now(timezone.utc)
    if payload.status == "read" and not msg.read_at:
        msg.read_at = now
    elif payload.status == "unread":
        msg.read_at = None
    elif payload.status == "archived":
        msg.archived_at = now
    db.commit()
    db.refresh(msg)
    return msg


@router.delete("/messages/{message_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_contact_message(
    message_id: int,
    _: AdminUser = Depends(require_admin),
    db: Session = Depends(get_db),
) -> None:
    msg = db.get(ContactMessage, message_id)
    if not msg:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Message not found.")
    db.delete(msg)
    db.commit()
