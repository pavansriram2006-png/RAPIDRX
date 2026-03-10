import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { orderAPI } from '../services/api'

function Dashboard() {
  const { user } = useAuth()
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadOrders()
  }, [])

  const loadOrders = async () => {
    try {
      const response = await orderAPI.getOrders()
      setOrders(response.data)
    } catch (error) {
      console.error('Failed to load orders:', error)
    } finally {
      setLoading(false)
    }
  }

  const getStatusClass = (status) => {
    return `status-badge status-${status.toLowerCase()}`
  }

  if (loading) {
    return <div className="page"><div className="loading">Loading...</div></div>
  }

  return (
    <div className="page">
      <div className="page-header">
        <h1>Welcome, {user?.full_name}!</h1>
        <p>View and manage your orders</p>
      </div>

      <div className="dashboard-actions">
        <Link to="/search" className="btn btn-primary">
          Search Medicines
        </Link>
      </div>

      <div className="orders-section">
        <h2>Your Orders</h2>
        {orders.length === 0 ? (
          <div className="card">
            <p>No orders yet. <Link to="/search">Search for medicines</Link> to place your first order.</p>
          </div>
        ) : (
          <div className="orders-list">
            {orders.map((order) => (
              <div key={order.id} className="order-card">
                <div className="order-header">
                  <div>
                    <h3>Order #{order.id}</h3>
                    <span className={getStatusClass(order.status)}>
                      {order.status.replace('_', ' ').toUpperCase()}
                    </span>
                  </div>
                  <div className="order-amount">₹{order.total_amount.toFixed(2)}</div>
                </div>
                <div className="order-details">
                  <p><strong>Pharmacy:</strong> {order.pharmacy.name}</p>
                  <p><strong>Delivery Address:</strong> {order.delivery_address}</p>
                  <p><strong>Emergency:</strong> {order.is_emergency ? 'Yes' : 'No'}</p>
                  <p><strong>Distance:</strong> {order.distance_km} km</p>
                  <p><strong>Items:</strong> {order.order_items.length}</p>
                </div>
                <div className="order-actions">
                  <Link to={`/orders/${order.id}`} className="btn btn-secondary">
                    Track Order
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export default Dashboard
