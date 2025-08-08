from sqlalchemy import Column, Integer, String, DateTime, Text, ForeignKey, Float
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.database import Base

class User(Base):
    __tablename__ = "users"
    
    id = Column(Integer, primary_key=True, index=True)
    email = Column(String, unique=True, index=True, nullable=False)
    name = Column(String, nullable=False)
    hashed_password = Column(String, nullable=False)
    created_at = Column(DateTime, default=func.now())
    
    # Relationships
    academic_records = relationship("AcademicRecord", back_populates="user", cascade="all, delete-orphan")

class University(Base):
    __tablename__ = "universities"
    
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, unique=True, nullable=False)
    created_at = Column(DateTime, default=func.now())

class AcademicRecord(Base):
    __tablename__ = "academic_records"
    
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    university = Column(String, nullable=False)
    session = Column(String, nullable=False)  # e.g., "2023/2024"
    semester = Column(String, nullable=False)  # e.g., "First Semester"
    created_at = Column(DateTime, default=func.now())
    
    # Relationships
    user = relationship("User", back_populates="academic_records")
    courses = relationship("Course", back_populates="academic_record", cascade="all, delete-orphan")

class Course(Base):
    __tablename__ = "courses"
    
    id = Column(Integer, primary_key=True, index=True)
    academic_record_id = Column(Integer, ForeignKey("academic_records.id"), nullable=False)
    code = Column(String, nullable=False)  # e.g., "BIO 101"
    title = Column(String, nullable=True)  # e.g., "Introduction to Biology"
    unit = Column(Integer, nullable=False)  # Course units (1-6)
    grade = Column(String, nullable=False)  # A, B, C, D, E, F
    created_at = Column(DateTime, default=func.now())
    
    # Relationships
    academic_record = relationship("AcademicRecord", back_populates="courses")
