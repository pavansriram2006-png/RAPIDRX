from fastapi import WebSocket
from typing import Dict, List


class ConnectionManager:
    """Manages WebSocket connections for real-time order tracking"""
    
    def __init__(self):
        # Store connections: {order_id: [websockets]}
        self.active_connections: Dict[int, List[WebSocket]] = {}
        # Store user connections: {user_id: [websockets]}
        self.user_connections: Dict[int, List[WebSocket]] = {}
        # Store pharmacy connections: {pharmacy_id: [websockets]}
        self.pharmacy_connections: Dict[int, List[WebSocket]] = {}
    
    async def connect(self, websocket: WebSocket, order_id: int = None, user_id: int = None, pharmacy_id: int = None):
        """Accept and store a WebSocket connection"""
        await websocket.accept()
        
        if order_id is not None:
            if order_id not in self.active_connections:
                self.active_connections[order_id] = []
            self.active_connections[order_id].append(websocket)
        
        if user_id is not None:
            if user_id not in self.user_connections:
                self.user_connections[user_id] = []
            self.user_connections[user_id].append(websocket)
        
        if pharmacy_id is not None:
            if pharmacy_id not in self.pharmacy_connections:
                self.pharmacy_connections[pharmacy_id] = []
            self.pharmacy_connections[pharmacy_id].append(websocket)
    
    def disconnect(self, websocket: WebSocket, order_id: int = None, user_id: int = None, pharmacy_id: int = None):
        """Remove a WebSocket connection"""
        if order_id is not None and order_id in self.active_connections:
            if websocket in self.active_connections[order_id]:
                self.active_connections[order_id].remove(websocket)
            if not self.active_connections[order_id]:
                del self.active_connections[order_id]
        
        if user_id is not None and user_id in self.user_connections:
            if websocket in self.user_connections[user_id]:
                self.user_connections[user_id].remove(websocket)
            if not self.user_connections[user_id]:
                del self.user_connections[user_id]
        
        if pharmacy_id is not None and pharmacy_id in self.pharmacy_connections:
            if websocket in self.pharmacy_connections[pharmacy_id]:
                self.pharmacy_connections[pharmacy_id].remove(websocket)
            if not self.pharmacy_connections[pharmacy_id]:
                del self.pharmacy_connections[pharmacy_id]
    
    async def send_personal_message(self, message: str, websocket: WebSocket):
        """Send a message to a specific WebSocket connection"""
        await websocket.send_text(message)
    
    async def broadcast_to_order(self, message: str, order_id: int):
        """Broadcast a message to all connections watching an order"""
        if order_id in self.active_connections:
            for connection in self.active_connections[order_id]:
                try:
                    await connection.send_text(message)
                except:
                    # Connection closed, will be cleaned up on disconnect
                    pass
    
    async def broadcast_to_user(self, message: str, user_id: int):
        """Broadcast a message to all connections of a user"""
        if user_id in self.user_connections:
            for connection in self.user_connections[user_id]:
                try:
                    await connection.send_text(message)
                except:
                    pass
    
    async def broadcast_to_pharmacy(self, message: str, pharmacy_id: int):
        """Broadcast a message to all connections of a pharmacy"""
        if pharmacy_id in self.pharmacy_connections:
            for connection in self.pharmacy_connections[pharmacy_id]:
                try:
                    await connection.send_text(message)
                except:
                    pass
    
    async def notify_order_update(self, order_id: int, order_data: dict):
        """Notify all connections about an order update"""
        import json
        message = json.dumps({
            "type": "order_update",
            "order_id": order_id,
            "data": order_data
        })
        await self.broadcast_to_order(message, order_id)
    
    async def notify_new_order(self, pharmacy_id: int, order_data: dict):
        """Notify pharmacy about a new order"""
        import json
        message = json.dumps({
            "type": "new_order",
            "data": order_data
        })
        await self.broadcast_to_pharmacy(message, pharmacy_id)


# Global connection manager instance
manager = ConnectionManager()
