@echo off
echo Starting CGPA Calculator Frontend...
echo.

REM Check if node_modules exists
if not exist "node_modules" (
    echo Installing dependencies...
    npm install
)

REM Start the development server
echo Starting Next.js development server...
echo Frontend will be available at: http://localhost:3000
echo.
npm run dev
