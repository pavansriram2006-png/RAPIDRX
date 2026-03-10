import asyncio
from sqlalchemy.orm import Session
from database import SessionLocal, init_db
from models import User
from schemas import UserCreate
from auth import get_password_hash

# Initialize database
init_db()

async def test_registration():
    db = SessionLocal()
    try:
        # Test user data
        user_data = UserCreate(
            email="testuser99@example.com",
            username="testuser99",
            password="password123",
            full_name="Test User",
            phone="1234567890",
            role="user",
            address="123 Test St"
        )
        
        # Check if user exists
        db_user = db.query(User).filter(User.email == user_data.email).first()
        if db_user:
            print(f"User with email {user_data.email} already exists")
            return
        
        db_user = db.query(User).filter(User.username == user_data.username).first()
        if db_user:
            print(f"User with username {user_data.username} already exists")
            return
        
        # Create new user
        hashed_password = get_password_hash(user_data.password)
        db_user = User(
            email=user_data.email,
            username=user_data.username,
            hashed_password=hashed_password,
            full_name=user_data.full_name,
            phone=user_data.phone,
            role=user_data.role,
            address=user_data.address,
            latitude=user_data.latitude,
            longitude=user_data.longitude
        )
        
        db.add(db_user)
        db.commit()
        db.refresh(db_user)
        
        print(f"✓ User created successfully: {db_user.username} ({db_user.email})")
        print(f"  ID: {db_user.id}")
        print(f"  Role: {db_user.role}")
        
    except Exception as e:
        print(f"✗ Error during registration: {e}")
        import traceback
        traceback.print_exc()
    finally:
        db.close()

if __name__ == "__main__":
    asyncio.run(test_registration())
