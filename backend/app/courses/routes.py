from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List

from app.database import get_db
from app.models import User, AcademicRecord, Course
from app.schemas import CourseCreate, CourseUpdate, CourseResponse
from app.auth.routes import get_current_user

router = APIRouter()

@router.get("/academic-records/{record_id}/courses", response_model=List[CourseResponse])
def get_courses_for_record(
    record_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Get all courses for a specific academic record."""
    # Verify the record belongs to the current user
    record = db.query(AcademicRecord).filter(
        AcademicRecord.id == record_id,
        AcademicRecord.user_id == current_user.id
    ).first()
    
    if not record:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Academic record not found"
        )
    
    courses = db.query(Course).filter(
        Course.academic_record_id == record_id
    ).order_by(Course.created_at.desc()).all()
    
    return courses

@router.post("/academic-records/{record_id}/courses", response_model=CourseResponse, status_code=status.HTTP_201_CREATED)
def create_course(
    record_id: int,
    course_data: CourseCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Create a new course for an academic record."""
    # Verify the record belongs to the current user
    record = db.query(AcademicRecord).filter(
        AcademicRecord.id == record_id,
        AcademicRecord.user_id == current_user.id
    ).first()
    
    if not record:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Academic record not found"
        )
    
    # Check for duplicate course code in the same record
    existing_course = db.query(Course).filter(
        Course.academic_record_id == record_id,
        Course.code == course_data.code
    ).first()
    
    if existing_course:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Course with this code already exists in this academic record"
        )
    
    db_course = Course(
        academic_record_id=record_id,
        code=course_data.code,
        title=course_data.title,
        unit=course_data.unit,
        grade=course_data.grade
    )
    
    db.add(db_course)
    db.commit()
    db.refresh(db_course)
    
    return db_course

@router.get("/{course_id}", response_model=CourseResponse)
def get_course(
    course_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Get a specific course."""
    course = db.query(Course).join(AcademicRecord).filter(
        Course.id == course_id,
        AcademicRecord.user_id == current_user.id
    ).first()
    
    if not course:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Course not found"
        )
    
    return course

@router.put("/{course_id}", response_model=CourseResponse)
def update_course(
    course_id: int,
    course_data: CourseUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Update a course."""
    course = db.query(Course).join(AcademicRecord).filter(
        Course.id == course_id,
        AcademicRecord.user_id == current_user.id
    ).first()
    
    if not course:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Course not found"
        )
    
    # Update fields
    update_data = course_data.dict(exclude_unset=True)
    for field, value in update_data.items():
        setattr(course, field, value)
    
    db.commit()
    db.refresh(course)
    
    return course

@router.delete("/{course_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_course(
    course_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Delete a course."""
    course = db.query(Course).join(AcademicRecord).filter(
        Course.id == course_id,
        AcademicRecord.user_id == current_user.id
    ).first()
    
    if not course:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Course not found"
        )
    
    db.delete(course)
    db.commit()
    
    return None
