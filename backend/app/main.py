from fastapi import FastAPI, HTTPException, Depends, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from sqlalchemy.orm import Session
import uvicorn
from typing import List

from app.database import SessionLocal, engine, Base
from app.auth.routes import router as auth_router
from app.academic_records.routes import router as academic_records_router
from app.courses.routes import router as courses_router
from app.cgpa.routes import router as cgpa_router

# Create database tables
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="CGPA Calculator API",
    description="Backend API for the CGPA Calculator application",
    version="1.0.0"
)

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],  # Frontend URL
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Security
security = HTTPBearer()

# Include routers
app.include_router(auth_router, prefix="/api/auth", tags=["Authentication"])
app.include_router(academic_records_router, prefix="/api/academic-records", tags=["Academic Records"])
app.include_router(courses_router, prefix="/api/courses", tags=["Courses"])
app.include_router(cgpa_router, prefix="/api/cgpa", tags=["CGPA"])

@app.get("/")
def read_root():
    return {"message": "CGPA Calculator API", "version": "1.0.0"}

@app.get("/health")
def health_check():
    return {"status": "healthy"}

if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=8000)
