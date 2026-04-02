import os
import re
from datetime import datetime
from typing import List, Tuple


def extract_text_from_prescription(file_path: str, mime_type: str) -> str:
    mime = (mime_type or "").lower()

    if "pdf" in mime or file_path.lower().endswith(".pdf"):
        text = _extract_pdf_text(file_path)
        if text:
            return text

    if mime.startswith("image/") or file_path.lower().endswith((".png", ".jpg", ".jpeg", ".webp")):
        text = _extract_image_text(file_path)
        if text:
            return text

    return ""


def extract_medicine_like_tokens(text: str) -> List[str]:
    if not text:
        return []

    tokens = re.findall(r"[A-Za-z][A-Za-z0-9\-]{2,}", text)
    blacklist = {
        "tablet", "capsule", "syrup", "prescription", "doctor", "patient", "mg", "ml", "take",
        "daily", "night", "morning", "after", "before", "food", "days", "once", "twice"
    }

    seen = set()
    extracted = []
    for token in tokens:
        lowered = token.lower()
        if lowered in blacklist or lowered.isdigit():
            continue
        if lowered not in seen:
            seen.add(lowered)
            extracted.append(token)

    return extracted[:20]


def _extract_pdf_text(file_path: str) -> str:
    try:
        import pdfplumber  # type: ignore
    except Exception:
        return ""

    text_parts: List[str] = []
    try:
        with pdfplumber.open(file_path) as pdf:
            for page in pdf.pages:
                text_parts.append(page.extract_text() or "")
    except Exception:
        return ""

    return "\n".join(part for part in text_parts if part).strip()


def _extract_image_text(file_path: str) -> str:
    try:
        import pytesseract  # type: ignore
        from PIL import Image  # type: ignore
    except Exception:
        return ""

    try:
        image = Image.open(file_path)
        return pytesseract.image_to_string(image).strip()
    except Exception:
        return ""


def build_storage_path(upload_root: str, user_id: int, original_name: str) -> Tuple[str, str]:
    safe_name = os.path.basename(original_name).replace(" ", "_")
    extension = os.path.splitext(safe_name)[1]
    if extension.lower() not in {".pdf", ".png", ".jpg", ".jpeg", ".webp"}:
        extension = ".bin"

    os.makedirs(upload_root, exist_ok=True)
    timestamp = datetime.utcnow().strftime("%Y%m%d%H%M%S%f")
    filename = f"user_{user_id}_{timestamp}_{safe_name}"
    file_path = os.path.join(upload_root, filename)
    return filename, file_path
