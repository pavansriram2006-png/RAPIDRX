from pydantic import BaseModel, EmailStr, Field
from typing import Optional, List
from datetime import datetime
from models import UserRole, OrderStatus


# User Schemas
class UserBase(BaseModel):
    email: EmailStr
    username: str
    full_name: str
    phone: str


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


class MedicineAvailability(BaseModel):
    medicine: Medicine
    available_pharmacies: List[InventoryWithPharmacy]
