# Quick Start Guide

## Setup Instructions

### 1. Database Setup

```bash
# Create MySQL database
mysql -u root -p -e "CREATE DATABASE rapidrx CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"

# Run schema
mysql -u root -p rapidrx < database/schema.sql

# Load sample data (optional)
mysql -u root -p rapidrx < database/sample_data.sql
```

### 2. Backend Setup

```bash
cd backend

# Create virtual environment
python -m venv venv
.\venv\Scripts\activate  # Windows

# Install dependencies
pip install -r requirements.txt

# Copy environment file
copy .env.example .env

# Edit .env with your database credentials

# Run server
python main.py
```

Backend runs on: http://localhost:8000
API Docs: http://localhost:8000/docs

### 3. Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Copy environment file (optional)
copy .env.example .env

# Run development server
npm run dev
```

Frontend runs on: http://localhost:3000

## Default Credentials

**Admin:**
- Username: admin
- Password: password123

**Pharmacy:**
- Username: pharmacy1
- Password: password123

**User:**
- Username: user1
- Password: password123

## Testing the Application

1. **Register a new user:**
   - Go to http://localhost:3000/register
   - Fill in the form and select role

2. **Search for medicines:**
   - Login and navigate to "Search Medicines"
   - Allow location access
   - Search for "Paracetamol" or "Aspirin"

3. **View nearby pharmacies:**
   - See available pharmacies with stock and prices
   - View distances from your location

4. **Place an order:**
   - Click "Order Now" on a pharmacy
   - Track your order in real-time

## Architecture Overview

- **Frontend (React)**: User interface with real-time updates
- **Backend (FastAPI)**: RESTful API with WebSocket support
- **Database (MySQL)**: Relational data storage with InnoDB engine
- **WebSocket**: Real-time order tracking and notifications

## Key Features to Test

✓ User registration and authentication
✓ Medicine search with geolocation
✓ Nearby pharmacy discovery
✓ Real-time inventory viewing
✓ Order placement
✓ Live order tracking (WebSocket)
✓ Role-based access control
