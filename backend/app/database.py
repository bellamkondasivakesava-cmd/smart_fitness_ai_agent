import os
from sqlalchemy import create_engine
from sqlalchemy.orm import declarative_base, sessionmaker
from app.config import DATABASE_URL

# Dynamically resolve absolute path for SQLite
db_url = DATABASE_URL
if db_url.startswith("sqlite:///"):
    relative_path = db_url.replace("sqlite:///", "")
    abs_path = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", relative_path))
    os.makedirs(os.path.dirname(abs_path), exist_ok=True)
    # Format Windows backslashes to forward slashes for SQLite URI syntax
    abs_path_formatted = abs_path.replace("\\", "/")
    db_url = f"sqlite:///{abs_path_formatted}"
    print(f"Database resolved to absolute path: {db_url}")

engine = create_engine(
    db_url, 
    connect_args={"check_same_thread": False} if db_url.startswith("sqlite") else {}
)

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

Base = declarative_base()

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
