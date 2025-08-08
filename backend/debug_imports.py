import sys
import os
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

print("Testing imports...")

try:
    print("Testing pydantic_settings...")
    from pydantic_settings import BaseSettings
    print("✅ pydantic_settings import successful")
except ImportError as e:
    print(f"❌ pydantic_settings import failed: {e}")
    try:
        from pydantic import BaseSettings
        print("✅ pydantic BaseSettings import successful")
    except ImportError as e2:
        print(f"❌ pydantic BaseSettings import failed: {e2}")

try:
    print("Testing database...")
    from app.database import settings
    print("✅ database settings import successful")
except ImportError as e:
    print(f"❌ database settings import failed: {e}")

try:
    print("Testing uvicorn...")
    import uvicorn
    print("✅ uvicorn import successful")
except ImportError as e:
    print(f"❌ uvicorn import failed: {e}")

print("All tests completed!")
