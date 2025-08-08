from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List

from app.database import get_db
from app.models import User, AcademicRecord
from app.schemas import AcademicRecordCreate, AcademicRecordUpdate, AcademicRecordResponse
from app.auth.routes import get_current_user

router = APIRouter()

@router.get("/", response_model=List[AcademicRecordResponse])
def get_academic_records(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Get all academic records for the current user."""
    records = db.query(AcademicRecord).filter(
        AcademicRecord.user_id == current_user.id
    ).order_by(AcademicRecord.created_at.desc()).all()
    
    return records

@router.post("/", response_model=AcademicRecordResponse, status_code=status.HTTP_201_CREATED)
def create_academic_record(
    record_data: AcademicRecordCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Create a new academic record."""
    # Check for duplicate record
    existing_record = db.query(AcademicRecord).filter(
        AcademicRecord.user_id == current_user.id,
        AcademicRecord.university == record_data.university,
        AcademicRecord.session == record_data.session,
        AcademicRecord.semester == record_data.semester
    ).first()
    
    if existing_record:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Academic record with this university, session, and semester already exists"
        )
    
    db_record = AcademicRecord(
        user_id=current_user.id,
        university=record_data.university,
        session=record_data.session,
        semester=record_data.semester
    )
    
    db.add(db_record)
    db.commit()
    db.refresh(db_record)
    
    return db_record

@router.get("/{record_id}", response_model=AcademicRecordResponse)
def get_academic_record(
    record_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Get a specific academic record."""
    record = db.query(AcademicRecord).filter(
        AcademicRecord.id == record_id,
        AcademicRecord.user_id == current_user.id
    ).first()
    
    if not record:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Academic record not found"
        )
    
    return record

@router.put("/{record_id}", response_model=AcademicRecordResponse)
def update_academic_record(
    record_id: int,
    record_data: AcademicRecordUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Update an academic record."""
    record = db.query(AcademicRecord).filter(
        AcademicRecord.id == record_id,
        AcademicRecord.user_id == current_user.id
    ).first()
    
    if not record:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Academic record not found"
        )
    
    # Update fields
    update_data = record_data.dict(exclude_unset=True)
    for field, value in update_data.items():
        setattr(record, field, value)
    
    db.commit()
    db.refresh(record)
    
    return record

@router.delete("/{record_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_academic_record(
    record_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Delete an academic record."""
    record = db.query(AcademicRecord).filter(
        AcademicRecord.id == record_id,
        AcademicRecord.user_id == current_user.id
    ).first()
    
    if not record:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Academic record not found"
        )
    
    db.delete(record)
    db.commit()
    
    return None
