from pydantic import BaseModel, EmailStr, Field
from typing import Optional, List
from datetime import datetime
from models import UserRole, OrderStatus, PrescriptionStatus


SUPPORTED_LANGUAGES = [
    "english",
    "hindi",
    "marathi",
    "tamil",
    "telugu",
    "bengali",
    "kannada",
    "malayalam",
    "gujarati",
    "punjabi",
]


# User Schemas
class UserBase(BaseModel):
    email: EmailStr
    username: str
    full_name: str
    phone: str
    preferred_language: str = Field(default="english", pattern="^(english|hindi|marathi|tamil|telugu|bengali|kannada|malayalam|gujarati|punjabi)$")


class UserCreate(UserBase):
    password: str
    role: UserRole = UserRole.USER
    address: Optional[str] = None
    latitude: Optional[float] = None
    longitude: Optional[float] = None


class UserLogin(BaseModel):
    username: str
    password: str


class User(UserBase):
    id: int
    role: UserRole
    is_active: bool
    address: Optional[str] = None
    latitude: Optional[float] = None
    longitude: Optional[float] = None
    created_at: datetime
    
    class Config:
        from_attributes = True


class UserUpdate(BaseModel):
    full_name: Optional[str] = None
    phone: Optional[str] = None
    address: Optional[str] = None
    latitude: Optional[float] = None
    longitude: Optional[float] = None
    preferred_language: Optional[str] = Field(
        default=None,
        pattern="^(english|hindi|marathi|tamil|telugu|bengali|kannada|malayalam|gujarati|punjabi)$",
    )


class Token(BaseModel):
    access_token: str
    token_type: str


class TokenData(BaseModel):
    username: Optional[str] = None
    role: Optional[UserRole] = None


# Pharmacy Schemas
class PharmacyBase(BaseModel):
    name: str
    license_number: str
    address: str
    latitude: float
    longitude: float
    phone: str


class PharmacyCreate(PharmacyBase):
    pass


class Pharmacy(PharmacyBase):
    id: int
    owner_id: int
    is_verified: bool
    is_open: bool
    created_at: datetime
    
    class Config:
        from_attributes = True


class PharmacyWithDistance(Pharmacy):
    distance_km: float


# Medicine Schemas
class MedicineBase(BaseModel):
    name: str
    generic_name: str
    manufacturer: str
    description: Optional[str] = None
    dosage_form: Optional[str] = None
    strength: Optional[str] = None
    composition: Optional[str] = None
    indications: Optional[str] = None
    requires_prescription: bool = False


class MedicineCreate(MedicineBase):
    pass


class Medicine(MedicineBase):
    id: int
    created_at: datetime
    
    class Config:
        from_attributes = True


# Inventory Schemas
class InventoryBase(BaseModel):
    medicine_id: int
    quantity: int
    price: float
    expiry_date: Optional[datetime] = None


class InventoryCreate(InventoryBase):
    pass


class InventoryUpdate(BaseModel):
    quantity: Optional[int] = None
    price: Optional[float] = None
    expiry_date: Optional[datetime] = None


class Inventory(InventoryBase):
    id: int
    pharmacy_id: int
    updated_at: Optional[datetime] = None
    medicine: Medicine
    
    class Config:
        from_attributes = True


class InventoryWithPharmacy(Inventory):
    pharmacy: Pharmacy
    distance_km: Optional[float] = None


# Order Schemas
class OrderItemBase(BaseModel):
    medicine_id: int
    quantity: int


class OrderItemCreate(OrderItemBase):
    pass


class OrderItem(OrderItemBase):
    id: int
    order_id: int
    price: float
    medicine: Medicine
    
    class Config:
        from_attributes = True


class OrderBase(BaseModel):
    pharmacy_id: int
    delivery_address: str
    delivery_latitude: float
    delivery_longitude: float
    prescription_id: Optional[int] = None
    doctor_approval_confirmed: bool = False
    is_emergency: bool = False
    notes: Optional[str] = None


class OrderCreate(OrderBase):
    items: List[OrderItemCreate]


class Order(OrderBase):
    id: int
    user_id: int
    status: OrderStatus
    total_amount: float
    distance_km: Optional[float] = None
    created_at: datetime
    updated_at: Optional[datetime] = None
    order_items: List[OrderItem]
    pharmacy: Pharmacy
    
    class Config:
        from_attributes = True


class OrderStatusUpdate(BaseModel):
    status: OrderStatus


# Search Schemas
class MedicineSearchQuery(BaseModel):
    query: str
    latitude: float
    longitude: float
    max_distance_km: float = 10.0
    symptoms: Optional[str] = None
    composition: Optional[str] = None


class MedicineAvailability(BaseModel):
    medicine: Medicine
    available_pharmacies: List[InventoryWithPharmacy]


class MedicineSuggestion(BaseModel):
    medicine: Medicine
    confidence: float
    match_reason: str


class MedicineAlternative(BaseModel):
    medicine: Medicine
    available_pharmacies: List[InventoryWithPharmacy]
    reason: str


class SmartMedicineSearchResponse(BaseModel):
    query: str
    corrected_query: Optional[str] = None
    matched_field: Optional[str] = None
    medicine: Optional[Medicine] = None
    available_pharmacies: List[InventoryWithPharmacy] = []
    alternatives: List[MedicineAlternative] = []
    suggestions: List[MedicineSuggestion] = []
    low_stock: bool = False


class Prescription(BaseModel):
    id: int
    user_id: int
    file_name: str
    mime_type: str
    status: PrescriptionStatus
    extracted_text: Optional[str] = None
    extracted_medicines: Optional[List[str]] = None
    reviewer_notes: Optional[str] = None
    verified_by: Optional[int] = None
    created_at: datetime
    updated_at: Optional[datetime] = None

    class Config:
        from_attributes = True


class PrescriptionVerifyRequest(BaseModel):
    status: PrescriptionStatus
    reviewer_notes: Optional[str] = None


class PrescriptionUploadResponse(BaseModel):
    prescription: Prescription
    extracted_candidates: List[str] = []
