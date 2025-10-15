from fastapi import APIRouter, UploadFile, File, Depends, HTTPException, BackgroundTasks
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from app.database import get_db
from app.models.database import Contract, ProcessingStatus, User
from app.schemas.contract import ContractResponse
from app.services.background_tasks import process_contract_background
from app.core.deps import get_current_user
from typing import List
import os
import shutil
from datetime import datetime

router = APIRouter()

UPLOAD_DIR = "uploads"
os.makedirs(UPLOAD_DIR, exist_ok=True)


@router.post("/upload", response_model=ContractResponse)
async def upload_contract(
    file: UploadFile = File(...),
    background_tasks: BackgroundTasks = BackgroundTasks(),
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    Upload a contract PDF file.
    The file will be processed in the background to extract contract details using AI.
    """
    # Validate file type
    if not file.filename.endswith('.pdf'):
        raise HTTPException(status_code=400, detail="Only PDF files are allowed")

    # Generate unique filename
    timestamp = datetime.utcnow().strftime("%Y%m%d_%H%M%S")
    filename = f"{timestamp}_{file.filename}"
    file_path = os.path.join(UPLOAD_DIR, filename)

    # Save file
    try:
        with open(file_path, "wb") as buffer:
            shutil.copyfileobj(file.file, buffer)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to save file: {str(e)}")

    # Create contract record with a temporary contract_id
    contract = Contract(
        contract_id=f"TEMP_{timestamp}",  # Will be updated after parsing
        file_path=file_path,
        file_name=file.filename,
        processing_status=ProcessingStatus.PENDING
    )

    db.add(contract)
    await db.commit()
    await db.refresh(contract)

    # Schedule background processing
    background_tasks.add_task(process_contract_background, contract.id, db)

    return ContractResponse.model_validate(contract)


@router.get("/", response_model=List[ContractResponse])
async def list_contracts(
    skip: int = 0,
    limit: int = 100,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Get all uploaded contracts"""
    result = await db.execute(
        select(Contract).offset(skip).limit(limit).order_by(Contract.uploaded_at.desc())
    )
    contracts = result.scalars().all()
    return [ContractResponse.model_validate(c) for c in contracts]


@router.get("/{contract_id}", response_model=ContractResponse)
async def get_contract(
    contract_id: str,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Get a specific contract by contract_id"""
    result = await db.execute(
        select(Contract).where(Contract.contract_id == contract_id)
    )
    contract = result.scalar_one_or_none()

    if not contract:
        raise HTTPException(status_code=404, detail="Contract not found")

    return ContractResponse.model_validate(contract)


@router.get("/{contract_id}/parsed")
async def get_contract_parsed_data(
    contract_id: str,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Get the parsed data for a contract"""
    result = await db.execute(
        select(Contract).where(Contract.contract_id == contract_id)
    )
    contract = result.scalar_one_or_none()

    if not contract:
        raise HTTPException(status_code=404, detail="Contract not found")

    if contract.processing_status != ProcessingStatus.COMPLETED:
        raise HTTPException(
            status_code=400,
            detail=f"Contract is {contract.processing_status.value}, not yet processed"
        )

    import json
    return json.loads(contract.parsed_data) if contract.parsed_data else {}
