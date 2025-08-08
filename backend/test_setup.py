"""
Simple test script to verify the backend setup
"""

def test_imports():
    """Test that all imports work correctly."""
    try:
        from app.main import app
        print("✅ Main app import successful")
        
        from app.database import SessionLocal, engine
        print("✅ Database imports successful")
        
        from app.models import User, AcademicRecord, Course
        print("✅ Models import successful")
        
        from app.schemas import UserCreate, AcademicRecordCreate, CourseCreate
        print("✅ Schemas import successful")
        
        print("\n🎉 All imports successful! Backend setup is working correctly.")
        return True
        
    except Exception as e:
        print(f"❌ Import error: {e}")
        return False

def test_database_connection():
    """Test database connection."""
    try:
        from app.database import SessionLocal
        db = SessionLocal()
        db.close()
        print("✅ Database connection successful")
        return True
    except Exception as e:
        print(f"❌ Database connection error: {e}")
        return False

if __name__ == "__main__":
    print("Testing backend setup...\n")
    
    imports_ok = test_imports()
    db_ok = test_database_connection()
    
    if imports_ok and db_ok:
        print("\n🚀 Backend is ready to run!")
        print("Next steps:")
        print("1. Install dependencies: pip install -r requirements.txt")
        print("2. Create database: python create_db.py")
        print("3. Start server: uvicorn app.main:app --reload")
    else:
        print("\n❌ Backend setup has issues. Please check the errors above.")
