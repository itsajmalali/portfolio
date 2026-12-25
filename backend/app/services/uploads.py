import re
import uuid
from pathlib import Path

from fastapi import HTTPException, UploadFile, status

from app.core.config import get_settings

ALLOWED_IMAGE_EXTENSIONS = {".jpg", ".jpeg", ".png", ".webp", ".gif"}
ALLOWED_IMAGE_MIMES = {"image/jpeg", "image/png", "image/webp", "image/gif"}

ALLOWED_PDF_EXTENSIONS = {".pdf"}
ALLOWED_PDF_MIMES = {"application/pdf"}

ALLOWED_SUBDIRS = {"images", "resumes", "certificates", "logos", "projects"}


def _sanitize_filename(name: str) -> str:
    stem = Path(name).stem
    stem = re.sub(r"[^a-zA-Z0-9_-]+", "-", stem).strip("-")[:60]
    return stem or "file"


def _matches_image_magic(data: bytes, ext: str) -> bool:
    if len(data) < 12:
        return False
    if ext in {".jpg", ".jpeg"}:
        return data.startswith(b"\xff\xd8\xff")
    if ext == ".png":
        return data.startswith(b"\x89PNG\r\n\x1a\n")
    if ext == ".gif":
        return data.startswith(b"GIF87a") or data.startswith(b"GIF89a")
    if ext == ".webp":
        return data[:4] == b"RIFF" and data[8:12] == b"WEBP"
    return False


def _matches_pdf_magic(data: bytes) -> bool:
    return data.startswith(b"%PDF-")


def ensure_upload_dirs() -> Path:
    root = get_settings().upload_path
    for sub in ALLOWED_SUBDIRS:
        (root / sub).mkdir(parents=True, exist_ok=True)
    return root


async def save_validated_upload(
    file: UploadFile,
    *,
    subdir: str,
    kind: str,  # "image" or "pdf"
) -> tuple[str, str, int, str, str]:
    """
    Validate and save an uploaded file safely.
    Returns (original_clean_name, storage_key, size_bytes, mime_type, public_url).
    """
    if subdir not in ALLOWED_SUBDIRS:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid upload category.",
        )

    settings = get_settings()
    raw_name = file.filename or "upload"
    ext = Path(raw_name).suffix.lower()
    content_type = (file.content_type or "").lower().split(";")[0].strip()

    if kind == "image":
        if ext not in ALLOWED_IMAGE_EXTENSIONS or (content_type and content_type not in ALLOWED_IMAGE_MIMES):
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Only JPEG, PNG, WebP, or GIF image files are allowed.",
            )
        max_bytes = settings.max_image_bytes
        fallback_mime = "image/jpeg" if ext in {".jpg", ".jpeg"} else f"image/{ext.lstrip('.')}"
    elif kind == "pdf":
        if ext not in ALLOWED_PDF_EXTENSIONS or (content_type and content_type not in ALLOWED_PDF_MIMES):
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Only PDF files are allowed.",
            )
        max_bytes = settings.max_pdf_bytes
        fallback_mime = "application/pdf"
    else:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Unsupported file type.",
        )

    data = await file.read(max_bytes + 1)
    if len(data) == 0:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Uploaded file is empty.",
        )
    if len(data) > max_bytes:
        limit_mb = max_bytes // (1024 * 1024)
        raise HTTPException(
            status_code=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE,
            detail=f"File exceeds the maximum allowed size of {limit_mb} MB.",
        )

    if kind == "image" and not _matches_image_magic(data, ext):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="File content does not match a valid image format.",
        )
    if kind == "pdf" and not _matches_pdf_magic(data):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="File content does not match a valid PDF document.",
        )

    root = ensure_upload_dirs()
    safe_stem = _sanitize_filename(raw_name)
    stored_filename = f"{safe_stem}-{uuid.uuid4().hex[:12]}{ext}"
    storage_key = f"{subdir}/{stored_filename}"
    dest = (root / storage_key).resolve()

    if not str(dest).startswith(str(root)):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid storage path.",
        )

    dest.write_bytes(data)
    clean_original = f"{safe_stem}{ext}"
    mime_type = content_type or fallback_mime
    public_url = f"/uploads/{storage_key}"
    return clean_original, storage_key, len(data), mime_type, public_url


def delete_stored_file(storage_key: str) -> None:
    if not storage_key:
        return
    root = get_settings().upload_path
    target = (root / storage_key).resolve()
    if str(target).startswith(str(root)) and target.is_file():
        target.unlink(missing_ok=True)
