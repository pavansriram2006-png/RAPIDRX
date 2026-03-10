from fastapi import APIRouter, WebSocket, WebSocketDisconnect, Depends, Query
from sqlalchemy.orm import Session
from typing import Optional
import json
from database import get_db
from models import Order, User
from .connection_manager import manager
from jose import JWTError, jwt
from config import settings

router = APIRouter()


async def get_current_user_ws(token: str, db: Session) -> Optional[User]:
    """Get current user from WebSocket token"""
    try:
        payload = jwt.decode(token, settings.SECRET_KEY, algorithms=[settings.ALGORITHM])
        username: str = payload.get("sub")
        if username is None:
            return None
        
        user = db.query(User).filter(User.username == username).first()
        return user
    except JWTError:
        return None


@router.websocket("/orders/{order_id}")
async def websocket_order_tracking(
    websocket: WebSocket,
    order_id: int,
    token: str = Query(...),
    db: Session = Depends(get_db)
):
    """WebSocket endpoint for real-time order tracking"""
    # Authenticate user
    current_user = await get_current_user_ws(token, db)
    if not current_user:
        await websocket.close(code=1008, reason="Unauthorized")
        return
    
    # Verify order exists and user has access
    order = db.query(Order).filter(Order.id == order_id).first()
    if not order:
        await websocket.close(code=1008, reason="Order not found")
        return
    
    # Check if user has access to this order
    if order.user_id != current_user.id and current_user.role.value != "admin":
        # Check if user is the pharmacy owner
        if current_user.role.value == "pharmacy":
            from models import Pharmacy
            pharmacy = db.query(Pharmacy).filter(Pharmacy.owner_id == current_user.id).first()
            if not pharmacy or order.pharmacy_id != pharmacy.id:
                await websocket.close(code=1008, reason="Forbidden")
                return
        else:
            await websocket.close(code=1008, reason="Forbidden")
            return
    
    # Connect
    await manager.connect(websocket, order_id=order_id)
    
    try:
        # Send initial order data
        order_data = {
            "id": order.id,
            "status": order.status.value,
            "total_amount": order.total_amount,
            "delivery_address": order.delivery_address,
            "is_emergency": order.is_emergency,
            "created_at": order.created_at.isoformat() if order.created_at else None,
            "updated_at": order.updated_at.isoformat() if order.updated_at else None
        }
        await manager.send_personal_message(
            json.dumps({"type": "initial_data", "data": order_data}),
            websocket
        )
        
        # Keep connection alive and handle messages
        while True:
            data = await websocket.receive_text()
            # Echo back or handle specific commands if needed
            await manager.send_personal_message(
                json.dumps({"type": "echo", "message": "Message received"}),
                websocket
            )
    
    except WebSocketDisconnect:
        manager.disconnect(websocket, order_id=order_id)


@router.websocket("/user/{user_id}")
async def websocket_user_notifications(
    websocket: WebSocket,
    user_id: int,
    token: str = Query(...),
    db: Session = Depends(get_db)
):
    """WebSocket endpoint for user notifications"""
    # Authenticate user
    current_user = await get_current_user_ws(token, db)
    if not current_user:
        await websocket.close(code=1008, reason="Unauthorized")
        return
    
    # Verify user has access
    if current_user.id != user_id and current_user.role.value != "admin":
        await websocket.close(code=1008, reason="Forbidden")
        return
    
    # Connect
    await manager.connect(websocket, user_id=user_id)
    
    try:
        # Send connection confirmation
        await manager.send_personal_message(
            json.dumps({"type": "connected", "message": "Connected to notifications"}),
            websocket
        )
        
        # Keep connection alive
        while True:
            data = await websocket.receive_text()
            # Handle ping/pong or other messages
            if data == "ping":
                await manager.send_personal_message(
                    json.dumps({"type": "pong"}),
                    websocket
                )
    
    except WebSocketDisconnect:
        manager.disconnect(websocket, user_id=user_id)


@router.websocket("/pharmacy/{pharmacy_id}")
async def websocket_pharmacy_orders(
    websocket: WebSocket,
    pharmacy_id: int,
    token: str = Query(...),
    db: Session = Depends(get_db)
):
    """WebSocket endpoint for pharmacy to receive new orders"""
    # Authenticate user
    current_user = await get_current_user_ws(token, db)
    if not current_user:
        await websocket.close(code=1008, reason="Unauthorized")
        return
    
    # Verify user has access to this pharmacy
    if current_user.role.value == "pharmacy":
        from models import Pharmacy
        pharmacy = db.query(Pharmacy).filter(
            Pharmacy.id == pharmacy_id,
            Pharmacy.owner_id == current_user.id
        ).first()
        if not pharmacy:
            await websocket.close(code=1008, reason="Forbidden")
            return
    elif current_user.role.value != "admin":
        await websocket.close(code=1008, reason="Forbidden")
        return
    
    # Connect
    await manager.connect(websocket, pharmacy_id=pharmacy_id)
    
    try:
        # Send connection confirmation
        await manager.send_personal_message(
            json.dumps({"type": "connected", "message": "Connected to pharmacy orders"}),
            websocket
        )
        
        # Keep connection alive
        while True:
            data = await websocket.receive_text()
            # Handle ping/pong or other messages
            if data == "ping":
                await manager.send_personal_message(
                    json.dumps({"type": "pong"}),
                    websocket
                )
    
    except WebSocketDisconnect:
        manager.disconnect(websocket, pharmacy_id=pharmacy_id)
