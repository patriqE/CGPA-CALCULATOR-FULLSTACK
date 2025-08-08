"""
Database initialization script
Run this script to create the database tables
"""

from app.database import engine, Base
from app.models import User, AcademicRecord, Course, University

def create_tables():
    """Create all database tables."""
    print("Creating database tables...")
    Base.metadata.create_all(bind=engine)
    print("Database tables created successfully!")

if __name__ == "__main__":
    create_tables()
