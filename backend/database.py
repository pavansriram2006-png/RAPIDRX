from sqlalchemy import create_engine, inspect, text
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker
from config import settings

engine = create_engine(settings.DATABASE_URL)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

Base = declarative_base()


def get_db():
    """Dependency to get database session"""
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


def init_db():
    """Initialize database tables"""
    Base.metadata.create_all(bind=engine)

    # Backward-compatible migration for existing deployments.
    inspector = inspect(engine)
    table_names = inspector.get_table_names()
    if "users" in table_names:
        user_columns = {column["name"] for column in inspector.get_columns("users")}
        if "preferred_language" not in user_columns:
            with engine.begin() as connection:
                connection.execute(
                    text(
                        "ALTER TABLE users ADD COLUMN preferred_language VARCHAR(50) NOT NULL DEFAULT 'english'"
                    )
                )

    if "medicines" in table_names:
        medicine_columns = {column["name"] for column in inspector.get_columns("medicines")}
        with engine.begin() as connection:
            if "composition" not in medicine_columns:
                connection.execute(text("ALTER TABLE medicines ADD COLUMN composition TEXT NULL"))
            if "indications" not in medicine_columns:
                connection.execute(text("ALTER TABLE medicines ADD COLUMN indications TEXT NULL"))

    if "orders" in table_names:
        order_columns = {column["name"] for column in inspector.get_columns("orders")}
        with engine.begin() as connection:
            if "prescription_id" not in order_columns:
                connection.execute(text("ALTER TABLE orders ADD COLUMN prescription_id INT NULL"))
            if "doctor_approval_confirmed" not in order_columns:
                connection.execute(
                    text("ALTER TABLE orders ADD COLUMN doctor_approval_confirmed BOOLEAN NOT NULL DEFAULT FALSE")
                )
