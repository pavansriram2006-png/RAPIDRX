import json
from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, status
from sqlalchemy.orm import Session
from typing import List

from auth import get_current_active_user, require_role
from database import get_db
from models import Prescription, PrescriptionStatus, User, UserRole
from prescription_utils import build_storage_path, extract_medicine_like_tokens, extract_text_from_prescription
from schemas import Prescription as PrescriptionSchema, PrescriptionUploadResponse, PrescriptionVerifyRequest


router = APIRouter()

UPLOAD_ROOT = "uploads/prescriptions"
ALLOWED_MIME_TYPES = {
    "application/pdf",
    "image/png",
    "image/jpeg",
    "image/jpg",
    "image/webp",
}


@router.post("/upload", response_model=PrescriptionUploadResponse, status_code=status.HTTP_201_CREATED)
async def upload_prescription(
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    if file.content_type not in ALLOWED_MIME_TYPES:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Only PDF, PNG, JPG, JPEG, and WEBP files are supported"
        )

    file_name, file_path = build_storage_path(UPLOAD_ROOT, current_user.id, file.filename or "prescription")
    content = await file.read()
    with open(file_path, "wb") as out_file:
        out_file.write(content)

    extracted_text = extract_text_from_prescription(file_path, file.content_type or "")
    extracted_candidates = extract_medicine_like_tokens(extracted_text)

    db_prescription = Prescription(
        user_id=current_user.id,
        file_name=file_name,
        file_path=file_path,
        mime_type=file.content_type or "application/octet-stream",
        status=PrescriptionStatus.PENDING,
        extracted_text=extracted_text,
        extracted_medicines=json.dumps(extracted_candidates) if extracted_candidates else None,
    )
    db.add(db_prescription)
    db.commit()
    db.refresh(db_prescription)

    return PrescriptionUploadResponse(
        prescription=_serialize_prescription(db_prescription),
        extracted_candidates=extracted_candidates,
    )


@router.get("/me", response_model=List[PrescriptionSchema])
async def get_my_prescriptions(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    prescriptions = db.query(Prescription).filter(
        Prescription.user_id == current_user.id
    ).order_by(Prescription.created_at.desc()).all()

    return [_serialize_prescription(item) for item in prescriptions]


@router.get("/queue", response_model=List[PrescriptionSchema])
async def get_verification_queue(
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role([UserRole.PHARMACY, UserRole.OWNER, UserRole.ADMIN]))
):
    prescriptions = db.query(Prescription).filter(
        Prescription.status == PrescriptionStatus.PENDING
    ).order_by(Prescription.created_at.asc()).all()

    return [_serialize_prescription(item) for item in prescriptions]


@router.put("/{prescription_id}/verify", response_model=PrescriptionSchema)
async def verify_prescription(
    prescription_id: int,
    request: PrescriptionVerifyRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role([UserRole.PHARMACY, UserRole.OWNER, UserRole.ADMIN]))
):
    if request.status not in [PrescriptionStatus.APPROVED, PrescriptionStatus.REJECTED]:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Status must be approved or rejected"
        )

    prescription = db.query(Prescription).filter(Prescription.id == prescription_id).first()
    if not prescription:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Prescription not found"
        )

    prescription.status = request.status
    prescription.reviewer_notes = request.reviewer_notes
    prescription.verified_by = current_user.id
    db.commit()
    db.refresh(prescription)

    return _serialize_prescription(prescription)


def _serialize_prescription(item: Prescription) -> PrescriptionSchema:
    extracted_medicines = None
    if item.extracted_medicines:
        try:
            extracted_medicines = json.loads(item.extracted_medicines)
        except json.JSONDecodeError:
            extracted_medicines = []

    return PrescriptionSchema(
        id=item.id,
        user_id=item.user_id,
        file_name=item.file_name,
        mime_type=item.mime_type,
        status=item.status,
        extracted_text=item.extracted_text,
        extracted_medicines=extracted_medicines,
        reviewer_notes=item.reviewer_notes,
        verified_by=item.verified_by,
        created_at=item.created_at,
        updated_at=item.updated_at,
    )
