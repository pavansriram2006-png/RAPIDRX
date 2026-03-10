"""
Database Connection Test Script
Run this to verify MySQL database connection with the backend
"""
from sqlalchemy import create_engine, text
from sqlalchemy.exc import OperationalError
import sys
import os

# Add parent directory to path to import config
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

try:
    from config import settings
    
    print("=" * 60)
    print("RapidRx Database Connection Test")
    print("=" * 60)
    print(f"\nDatabase URL: {settings.DATABASE_URL.replace(settings.DATABASE_URL.split('@')[0].split('//')[1], '***:***')}")
    print("\nAttempting to connect...")
    
    # Create engine
    engine = create_engine(settings.DATABASE_URL)
    
    # Test connection
    with engine.connect() as connection:
        print("✓ Database connection successful!\n")
        
        # Test queries
        print("Testing database queries...")
        
        # Check MySQL version
        result = connection.execute(text("SELECT VERSION() as version"))
        version = result.fetchone()
        print(f"✓ MySQL Version: {version[0]}")
        
        # List all tables
        result = connection.execute(text("SHOW TABLES"))
        tables = result.fetchall()
        print(f"\n✓ Tables in database ({len(tables)}):")
        for table in tables:
            print(f"  - {table[0]}")
        
        # Count records in each table
        if tables:
            print("\n✓ Record counts:")
            for table in tables:
                table_name = table[0]
                result = connection.execute(text(f"SELECT COUNT(*) FROM {table_name}"))
                count = result.fetchone()[0]
                print(f"  - {table_name}: {count} records")
        
        print("\n" + "=" * 60)
        print("✓ All tests passed! Database is properly connected.")
        print("=" * 60)

except ImportError as e:
    print("✗ Error: Could not import config module")
    print(f"  Make sure you're running this from the backend directory")
    print(f"  Error: {e}")
    sys.exit(1)

except OperationalError as e:
    print("✗ Database Connection Failed!")
    print(f"\nError: {e}")
    print("\nPossible issues:")
    print("1. MySQL server is not running")
    print("2. Database 'rapidrx' does not exist")
    print("3. Incorrect username or password in .env file")
    print("4. Wrong host or port in DATABASE_URL")
    print("\nTo fix:")
    print("1. Start MySQL: net start MySQL80 (Windows) or systemctl start mysql (Linux)")
    print("2. Create database: mysql -u root -p -e 'CREATE DATABASE rapidrx;'")
    print("3. Check your backend/.env file for correct credentials")
    sys.exit(1)

except Exception as e:
    print(f"✗ Unexpected error: {e}")
    sys.exit(1)
