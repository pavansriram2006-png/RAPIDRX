import { useState, useEffect, useCallback } from 'react'
import { useParams } from 'react-router-dom'
import { orderAPI, createWebSocket } from '../services/api'
import { useAuth } from '../context/AuthContext'

function OrderTracking() {
  const { orderId } = useParams()
  const { token } = useAuth()
  const [order, setOrder] = useState(null)
  const [loading, setLoading] = useState(true)
  const [wsConnected, setWsConnected] = useState(false)

  const loadOrder = useCallback(async () => {
    try {
      const response = await orderAPI.getOrder(orderId)
      setOrder(response.data)
    } catch (error) {
      console.error('Failed to load order:', error)
    } finally {
      setLoading(false)
    }
  }, [orderId])

  useEffect(() => {
    loadOrder()
    
    // Setup WebSocket connection
    if (token) {
      const ws = createWebSocket(`/orders/${orderId}`, token)
      
      ws.onopen = () => {
        console.log('WebSocket connected')
        setWsConnected(true)
      }
      
      ws.onmessage = (event) => {
        const data = JSON.parse(event.data)
        if (data.type === 'order_update') {
          // Update order with new data
          loadOrder()
        }
      }
      
      ws.onerror = (error) => {
        console.error('WebSocket error:', error)
      }
      
      ws.onclose = () => {
        console.log('WebSocket disconnected')
        setWsConnected(false)
      }
      
      return () => {
        ws.close()
      }
    }
  }, [orderId, token, loadOrder])

  const getStatusClass = (status) => {
    return `status-badge status-${status.toLowerCase()}`
  }

  if (loading) {
    return <div className="page"><div className="loading">Loading...</div></div>
  }

  if (!order) {
    return <div className="page"><div className="alert alert-error">Order not found</div></div>
  }

  return (
    <div className="page">
      <div className="page-header">
        <h1>Order #{order.id}</h1>
        <span className={getStatusClass(order.status)}>
          {order.status.replace('_', ' ').toUpperCase()}
        </span>
        {wsConnected && <span className="ws-indicator"> 🟢 Live</span>}
      </div>

      <div className="grid grid-2">
        <div className="card">
          <h3>Order Details</h3>
          <div className="order-details">
            <p><strong>Status:</strong> {order.status.replace('_', ' ')}</p>
            <p><strong>Total Amount:</strong> ₹{order.total_amount.toFixed(2)}</p>
            <p><strong>Emergency:</strong> {order.is_emergency ? 'Yes' : 'No'}</p>
            <p><strong>Distance:</strong> {order.distance_km} km</p>
            <p><strong>Created:</strong> {new Date(order.created_at).toLocaleString()}</p>
          </div>
        </div>

        <div className="card">
          <h3>Pharmacy Information</h3>
          <div className="pharmacy-details">
            <p><strong>Name:</strong> {order.pharmacy.name}</p>
            <p><strong>Address:</strong> {order.pharmacy.address}</p>
            <p><strong>Phone:</strong> {order.pharmacy.phone}</p>
          </div>
        </div>
      </div>

      <div className="card">
        <h3>Delivery Address</h3>
        <p>{order.delivery_address}</p>
      </div>

      <div className="card">
        <h3>Order Items</h3>
        <div className="order-items">
          {order.order_items.map((item) => (
            <div key={item.id} className="order-item">
              <div>
                <strong>{item.medicine.name}</strong>
                <p>{item.medicine.strength} - {item.medicine.dosage_form}</p>
              </div>
              <div>
                <p>Qty: {item.quantity}</p>
                <p>₹{item.price.toFixed(2)} each</p>
                <p><strong>₹{(item.price * item.quantity).toFixed(2)}</strong></p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {order.notes && (
        <div className="card">
          <h3>Notes</h3>
          <p>{order.notes}</p>
        </div>
      )}
    </div>
  )
}

export default OrderTracking
