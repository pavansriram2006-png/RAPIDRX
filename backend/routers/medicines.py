from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.orm import Session
from sqlalchemy import or_
from typing import List
from database import get_db
from models import Medicine, Inventory, Pharmacy, UserRole, User
from schemas import (
    MedicineCreate,
    Medicine as MedicineSchema,
    MedicineSearchQuery,
    InventoryWithPharmacy,
    MedicineAvailability,
    SmartMedicineSearchResponse,
    MedicineAlternative,
    MedicineSuggestion
)
from auth import get_current_active_user, require_role
from utils import get_nearby_locations
from search_utils import apply_synonym, find_close_match, normalize_term

router = APIRouter()


LOW_STOCK_THRESHOLD = 5


@router.post("/", response_model=MedicineSchema, status_code=status.HTTP_201_CREATED)
async def create_medicine(
    medicine: MedicineCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role([UserRole.ADMIN, UserRole.PHARMACY, UserRole.OWNER]))
):
    """Create a new medicine (Admin or Pharmacy)"""
    # Check if medicine already exists
    existing = db.query(Medicine).filter(
        Medicine.name == medicine.name,
        Medicine.manufacturer == medicine.manufacturer,
        Medicine.strength == medicine.strength
    ).first()
    
    if existing:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Medicine with same name, manufacturer, and strength already exists"
        )
    
    db_medicine = Medicine(**medicine.model_dump())
    db.add(db_medicine)
    db.commit()
    db.refresh(db_medicine)
    
    return db_medicine


@router.get("/", response_model=List[MedicineSchema])
async def get_medicines(
    skip: int = 0,
    limit: int = 100,
    search: str = None,
    db: Session = Depends(get_db)
):
    """Get all medicines with optional search"""
    query = db.query(Medicine)
    
    if search:
        search_filter = or_(
            Medicine.name.ilike(f"%{search}%"),
            Medicine.generic_name.ilike(f"%{search}%"),
            Medicine.manufacturer.ilike(f"%{search}%")
        )
        query = query.filter(search_filter)
    
    medicines = query.offset(skip).limit(limit).all()
    return medicines


@router.get("/{medicine_id}", response_model=MedicineSchema)
async def get_medicine(medicine_id: int, db: Session = Depends(get_db)):
    """Get medicine by ID"""
    medicine = db.query(Medicine).filter(Medicine.id == medicine_id).first()
    if not medicine:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Medicine not found"
        )
    return medicine


@router.post("/search-nearby", response_model=MedicineAvailability)
async def search_medicine_nearby(
    search_query: MedicineSearchQuery,
    db: Session = Depends(get_db)
):
    """Search for medicine availability in nearby pharmacies"""
    # Search for medicines matching the query
    medicines = db.query(Medicine).filter(
        or_(
            Medicine.name.ilike(f"%{search_query.query}%"),
            Medicine.generic_name.ilike(f"%{search_query.query}%")
        )
    ).all()
    
    if not medicines:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="No medicines found matching the search query"
        )
    
    # For simplicity, return the first matching medicine
    medicine = medicines[0]
    
    # Find inventory for this medicine
    inventory_items = db.query(Inventory).filter(
        Inventory.medicine_id == medicine.id,
        Inventory.quantity > 0
    ).all()
    
    if not inventory_items:
        return MedicineAvailability(
            medicine=medicine,
            available_pharmacies=[]
        )
    
    # Get pharmacies for these inventory items
    pharmacy_ids = [item.pharmacy_id for item in inventory_items]
    pharmacies = db.query(Pharmacy).filter(
        Pharmacy.id.in_(pharmacy_ids),
        Pharmacy.is_verified == True,
        Pharmacy.is_open == True
    ).all()
    
    # Calculate distances and filter by max distance
    nearby = get_nearby_locations(
        search_query.latitude,
        search_query.longitude,
        pharmacies,
        search_query.max_distance_km
    )
    
    # Build result with inventory and distance
    available_pharmacies = []
    for pharmacy, distance in nearby:
        # Find the inventory item for this pharmacy
        inventory = next(
            (inv for inv in inventory_items if inv.pharmacy_id == pharmacy.id),
            None
        )
        
        if inventory:
            inventory_dict = {
                "id": inventory.id,
                "pharmacy_id": inventory.pharmacy_id,
                "medicine_id": inventory.medicine_id,
                "quantity": inventory.quantity,
                "price": inventory.price,
                "expiry_date": inventory.expiry_date,
                "updated_at": inventory.updated_at,
                "medicine": medicine,
                "pharmacy": pharmacy,
                "distance_km": round(distance, 2)
            }
            available_pharmacies.append(InventoryWithPharmacy(**inventory_dict))
    
    return MedicineAvailability(
        medicine=medicine,
        available_pharmacies=available_pharmacies
    )


@router.post("/smart-search", response_model=SmartMedicineSearchResponse)
async def smart_search_medicine(
    search_query: MedicineSearchQuery,
    db: Session = Depends(get_db)
):
    query_text = normalize_term(search_query.query)
    if not query_text:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Search query is required"
        )

    normalized_query = apply_synonym(query_text)
    normalized_symptoms = normalize_term(search_query.symptoms) if search_query.symptoms else ""
    normalized_composition = normalize_term(search_query.composition) if search_query.composition else ""

    # Base candidate search includes brand, generic, symptom indications, and composition.
    filter_conditions = [
        Medicine.name.ilike(f"%{normalized_query}%"),
        Medicine.generic_name.ilike(f"%{normalized_query}%"),
        Medicine.indications.ilike(f"%{normalized_query}%"),
        Medicine.composition.ilike(f"%{normalized_query}%"),
    ]
    if normalized_symptoms:
        filter_conditions.append(Medicine.indications.ilike(f"%{normalized_symptoms}%"))
    if normalized_composition:
        filter_conditions.append(Medicine.composition.ilike(f"%{normalized_composition}%"))

    medicines = db.query(Medicine).filter(or_(*filter_conditions)).all()

    corrected_query = None
    if not medicines:
        all_values = []
        for med in db.query(Medicine).all():
            all_values.extend([
                med.name or "",
                med.generic_name or "",
                med.composition or "",
                med.indications or ""
            ])

        close_match = find_close_match(normalized_query, all_values)
        if close_match:
            corrected_query = close_match
            medicines = db.query(Medicine).filter(
                or_(
                    Medicine.name.ilike(f"%{close_match}%"),
                    Medicine.generic_name.ilike(f"%{close_match}%"),
                    Medicine.indications.ilike(f"%{close_match}%"),
                    Medicine.composition.ilike(f"%{close_match}%")
                )
            ).all()

    if not medicines:
        return SmartMedicineSearchResponse(
            query=search_query.query,
            corrected_query=corrected_query,
            suggestions=[]
        )

    # Simple relevance scoring to prioritize best candidate.
    def score(med: Medicine):
        name = normalize_term(med.name or "")
        generic = normalize_term(med.generic_name or "")
        indications = normalize_term(med.indications or "")
        composition = normalize_term(med.composition or "")

        if normalized_query == name:
            return 1.0, "brand"
        if normalized_query == generic:
            return 0.95, "generic"
        if normalized_query in name:
            return 0.9, "brand"
        if normalized_query in generic:
            return 0.85, "generic"
        if normalized_query in indications:
            return 0.8, "symptom"
        if normalized_query in composition:
            return 0.75, "composition"
        return 0.5, "related"

    ranked = sorted(((med, *score(med)) for med in medicines), key=lambda item: item[1], reverse=True)
    selected_medicine, best_score, matched_field = ranked[0]

    available_pharmacies = _build_availability(
        db,
        selected_medicine,
        search_query.latitude,
        search_query.longitude,
        search_query.max_distance_km
    )

    total_stock = sum(item.quantity for item in available_pharmacies)
    low_stock = total_stock <= LOW_STOCK_THRESHOLD

    alternatives: List[MedicineAlternative] = []
    if low_stock:
        alt_candidates = db.query(Medicine).filter(
            Medicine.id != selected_medicine.id,
            or_(
                Medicine.generic_name == selected_medicine.generic_name,
                Medicine.composition == selected_medicine.composition
            )
        ).limit(10).all()

        for alt in alt_candidates:
            alt_availability = _build_availability(
                db,
                alt,
                search_query.latitude,
                search_query.longitude,
                search_query.max_distance_km
            )
            if alt_availability:
                alternatives.append(
                    MedicineAlternative(
                        medicine=alt,
                        available_pharmacies=alt_availability,
                        reason="Suggested due to low stock for selected medicine"
                    )
                )

    suggestions = [
        MedicineSuggestion(
            medicine=med,
            confidence=round(conf, 2),
            match_reason=reason
        )
        for med, conf, reason in ranked[:5]
    ]

    return SmartMedicineSearchResponse(
        query=search_query.query,
        corrected_query=corrected_query,
        matched_field=matched_field,
        medicine=selected_medicine,
        available_pharmacies=available_pharmacies,
        alternatives=alternatives,
        suggestions=suggestions,
        low_stock=low_stock
    )


def _build_availability(
    db: Session,
    medicine: Medicine,
    latitude: float,
    longitude: float,
    max_distance_km: float
) -> List[InventoryWithPharmacy]:
    inventory_items = db.query(Inventory).filter(
        Inventory.medicine_id == medicine.id,
        Inventory.quantity > 0
    ).all()

    if not inventory_items:
        return []

    pharmacy_ids = [item.pharmacy_id for item in inventory_items]
    pharmacies = db.query(Pharmacy).filter(
        Pharmacy.id.in_(pharmacy_ids),
        Pharmacy.is_verified == True,
        Pharmacy.is_open == True
    ).all()

    nearby = get_nearby_locations(latitude, longitude, pharmacies, max_distance_km)

    available_pharmacies = []
    for pharmacy, distance in nearby:
        inventory = next((inv for inv in inventory_items if inv.pharmacy_id == pharmacy.id), None)
        if inventory:
            inventory_dict = {
                "id": inventory.id,
                "pharmacy_id": inventory.pharmacy_id,
                "medicine_id": inventory.medicine_id,
                "quantity": inventory.quantity,
                "price": inventory.price,
                "expiry_date": inventory.expiry_date,
                "updated_at": inventory.updated_at,
                "medicine": medicine,
                "pharmacy": pharmacy,
                "distance_km": round(distance, 2)
            }
            available_pharmacies.append(InventoryWithPharmacy(**inventory_dict))

    return available_pharmacies


@router.get("/{medicine_id}/availability", response_model=List[InventoryWithPharmacy])
async def get_medicine_availability(
    medicine_id: int,
    latitude: float = Query(..., description="User's latitude"),
    longitude: float = Query(..., description="User's longitude"),
    max_distance_km: float = Query(10.0, description="Maximum distance in km"),
    db: Session = Depends(get_db)
):
    """Get availability of a specific medicine in nearby pharmacies"""
    # Check if medicine exists
    medicine = db.query(Medicine).filter(Medicine.id == medicine_id).first()
    if not medicine:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Medicine not found"
        )
    
    # Find inventory for this medicine
    inventory_items = db.query(Inventory).filter(
        Inventory.medicine_id == medicine_id,
        Inventory.quantity > 0
    ).all()
    
    if not inventory_items:
        return []
    
    # Get pharmacies for these inventory items
    pharmacy_ids = [item.pharmacy_id for item in inventory_items]
    pharmacies = db.query(Pharmacy).filter(
        Pharmacy.id.in_(pharmacy_ids),
        Pharmacy.is_verified == True,
        Pharmacy.is_open == True
    ).all()
    
    # Calculate distances and filter by max distance
    nearby = get_nearby_locations(latitude, longitude, pharmacies, max_distance_km)
    
    # Build result with inventory and distance
    available_pharmacies = []
    for pharmacy, distance in nearby:
        # Find the inventory item for this pharmacy
        inventory = next(
            (inv for inv in inventory_items if inv.pharmacy_id == pharmacy.id),
            None
        )
        
        if inventory:
            inventory_dict = {
                "id": inventory.id,
                "pharmacy_id": inventory.pharmacy_id,
                "medicine_id": inventory.medicine_id,
                "quantity": inventory.quantity,
                "price": inventory.price,
                "expiry_date": inventory.expiry_date,
                "updated_at": inventory.updated_at,
                "medicine": medicine,
                "pharmacy": pharmacy,
                "distance_km": round(distance, 2)
            }
            available_pharmacies.append(InventoryWithPharmacy(**inventory_dict))
    
    return available_pharmacies


@router.delete("/{medicine_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_medicine(
    medicine_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role([UserRole.ADMIN]))
):
    """Delete medicine (Admin only)"""
    medicine = db.query(Medicine).filter(Medicine.id == medicine_id).first()
    if not medicine:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Medicine not found"
        )
    
    db.delete(medicine)
    db.commit()
    
    return None
