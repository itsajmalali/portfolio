import re
from datetime import date

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models import Certification, Education, Experience, Project, WebsiteSettings

DEFAULT_ORDERING_MODES: dict[str, str] = {
    "experiences": "auto",
    "educations": "auto",
    "certifications": "auto",
    "projects": "auto",
}

MONTH_MAP = {
    "jan": 1, "january": 1,
    "feb": 2, "february": 2,
    "mar": 3, "march": 3,
    "apr": 4, "april": 4,
    "may": 5,
    "jun": 6, "june": 6,
    "jul": 7, "july": 7,
    "aug": 8, "august": 8,
    "sep": 9, "sept": 9, "september": 9,
    "oct": 10, "october": 10,
    "nov": 11, "november": 11,
    "dec": 12, "december": 12,
}

CURRENT_KEYWORDS = ("present", "current", "ongoing", "now", "till date", "to date")


def is_current_label(value: str | None) -> bool:
    if not value:
        return False
    low = value.strip().lower()
    return any(k in low for k in CURRENT_KEYWORDS)


def parse_date_key(value: str | date | None) -> tuple[int, int, int]:
    """
    Convert varied date strings into a comparable (year, month, day) tuple.
    Returns (0, 0, 0) when missing/unparseable so undated records sort cleanly at the end.
    """
    if value is None:
        return (0, 0, 0)
    if isinstance(value, date):
        return (value.year, value.month, value.day)

    text = value.strip()
    if not text:
        return (0, 0, 0)
    if is_current_label(text):
        return (9999, 12, 31)

    # ISO YYYY-MM-DD
    m = re.search(r"(\d{4})[-/](\d{1,2})[-/](\d{1,2})", text)
    if m:
        y, mo, d = int(m.group(1)), int(m.group(2)), int(m.group(3))
        if 1 <= mo <= 12 and 1 <= d <= 31:
            return (y, mo, d)

    # ISO YYYY-MM
    m = re.search(r"(\d{4})[-/](\d{1,2})", text)
    if m:
        y, mo = int(m.group(1)), int(m.group(2))
        if 1 <= mo <= 12:
            return (y, mo, 1)

    # Month Name + Year (e.g. "Jan 2025", "March 2024", "2024 June")
    low = text.lower()
    month_num = 0
    for token in re.findall(r"[a-z]+", low):
        if token in MONTH_MAP:
            month_num = MONTH_MAP[token]
            break

    year_match = re.search(r"\b(19\d{2}|20\d{2}|21\d{2})\b", text)
    if year_match:
        return (int(year_match.group(1)), month_num, 1)

    return (0, 0, 0)


def get_ordering_modes(db: Session) -> dict[str, str]:
    settings = db.scalar(select(WebsiteSettings).order_by(WebsiteSettings.id).limit(1))
    modes = dict(DEFAULT_ORDERING_MODES)
    if settings and isinstance(settings.ordering_modes, dict):
        for k in DEFAULT_ORDERING_MODES:
            val = settings.ordering_modes.get(k)
            if val in ("auto", "manual"):
                modes[k] = val
    return modes


def set_ordering_mode(db: Session, entity: str, mode: str) -> dict[str, str]:
    if entity not in DEFAULT_ORDERING_MODES or mode not in ("auto", "manual"):
        return get_ordering_modes(db)
    settings = db.scalar(select(WebsiteSettings).order_by(WebsiteSettings.id).limit(1))
    if settings:
        current = dict(DEFAULT_ORDERING_MODES)
        if isinstance(settings.ordering_modes, dict):
            current.update(settings.ordering_modes)
        current[entity] = mode
        settings.ordering_modes = current
        db.flush()
        return current
    return get_ordering_modes(db)


def apply_auto_experience_order(db: Session, *, force_mode: bool = False) -> None:
    if not force_mode and get_ordering_modes(db)["experiences"] != "auto":
        return
    rows = list(db.scalars(select(Experience)).all())

    def sort_key(exp: Experience):
        current = bool(exp.is_current or is_current_label(exp.end_date))
        end_key = (9999, 12, 31) if current else parse_date_key(exp.end_date)
        start_key = parse_date_key(exp.start_date)
        # Current first, then most recent end date, then most recent start date, then newest id
        return (
            0 if current else 1,
            -end_key[0], -end_key[1], -end_key[2],
            -start_key[0], -start_key[1], -start_key[2],
            -exp.id,
        )

    rows.sort(key=sort_key)
    for idx, row in enumerate(rows):
        row.display_order = idx
    if force_mode:
        set_ordering_mode(db, "experiences", "auto")
    db.flush()


def apply_auto_education_order(db: Session, *, force_mode: bool = False) -> None:
    if not force_mode and get_ordering_modes(db)["educations"] != "auto":
        return
    rows = list(db.scalars(select(Education)).all())

    def sort_key(edu: Education):
        pursuing = edu.status == "Pursuing"
        grad_key = (
            edu.expected_graduation_date
            if edu.expected_graduation_date is not None
            else edu.actual_completion_date
            if edu.actual_completion_date is not None
            else edu.graduation_year
        )
        grad_key = parse_date_key(grad_key)
        start_key = parse_date_key(edu.start_date or edu.start_year)
        return (
            0 if pursuing else 1,
            -grad_key[0], -grad_key[1], -grad_key[2],
            -start_key[0], -start_key[1], -start_key[2],
            -edu.id,
        )

    rows.sort(key=sort_key)
    for idx, row in enumerate(rows):
        row.display_order = idx
    if force_mode:
        set_ordering_mode(db, "educations", "auto")
    db.flush()


def apply_auto_certification_order(db: Session, *, force_mode: bool = False) -> None:
    if not force_mode and get_ordering_modes(db)["certifications"] != "auto":
        return
    rows = list(db.scalars(select(Certification)).all())

    def sort_key(cert: Certification):
        d = parse_date_key(cert.issue_date)
        has_date = 0 if d != (0, 0, 0) else 1
        return (has_date, -d[0], -d[1], -d[2], -cert.id)

    rows.sort(key=sort_key)
    for idx, row in enumerate(rows):
        row.display_order = idx
    if force_mode:
        set_ordering_mode(db, "certifications", "auto")
    db.flush()


def apply_auto_project_order(db: Session, *, force_mode: bool = False) -> None:
    if not force_mode and get_ordering_modes(db)["projects"] != "auto":
        return
    rows = list(db.scalars(select(Project)).all())

    def sort_key(proj: Project):
        # Featured first, then primary/non-secondary, then existing display_order, then id
        return (
            0 if proj.is_featured else 1,
            1 if proj.is_secondary else 0,
            proj.display_order,
            proj.id,
        )

    rows.sort(key=sort_key)
    for idx, row in enumerate(rows):
        row.display_order = idx
    if force_mode:
        set_ordering_mode(db, "projects", "auto")
    db.flush()
