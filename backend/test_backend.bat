@echo off
echo Testing backend startup...
echo.

cd /d "C:\Users\Admin PatriQ\Desktop\Personal Projects\CGPA-LATEST\backend"

echo Current directory: %cd%
echo.

echo Testing Python executable...
"C:\Users\Admin PatriQ\AppData\Local\Programs\Python\Python313\python.exe" --version
echo.

echo Testing step-by-step imports...
"C:\Users\Admin PatriQ\AppData\Local\Programs\Python\Python313\python.exe" test_step_by_step.py
echo.

echo Starting backend server...
"C:\Users\Admin PatriQ\AppData\Local\Programs\Python\Python313\python.exe" -m uvicorn app.main:app --reload --host 0.0.0.0 --port 8000

pause
