import subprocess
import sys
import os

def start_backend():
    """Start the backend server"""
    # Get the directory where this script is located
    script_dir = os.path.dirname(os.path.abspath(__file__))
    backend_path = script_dir  # This script should be in the backend directory
    
    # Use the current Python executable (works for any Python installation)
    python_exe = sys.executable
    
    os.chdir(backend_path)
    
    print(f"Starting backend server...")
    print(f"Python executable: {python_exe}")
    print(f"Working directory: {os.getcwd()}")
    
    try:
        # Run the uvicorn server with live output
        print("Starting uvicorn server...")
        result = subprocess.run([
            python_exe, 
            "-m", "uvicorn", 
            "app.main:app", 
            "--reload", 
            "--host", "0.0.0.0", 
            "--port", "8000"
        ])
        
        print(f"✅ Backend process ended with return code: {result.returncode}")
            
    except KeyboardInterrupt:
        print("\n🛑 Backend server stopped by user")
    except Exception as e:
        print(f"❌ Error starting backend: {e}")

if __name__ == "__main__":
    start_backend()
