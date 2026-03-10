import { Link } from 'react-router-dom'
import './Home.css'

function Home() {
  return (
    <div className="home">
      <section className="hero">
        <div className="container">
          <div className="hero-content">
            <h1>RapidRx</h1>
            <p className="hero-subtitle">
              Real-Time Emergency Medicine Access & Hyper-Local Delivery Network
            </p>
            <p className="hero-description">
              Find medicines in nearby pharmacies instantly and get emergency delivery 
              to your doorstep. Save time during medical emergencies.
            </p>
            <div className="hero-buttons">
              <Link to="/register" className="btn btn-primary btn-large">
                Get Started
              </Link>
              <Link to="/search" className="btn btn-secondary btn-large">
                Search Medicines
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="features">
        <div className="container">
          <h2>Why Choose RapidRx?</h2>
          <div className="features-grid">
            <div className="feature-card">
              <div className="feature-icon">🔍</div>
              <h3>Real-Time Search</h3>
              <p>Search for medicines and view live stock availability from nearby pharmacies</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">📍</div>
              <h3>Location-Based</h3>
              <p>Find pharmacies near you with accurate distance calculations and mapping</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">🚑</div>
              <h3>Emergency Delivery</h3>
              <p>Get urgent medicines delivered quickly with priority handling</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">📱</div>
              <h3>Live Tracking</h3>
              <p>Track your order in real-time from preparation to delivery</p>
            </div>
          </div>
        </div>
      </section>

      <section className="how-it-works">
        <div className="container">
          <h2>How It Works</h2>
          <div className="steps">
            <div className="step">
              <div className="step-number">1</div>
              <h3>Search</h3>
              <p>Enter the medicine name you need</p>
            </div>
            <div className="step">
              <div className="step-number">2</div>
              <h3>Find</h3>
              <p>View available pharmacies near you with prices</p>
            </div>
            <div className="step">
              <div className="step-number">3</div>
              <h3>Order</h3>
              <p>Place your order with one click</p>
            </div>
            <div className="step">
              <div className="step-number">4</div>
              <h3>Track</h3>
              <p>Monitor delivery status in real-time</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}

export default Home
