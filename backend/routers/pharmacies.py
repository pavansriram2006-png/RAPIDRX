from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
from database import get_db
from models import User, Pharmacy as PharmacyModel, UserRole
from schemas import Pharmacy, PharmacyCreate, PharmacyWithDistance
from auth import get_current_active_user, require_role
from utils import get_nearby_locations

router = APIRouter()


@router.post("/", response_model=Pharmacy, status_code=status.HTTP_201_CREATED)
async def create_pharmacy(
    pharmacy: PharmacyCreate,
    current_user: User = Depends(require_role([UserRole.PHARMACY, UserRole.OWNER, UserRole.ADMIN])),
    db: Session = Depends(get_db)
):
    """Create a new pharmacy"""
    # Check if user already has a pharmacy
    existing_pharmacy = db.query(PharmacyModel).filter(
        PharmacyModel.owner_id == current_user.id
    ).first()
    if existing_pharmacy:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="User already owns a pharmacy"
        )
    
    # Check if license number is unique
    existing_license = db.query(PharmacyModel).filter(
        PharmacyModel.license_number == pharmacy.license_number
    ).first()
    if existing_license:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="License number already registered"
        )
    
    db_pharmacy = PharmacyModel(
        owner_id=current_user.id,
        **pharmacy.dict()
    )
    
    db.add(db_pharmacy)
    db.commit()
    db.refresh(db_pharmacy)
    
    return db_pharmacy


@router.get("/", response_model=List[Pharmacy])
async def get_all_pharmacies(
    skip: int = 0,
    limit: int = 100,
    db: Session = Depends(get_db)
):
    """Get all pharmacies"""
    pharmacies = db.query(PharmacyModel).offset(skip).limit(limit).all()
    return pharmacies


@router.get("/nearby", response_model=List[PharmacyWithDistance])
async def get_nearby_pharmacies(
    latitude: float,
    longitude: float,
    max_distance_km: float = 10.0,
    db: Session = Depends(get_db)
):
    """Get pharmacies near a location"""
    pharmacies = db.query(PharmacyModel).filter(
        PharmacyModel.is_verified == True,
        PharmacyModel.is_open == True
    ).all()
    
    nearby = get_nearby_locations(latitude, longitude, pharmacies, max_distance_km)
    
    result = []
    for pharmacy, distance in nearby:
        pharmacy_dict = Pharmacy.from_orm(pharmacy).dict()
        pharmacy_dict['distance_km'] = round(distance, 2)
        result.append(PharmacyWithDistance(**pharmacy_dict))
    
    return result


@router.get("/my-pharmacy", response_model=Pharmacy)
async def get_my_pharmacy(
    current_user: User = Depends(require_role([UserRole.PHARMACY, UserRole.OWNER])),
    db: Session = Depends(get_db)
):
    """Get current user's pharmacy"""
    pharmacy = db.query(PharmacyModel).filter(
        PharmacyModel.owner_id == current_user.id
    ).first()
    
    if not pharmacy:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Pharmacy not found"
        )
    
    return pharmacy


@router.get("/{pharmacy_id}", response_model=Pharmacy)
async def get_pharmacy(
    pharmacy_id: int,
    db: Session = Depends(get_db)
):
    """Get pharmacy by ID"""
    pharmacy = db.query(PharmacyModel).filter(PharmacyModel.id == pharmacy_id).first()
    if not pharmacy:
        raise HTTPException(status_code=404, detail="Pharmacy not found")
    return pharmacy


@router.put("/{pharmacy_id}", response_model=Pharmacy)
async def update_pharmacy(
    pharmacy_id: int,
    pharmacy_update: PharmacyCreate,
    current_user: User = Depends(require_role([UserRole.PHARMACY, UserRole.OWNER, UserRole.ADMIN])),
    db: Session = Depends(get_db)
):
    """Update pharmacy information"""
    pharmacy = db.query(PharmacyModel).filter(PharmacyModel.id == pharmacy_id).first()
    if not pharmacy:
        raise HTTPException(status_code=404, detail="Pharmacy not found")
    
    # Check ownership
    if current_user.role in [UserRole.PHARMACY, UserRole.OWNER] and pharmacy.owner_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Not authorized to update this pharmacy"
        )
    
    for key, value in pharmacy_update.dict().items():
        setattr(pharmacy, key, value)
    
    db.commit()
    db.refresh(pharmacy)
    return pharmacy


@router.patch("/{pharmacy_id}/toggle-open", response_model=Pharmacy)
async def toggle_pharmacy_open(
    pharmacy_id: int,
    current_user: User = Depends(require_role([UserRole.PHARMACY, UserRole.OWNER])),
    db: Session = Depends(get_db)
):
    """Toggle pharmacy open/closed status"""
    pharmacy = db.query(PharmacyModel).filter(PharmacyModel.id == pharmacy_id).first()
    if not pharmacy:
        raise HTTPException(status_code=404, detail="Pharmacy not found")
    
    if pharmacy.owner_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Not authorized to update this pharmacy"
        )
    
    pharmacy.is_open = not pharmacy.is_open
    db.commit()
    db.refresh(pharmacy)
    return pharmacy


@router.patch("/{pharmacy_id}/verify", response_model=Pharmacy)
async def verify_pharmacy(
    pharmacy_id: int,
    current_user: User = Depends(require_role([UserRole.ADMIN])),
    db: Session = Depends(get_db)
):
    """Verify pharmacy (Admin only)"""
    pharmacy = db.query(PharmacyModel).filter(PharmacyModel.id == pharmacy_id).first()
    if not pharmacy:
        raise HTTPException(status_code=404, detail="Pharmacy not found")
    
    pharmacy.is_verified = True
    db.commit()
    db.refresh(pharmacy)
    return pharmacy


@router.delete("/{pharmacy_id}")
async def delete_pharmacy(
    pharmacy_id: int,
    current_user: User = Depends(require_role([UserRole.ADMIN])),
    db: Session = Depends(get_db)
):
    """Delete pharmacy (Admin only)"""
    pharmacy = db.query(PharmacyModel).filter(PharmacyModel.id == pharmacy_id).first()
    if not pharmacy:
        raise HTTPException(status_code=404, detail="Pharmacy not found")
    
    db.delete(pharmacy)
    db.commit()
    return {"message": "Pharmacy deleted successfully"}
