#!/usr/bin/env python3

import sys
print(f"Python version: {sys.version}")

try:
    from pydantic_settings import BaseSettings
    print("✅ pydantic_settings import successful")
except ImportError as e:
    print(f"❌ pydantic_settings import failed: {e}")

try:
    from pydantic import BaseModel
    print("✅ pydantic import successful")
except ImportError as e:
    print(f"❌ pydantic import failed: {e}")

try:
    from app.database import settings
    print("✅ database settings import successful")
except ImportError as e:
    print(f"❌ database settings import failed: {e}")

try:
    from app.main import app
    print("✅ app.main import successful")
except ImportError as e:
    print(f"❌ app.main import failed: {e}")

print("Test completed!")
