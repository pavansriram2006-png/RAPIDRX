# RapidRx - Real-Time Emergency Medicine Access & Hyper-Local Delivery Network

A comprehensive web-based platform for real-time emergency medicine delivery with location-based pharmacy search and live order tracking.

## Features

### Core Functionality
- **Real-Time Medicine Search**: Search for medicines and view live stock availability from nearby pharmacies
- **Geolocation-Based**: Automatically find pharmacies near you with accurate distance calculations
- **Emergency Delivery**: Priority handling for urgent medicine requirements
- **Live Order Tracking**: Real-time order status updates via WebSockets
- **Role-Based Access**: Separate interfaces for Users, Pharmacies, and Admins

### Technical Features
- **Backend**: FastAPI with Python
- **Frontend**: React with Vite
- **Database**: MySQL with SQLAlchemy ORM
- **Real-Time Communication**: WebSockets for live updates
- **Authentication**: JWT-based secure authentication
- **Geospatial**: Distance calculation using geopy

## Project Structure

```
RapidRx/
├── backend/
│   ├── main.py                 # FastAPI application entry point
│   ├── models.py               # SQLAlchemy database models
│   ├── schemas.py              # Pydantic schemas
│   ├── database.py             # Database configuration
│   ├── auth.py                 # Authentication utilities
│   ├── config.py               # Application settings
│   ├── utils.py                # Helper functions (geolocation)
│   ├── requirements.txt        # Python dependencies
│   ├── routers/
│   │   ├── auth.py            # Authentication routes
│   │   ├── users.py           # User management routes
│   │   ├── pharmacies.py      # Pharmacy management routes
│   │   ├── medicines.py       # Medicine search routes
│   │   └── orders.py          # Order management routes
│   └── websocket/
│       ├── connection_manager.py  # WebSocket connection handler
│       └── websocket_router.py    # WebSocket endpoints
├── frontend/
│   ├── src/
│   │   ├── components/        # React components
│   │   ├── pages/             # Page components
│   │   ├── context/           # React context (Auth)
│   │   ├── services/          # API services
│   │   ├── App.jsx            # Main App component
│   │   └── main.jsx           # Entry point
│   ├── package.json
│   └── vite.config.js
└── database/
    ├── schema.sql             # Database schema
    └── sample_data.sql        # Sample data for testing
```

## Installation & Setup

### Prerequisites
- Python 3.8+
- Node.js 16+
- MySQL 8.0+

**Note**: For detailed MySQL installation and configuration, see [MYSQL_SETUP.md](MYSQL_SETUP.md)

### Backend Setup

1. Navigate to backend directory:
```bash
cd backend
```

2. Create and activate virtual environment:
```bash
python -m venv venv
.\venv\Scripts\activate  # Windows
source venv/bin/activate  # Linux/Mac
```

3. Install dependencies:
```bash
pip install -r requirements.txt
```

4. Create `.env` file from `.env.example`:
```bash
cp .env.example .env
```

5. Update `.env` with your configuration:
```
DATABASE_URL=mysql+pymysql://username:password@localhost:3306/rapidrx
SECRET_KEY=your-secret-key-here
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=30
```

6. Set up MySQL database:
```bash
# Create database
mysql -u root -p -e "CREATE DATABASE rapidrx;"

# Run schema
mysql -u root -p rapidrx < ../database/schema.sql

# (Optional) Load sample data
mysql -u root -p rapidrx < ../database/sample_data.sql
```

7. Run the backend:
```bash
python main.py
# or
uvicorn main:app --reload
```

Backend will be available at: `http://localhost:8000`
API Documentation: `http://localhost:8000/docs`

### Frontend Setup

1. Navigate to frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Create `.env` file (optional):
```
VITE_API_URL=http://localhost:8000/api
VITE_WS_URL=ws://localhost:8000/api/ws
```

4. Run the frontend:
```bash
npm run dev
```

Frontend will be available at: `http://localhost:3000`

## User Roles & Access

### User
- Search for medicines
- View nearby pharmacies
- Place orders
- Track order status in real-time

### Pharmacy
- Register pharmacy with location
- Manage medicine inventory
- View and update order status
- Receive real-time order notifications

### Admin
- Verify pharmacies
- Manage users and pharmacies
- View all orders and analytics
- Manage medicine catalog

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user

### Medicines
- `GET /api/medicines` - List all medicines
- `POST /api/medicines/search-nearby` - Search medicines in nearby pharmacies
- `GET /api/medicines/{id}/availability` - Check medicine availability

### Pharmacies
- `GET /api/pharmacies/nearby` - Find nearby pharmacies
- `POST /api/pharmacies` - Create pharmacy (requires pharmacy role)
- `GET /api/pharmacies/{id}/inventory` - View pharmacy inventory

### Orders
- `POST /api/orders` - Create new order
- `GET /api/orders` - List user orders
- `GET /api/orders/{id}` - Get order details
- `PUT /api/orders/{id}/status` - Update order status

### WebSocket
- `WS /api/ws/orders/{order_id}` - Real-time order tracking
- `WS /api/ws/pharmacy/{pharmacy_id}` - Pharmacy order notifications

## Database Schema

### Main Tables
- **users**: User accounts with roles
- **pharmacies**: Pharmacy information and location
- **medicines**: Medicine catalog
- **inventory**: Pharmacy stock levels
- **orders**: Order information
- **order_items**: Items in each order

## Technologies Used

### Backend
- **FastAPI**: Modern Python web framework
- **SQLAlchemy**: SQL toolkit and ORM
- **MySQL**: Relational database
- **PyMySQL**: MySQL driver for Python
- **Pydantic**: Data validation
- **python-jose**: JWT authentication
- **passlib**: Password hashing
- **geopy**: Geolocation calculations
- **WebSockets**: Real-time communication

### Frontend
- **React**: UI library
- **React Router**: Navigation
- **Axios**: HTTP client
- **Vite**: Build tool
- **Leaflet**: Maps (optional)

## Sample Credentials (from sample_data.sql)

After loading sample data, you can use these credentials:

**Admin:**
- Username: `admin`
- Password: `password123`

**Pharmacy:**
- Username: `pharmacy1`
- Password: `password123`

**User:**
- Username: `user1`
- Password: `password123`

## Features in Development

- Pharmacy dashboard with real-time inventory management
- Admin analytics dashboard
- Payment integration
- Delivery partner tracking
- Push notifications
- Mobile app (React Native)
- Advanced map integration with route optimization

## License

MIT License

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## Support

For issues and questions, please create an issue in the repository.
