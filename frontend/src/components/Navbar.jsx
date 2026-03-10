import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import './Navbar.css'

function Navbar() {
  const { user, logout } = useAuth()

  return (
    <nav className="navbar">
      <div className="container">
        <div className="navbar-content">
          <Link to="/" className="navbar-brand">
            <h2>RapidRx</h2>
          </Link>
          
          <div className="navbar-links">
            {user ? (
              <>
                <Link to="/dashboard">Dashboard</Link>
                <Link to="/search">Search Medicines</Link>
                {(user.role === 'pharmacy' || user.role === 'owner') && <Link to="/pharmacy">Pharmacy</Link>}
                {user.role === 'admin' && <Link to="/admin">Admin</Link>}
                <span className="user-info">{user.username} ({user.role})</span>
                <button onClick={logout} className="btn btn-secondary">Logout</button>
              </>
            ) : (
              <>
                <Link to="/login">Login</Link>
                <Link to="/register">Register</Link>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  )
}

export default Navbar
