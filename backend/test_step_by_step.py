print("Testing backend imports step by step...")

print("1. Testing basic imports...")
try:
    import sys
    import os
    print("✅ Basic imports successful")
except Exception as e:
    print(f"❌ Basic imports failed: {e}")
    exit(1)

print("2. Testing SQLAlchemy...")
try:
    from sqlalchemy import create_engine
    from sqlalchemy.ext.declarative import declarative_base
    from sqlalchemy.orm import sessionmaker
    print("✅ SQLAlchemy imports successful")
except Exception as e:
    print(f"❌ SQLAlchemy imports failed: {e}")
    exit(1)

print("3. Testing dotenv...")
try:
    from dotenv import load_dotenv
    load_dotenv()
    print("✅ dotenv import successful")
except Exception as e:
    print(f"❌ dotenv import failed: {e}")
    exit(1)

print("4. Testing FastAPI...")
try:
    from fastapi import FastAPI
    print("✅ FastAPI import successful")
except Exception as e:
    print(f"❌ FastAPI import failed: {e}")
    exit(1)

print("5. Testing database configuration...")
try:
    from app.database import settings
    print("✅ Database settings import successful")
except Exception as e:
    print(f"❌ Database settings import failed: {e}")
    exit(1)

print("6. Testing main app...")
try:
    from app.main import app
    print("✅ Main app import successful")
except Exception as e:
    print(f"❌ Main app import failed: {e}")
    exit(1)

print("🎉 All imports successful! The backend should work now.")
