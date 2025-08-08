from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List

from app.database import get_db
from app.models import User, AcademicRecord, Course
from app.schemas import CGPAResponse, CGPACalculation
from app.auth.routes import get_current_user

router = APIRouter()

def calculate_grade_point(grade: str) -> float:
    """Convert letter grade to grade point."""
    grade_points = {
        'A': 5.0,
        'B': 4.0,
        'C': 3.0,
        'D': 2.0,
        'E': 1.0,
        'F': 0.0
    }
    return grade_points.get(grade.upper(), 0.0)

@router.get("/calculate/{record_id}", response_model=CGPAResponse)
def calculate_cgpa_for_record(
    record_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Calculate CGPA for a specific academic record."""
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
    
    # Get all courses for this record
    courses = db.query(Course).filter(
        Course.academic_record_id == record_id
    ).all()
    
    if not courses:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="No courses found for this academic record"
        )
    
    # Calculate semester GPA
    total_grade_points = 0.0
    total_units = 0
    
    for course in courses:
        grade_point = calculate_grade_point(course.grade)
        total_grade_points += grade_point * course.unit
        total_units += course.unit
    
    semester_gpa = total_grade_points / total_units if total_units > 0 else 0.0
    
    # For simplicity, we'll use the semester GPA as cumulative GPA
    # In a real application, you'd calculate across all semesters
    cumulative_gpa = semester_gpa
    
    calculation = CGPACalculation(
        semester_gpa=round(semester_gpa, 2),
        cumulative_gpa=round(cumulative_gpa, 2),
        total_units=total_units,
        total_grade_points=round(total_grade_points, 2),
        courses_count=len(courses)
    )
    
    return CGPAResponse(
        academic_record_id=record_id,
        university=record.university,
        session=record.session,
        semester=record.semester,
        calculation=calculation
    )

@router.get("/calculate-all", response_model=List[CGPAResponse])
def calculate_cgpa_for_all_records(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Calculate CGPA for all academic records of the current user."""
    records = db.query(AcademicRecord).filter(
        AcademicRecord.user_id == current_user.id
    ).all()
    
    results = []
    for record in records:
        courses = db.query(Course).filter(
            Course.academic_record_id == record.id
        ).all()
        
        if not courses:
            continue
        
        # Calculate semester GPA
        total_grade_points = 0.0
        total_units = 0
        
        for course in courses:
            grade_point = calculate_grade_point(course.grade)
            total_grade_points += grade_point * course.unit
            total_units += course.unit
        
        semester_gpa = total_grade_points / total_units if total_units > 0 else 0.0
        cumulative_gpa = semester_gpa
        
        calculation = CGPACalculation(
            semester_gpa=round(semester_gpa, 2),
            cumulative_gpa=round(cumulative_gpa, 2),
            total_units=total_units,
            total_grade_points=round(total_grade_points, 2),
            courses_count=len(courses)
        )
        
        results.append(CGPAResponse(
            academic_record_id=record.id,
            university=record.university,
            session=record.session,
            semester=record.semester,
            calculation=calculation
        ))
    
    return results

@router.get("/cumulative", response_model=CGPACalculation)
def calculate_cumulative_cgpa(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Calculate overall cumulative CGPA across all records."""
    records = db.query(AcademicRecord).filter(
        AcademicRecord.user_id == current_user.id
    ).all()
    
    if not records:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="No academic records found"
        )
    
    # Calculate cumulative GPA across all records
    total_grade_points = 0.0
    total_units = 0
    total_courses = 0
    
    for record in records:
        courses = db.query(Course).filter(
            Course.academic_record_id == record.id
        ).all()
        
        for course in courses:
            grade_point = calculate_grade_point(course.grade)
            total_grade_points += grade_point * course.unit
            total_units += course.unit
            total_courses += 1
    
    if total_units == 0:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="No courses found across all academic records"
        )
    
    cumulative_gpa = total_grade_points / total_units
    
    return CGPACalculation(
        semester_gpa=round(cumulative_gpa, 2),  # Same as cumulative for overall calculation
        cumulative_gpa=round(cumulative_gpa, 2),
        total_units=total_units,
        total_grade_points=round(total_grade_points, 2),
        courses_count=total_courses
    )
