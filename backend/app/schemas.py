from pydantic import BaseModel, Field
from typing import Optional, List
from datetime import datetime
from enum import Enum

# Enums
class GradeEnum(str, Enum):
    A = "A"
    B = "B"
    C = "C"
    D = "D"
    E = "E"
    F = "F"

class SemesterEnum(str, Enum):
    FIRST = "First Semester"
    SECOND = "Second Semester"
    SUMMER = "Summer Semester"

# Base schemas
class UserBase(BaseModel):
    email: str
    name: str

class UserCreate(UserBase):
    password: str

class UserResponse(UserBase):
    id: int
    created_at: datetime
    
    class Config:
        from_attributes = True

class UserLogin(BaseModel):
    email: str
    password: str

# Token schemas
class Token(BaseModel):
    access_token: str
    token_type: str

class TokenData(BaseModel):
    user_id: Optional[int] = None

# Course schemas
class CourseBase(BaseModel):
    code: str
    title: Optional[str] = None
    unit: int = Field(ge=1, le=6)
    grade: GradeEnum

class CourseCreate(CourseBase):
    pass

class CourseUpdate(BaseModel):
    code: Optional[str] = None
    title: Optional[str] = None
    unit: Optional[int] = Field(None, ge=1, le=6)
    grade: Optional[GradeEnum] = None

class CourseResponse(CourseBase):
    id: int
    academic_record_id: int
    created_at: datetime
    
    class Config:
        from_attributes = True

# Academic Record schemas
class AcademicRecordBase(BaseModel):
    university: str
    session: str
    semester: SemesterEnum

class AcademicRecordCreate(AcademicRecordBase):
    pass

class AcademicRecordUpdate(BaseModel):
    university: Optional[str] = None
    session: Optional[str] = None
    semester: Optional[SemesterEnum] = None

class AcademicRecordResponse(AcademicRecordBase):
    id: int
    user_id: int
    courses: List[CourseResponse] = []
    created_at: datetime
    
    class Config:
        from_attributes = True

# University schemas
class UniversityBase(BaseModel):
    name: str

class UniversityCreate(UniversityBase):
    pass

class UniversityResponse(UniversityBase):
    id: int
    created_at: datetime
    
    class Config:
        from_attributes = True

# CGPA schemas
class CGPACalculation(BaseModel):
    semester_gpa: float
    cumulative_gpa: float
    total_units: int
    total_grade_points: float
    courses_count: int

class CGPAResponse(BaseModel):
    academic_record_id: int
    university: str
    session: str
    semester: str
    calculation: CGPACalculation
    
    class Config:
        from_attributes = True
