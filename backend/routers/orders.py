from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
from database import get_db
from models import Order, OrderItem, User, Pharmacy, Inventory, OrderStatus, UserRole, Medicine, Prescription, PrescriptionStatus
from schemas import (
    OrderCreate,
    Order as OrderSchema,
    OrderStatusUpdate
)
from auth import get_current_active_user, require_role
from utils import calculate_distance

router = APIRouter()


@router.post("/", response_model=OrderSchema, status_code=status.HTTP_201_CREATED)
async def create_order(
    order: OrderCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """Create a new order"""
    # Verify pharmacy exists
    pharmacy = db.query(Pharmacy).filter(Pharmacy.id == order.pharmacy_id).first()
    if not pharmacy:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Pharmacy not found"
        )
    
    if not pharmacy.is_open:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Pharmacy is currently closed"
        )
    
    # Calculate distance
    distance_km = calculate_distance(
        pharmacy.latitude,
        pharmacy.longitude,
        order.delivery_latitude,
        order.delivery_longitude
    )
    
    # Validate inventory and calculate total
    total_amount = 0.0
    order_items_data = []
    contains_prescription_medicine = False
    
    for item in order.items:
        inventory = db.query(Inventory).filter(
            Inventory.pharmacy_id == order.pharmacy_id,
            Inventory.medicine_id == item.medicine_id
        ).first()
        
        if not inventory:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Medicine with ID {item.medicine_id} not available in this pharmacy"
            )
        
        if inventory.quantity < item.quantity:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Insufficient quantity for medicine ID {item.medicine_id}. Available: {inventory.quantity}"
            )

        medicine = db.query(Medicine).filter(Medicine.id == item.medicine_id).first()
        if medicine and medicine.requires_prescription:
            contains_prescription_medicine = True
        
        item_total = inventory.price * item.quantity
        total_amount += item_total
        
        order_items_data.append({
            "medicine_id": item.medicine_id,
            "quantity": item.quantity,
            "price": inventory.price
        })

    if contains_prescription_medicine:
        if not order.prescription_id:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Prescription is required for one or more medicines in this order"
            )

        prescription = db.query(Prescription).filter(
            Prescription.id == order.prescription_id,
            Prescription.user_id == current_user.id
        ).first()
        if not prescription:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Prescription not found"
            )

        if prescription.status != PrescriptionStatus.APPROVED:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Prescription must be approved before checkout"
            )

        if not order.doctor_approval_confirmed:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Doctor approval confirmation is required for restricted medicines"
            )
    
    # Create order
    db_order = Order(
        user_id=current_user.id,
        pharmacy_id=order.pharmacy_id,
        prescription_id=order.prescription_id,
        delivery_address=order.delivery_address,
        delivery_latitude=order.delivery_latitude,
        delivery_longitude=order.delivery_longitude,
        distance_km=round(distance_km, 2),
        doctor_approval_confirmed=order.doctor_approval_confirmed,
        is_emergency=order.is_emergency,
        notes=order.notes,
        total_amount=round(total_amount, 2),
        status=OrderStatus.PENDING
    )
    
    db.add(db_order)
    db.flush()  # Get order ID without committing
    
    # Create order items and update inventory
    for item_data in order_items_data:
        order_item = OrderItem(
            order_id=db_order.id,
            **item_data
        )
        db.add(order_item)
        
        # Reduce inventory
        inventory = db.query(Inventory).filter(
            Inventory.pharmacy_id == order.pharmacy_id,
            Inventory.medicine_id == item_data["medicine_id"]
        ).first()
        inventory.quantity -= item_data["quantity"]
    
    db.commit()
    db.refresh(db_order)
    
    return db_order


@router.get("/", response_model=List[OrderSchema])
async def get_orders(
    skip: int = 0,
    limit: int = 100,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """Get orders based on user role"""
    query = db.query(Order)
    
    if current_user.role == UserRole.USER:
        # Users see only their orders
        query = query.filter(Order.user_id == current_user.id)
    elif current_user.role in [UserRole.PHARMACY, UserRole.OWNER]:
        # Pharmacies see orders for their pharmacy
        pharmacy = db.query(Pharmacy).filter(Pharmacy.owner_id == current_user.id).first()
        if pharmacy:
            query = query.filter(Order.pharmacy_id == pharmacy.id)
        else:
            return []
    # Admins see all orders (no filter)
    
    orders = query.order_by(Order.created_at.desc()).offset(skip).limit(limit).all()
    return orders


@router.get("/{order_id}", response_model=OrderSchema)
async def get_order(
    order_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """Get order by ID"""
    order = db.query(Order).filter(Order.id == order_id).first()
    if not order:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Order not found"
        )
    
    # Check permissions
    if current_user.role == UserRole.USER and order.user_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Not enough permissions"
        )
    
    if current_user.role in [UserRole.PHARMACY, UserRole.OWNER]:
        pharmacy = db.query(Pharmacy).filter(Pharmacy.owner_id == current_user.id).first()
        if not pharmacy or order.pharmacy_id != pharmacy.id:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Not enough permissions"
            )
    
    return order


@router.put("/{order_id}/status", response_model=OrderSchema)
async def update_order_status(
    order_id: int,
    status_update: OrderStatusUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """Update order status"""
    order = db.query(Order).filter(Order.id == order_id).first()
    if not order:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Order not found"
        )
    
    # Only pharmacy or admin can update status
    if current_user.role == UserRole.USER:
        # Users can only cancel their own pending orders
        if status_update.status != OrderStatus.CANCELLED or order.user_id != current_user.id:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Not enough permissions"
            )
        if order.status != OrderStatus.PENDING:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Can only cancel pending orders"
            )
    
    if current_user.role in [UserRole.PHARMACY, UserRole.OWNER]:
        pharmacy = db.query(Pharmacy).filter(Pharmacy.owner_id == current_user.id).first()
        if not pharmacy or order.pharmacy_id != pharmacy.id:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Not enough permissions"
            )
    
    # If order is cancelled, restore inventory
    if status_update.status == OrderStatus.CANCELLED and order.status != OrderStatus.CANCELLED:
        for item in order.order_items:
            inventory = db.query(Inventory).filter(
                Inventory.pharmacy_id == order.pharmacy_id,
                Inventory.medicine_id == item.medicine_id
            ).first()
            if inventory:
                inventory.quantity += item.quantity
    
    order.status = status_update.status
    db.commit()
    db.refresh(order)
    
    return order


@router.delete("/{order_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_order(
    order_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role([UserRole.ADMIN]))
):
    """Delete order (Admin only)"""
    order = db.query(Order).filter(Order.id == order_id).first()
    if not order:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Order not found"
        )
    
    db.delete(order)
    db.commit()
    
    return None
