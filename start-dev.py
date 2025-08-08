#!/usr/bin/env python3
"""
CGPA Calculator Development Server Launcher
Starts both backend and frontend servers
"""

import subprocess
import sys
import os
import time
import shutil
from pathlib import Path

def check_requirements():
    """Check if required tools are available"""
    print("🔍 Checking requirements...")
    
    # Check Python
    print(f"✅ Python: {sys.version}")
    
    # Check npm
    npm_cmd = "npm.cmd" if sys.platform == "win32" else "npm"
    if not shutil.which(npm_cmd):
        print("❌ npm not found! Please install Node.js")
        return False
    
    try:
        result = subprocess.run([npm_cmd, "--version"], capture_output=True, text=True, timeout=10)
        if result.returncode == 0:
            print(f"✅ npm: {result.stdout.strip()}")
        else:
            print("❌ npm not working properly")
            return False
    except Exception as e:
        print(f"❌ Error checking npm: {e}")
        return False
    
    return True

def main():
    print("=" * 50)
    print("    Starting CGPA Calculator")
    print("=" * 50)
    print()
    
    # Check requirements first
    if not check_requirements():
        print("\n❌ Requirements check failed!")
        return 1
    
    print()
    
    # Get the directory where this script is located
    project_dir = Path(__file__).parent.absolute()
    backend_dir = project_dir / "backend"
    frontend_dir = project_dir / "frontend"
    
    # Check if directories exist
    if not backend_dir.exists():
        print("❌ Backend directory not found!")
        return 1
    
    if not frontend_dir.exists():
        print("❌ Frontend directory not found!")
        return 1
    
    print("[1/2] Starting Backend Server...")
    
    # Start backend
    try:
        if sys.platform == "win32":
            backend_cmd = ["python", "start_backend.py"]
            backend_process = subprocess.Popen(
                backend_cmd,
                cwd=backend_dir,
                creationflags=subprocess.CREATE_NEW_CONSOLE
            )
        else:
            backend_cmd = ["python3", "start_backend.py"]
            backend_process = subprocess.Popen(
                backend_cmd,
                cwd=backend_dir
            )
        print("✅ Backend started successfully")
    except Exception as e:
        print(f"❌ Failed to start backend: {e}")
        return 1
    
    print("⏳ Waiting 3 seconds for backend to initialize...")
    time.sleep(3)
    
    print("[2/2] Starting Frontend Server...")
    
    # Start frontend
    try:
        if sys.platform == "win32":
            # On Windows, use npm.cmd directly
            frontend_cmd = ["npm.cmd", "run", "dev"]
            frontend_process = subprocess.Popen(
                frontend_cmd,
                cwd=frontend_dir,
                creationflags=subprocess.CREATE_NEW_CONSOLE
            )
        else:
            frontend_cmd = ["npm", "run", "dev"]
            frontend_process = subprocess.Popen(
                frontend_cmd,
                cwd=frontend_dir
            )
        print("✅ Frontend started successfully")
    except Exception as e:
        print(f"❌ Failed to start frontend: {e}")
        backend_process.terminate()
        return 1
    
    print()
    print("=" * 50)
    print("    Both servers are running!")
    print("=" * 50)
    print("🔗 Backend:  http://localhost:8000")
    print("🌐 Frontend: http://localhost:3000")
    print("📚 API Docs: http://localhost:8000/docs")
    print()
    print("Press Ctrl+C to stop all servers")
    
    try:
        # Wait for both processes
        backend_process.wait()
        frontend_process.wait()
    except KeyboardInterrupt:
        print("\n🛑 Stopping servers...")
        backend_process.terminate()
        frontend_process.terminate()
        print("✅ All servers stopped")
        return 0

if __name__ == "__main__":
    sys.exit(main())
