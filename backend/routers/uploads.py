"""Authenticated Cloudinary uploads for gallery images and club resources."""
import os
from pathlib import Path

import cloudinary
import cloudinary.uploader
from fastapi import APIRouter, Depends, File, HTTPException, UploadFile, status

from security import require_admin

router = APIRouter(prefix="/api/uploads", tags=["Uploads"])

IMAGE_TYPES = {
    ".jpg": {"image/jpeg"},
    ".jpeg": {"image/jpeg"},
    ".png": {"image/png"},
    ".webp": {"image/webp"},
}
RESOURCE_TYPES = {
    ".pdf": {"application/pdf"},
    ".doc": {"application/msword", "application/octet-stream"},
    ".docx": {"application/vnd.openxmlformats-officedocument.wordprocessingml.document", "application/zip", "application/octet-stream"},
    ".ppt": {"application/vnd.ms-powerpoint", "application/octet-stream"},
    ".pptx": {"application/vnd.openxmlformats-officedocument.presentationml.presentation", "application/zip", "application/octet-stream"},
    ".xls": {"application/vnd.ms-excel", "application/octet-stream"},
    ".xlsx": {"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", "application/zip", "application/octet-stream"},
    ".txt": {"text/plain", "application/octet-stream"},
}


def _configure_cloudinary() -> None:
    cloud_name = os.getenv("CLOUDINARY_CLOUD_NAME")
    api_key = os.getenv("CLOUDINARY_API_KEY")
    api_secret = os.getenv("CLOUDINARY_API_SECRET")
    if not all((cloud_name, api_key, api_secret)):
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="File uploads are not configured on the server. Contact the administrator.",
        )
    cloudinary.config(
        cloud_name=cloud_name,
        api_key=api_key,
        api_secret=api_secret,
        secure=True,
    )


async def _read_and_validate(file: UploadFile, allowed: dict[str, set[str]], max_bytes: int) -> bytes:
    extension = Path(file.filename or "").suffix.lower()
    if extension not in allowed:
        raise HTTPException(status_code=400, detail="This file type is not allowed.")
    if file.content_type not in allowed[extension]:
        raise HTTPException(status_code=400, detail="The uploaded file type does not match its extension.")
    content = await file.read(max_bytes + 1)
    if not content:
        raise HTTPException(status_code=400, detail="The uploaded file is empty.")
    if len(content) > max_bytes:
        raise HTTPException(status_code=413, detail=f"File is too large. Maximum size is {max_bytes // (1024 * 1024)} MB.")
    if extension in {".jpg", ".jpeg"} and not content.startswith(b"\xff\xd8\xff"):
        raise HTTPException(status_code=400, detail="The file is not a valid JPEG image.")
    if extension == ".png" and not content.startswith(b"\x89PNG\r\n\x1a\n"):
        raise HTTPException(status_code=400, detail="The file is not a valid PNG image.")
    if extension == ".webp" and not (content.startswith(b"RIFF") and content[8:12] == b"WEBP"):
        raise HTTPException(status_code=400, detail="The file is not a valid WebP image.")
    if extension == ".pdf" and not content.startswith(b"%PDF-"):
        raise HTTPException(status_code=400, detail="The file is not a valid PDF document.")
    return content


async def _upload(file: UploadFile, allowed: dict[str, set[str]], max_bytes: int, resource_type: str, folder: str):
    content = await _read_and_validate(file, allowed, max_bytes)
    _configure_cloudinary()
    try:
        result = cloudinary.uploader.upload(
            content,
            resource_type=resource_type,
            folder=folder,
            use_filename=True,
            unique_filename=True,
            overwrite=False,
        )
    except Exception:
        # Do not expose provider credentials, request payloads, or internals.
        raise HTTPException(status_code=502, detail="The file could not be uploaded to cloud storage. Please try again.")
    return {
        "secure_url": result.get("secure_url"),
        "url": result.get("secure_url"),
        "public_id": result.get("public_id"),
        "resource_type": result.get("resource_type"),
        "original_filename": file.filename,
        "bytes": result.get("bytes"),
    }


@router.post("/image")
async def upload_image(file: UploadFile = File(...), _admin=Depends(require_admin)):
    return await _upload(file, IMAGE_TYPES, 8 * 1024 * 1024, "image", "miva-charity/gallery")


@router.post("/resource")
async def upload_resource(file: UploadFile = File(...), _admin=Depends(require_admin)):
    return await _upload(file, RESOURCE_TYPES, 15 * 1024 * 1024, "raw", "miva-charity/resources")
