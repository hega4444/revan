from fastapi import APIRouter, Depends, HTTPException, UploadFile, File
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from app.database import get_db
from app.models.database import Invoice, User
from app.schemas.invoice import InvoiceCreate, InvoiceResponse
from app.core.deps import get_current_user
from typing import List
import pandas as pd
import io

router = APIRouter()


@router.post("/", response_model=InvoiceResponse)
async def create_invoice(
    invoice: InvoiceCreate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Create a single invoice record"""
    db_invoice = Invoice(**invoice.model_dump())
    db.add(db_invoice)
    await db.commit()
    await db.refresh(db_invoice)
    return InvoiceResponse.model_validate(db_invoice)


@router.post("/upload-csv")
async def upload_invoices_csv(
    file: UploadFile = File(...),
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    Upload invoices from a CSV file.
    Expected columns: invoice_id, contract_id, customer_name, issue_date, due_date, amount_invoiced, currency, status
    """
    if not file.filename.endswith('.csv'):
        raise HTTPException(status_code=400, detail="Only CSV files are allowed")

    try:
        # Read CSV
        contents = await file.read()
        df = pd.read_csv(io.BytesIO(contents))

        # Validate columns
        required_columns = ['invoice_id', 'contract_id', 'customer_name', 'amount_invoiced']
        missing_columns = [col for col in required_columns if col not in df.columns]
        if missing_columns:
            raise HTTPException(
                status_code=400,
                detail=f"Missing required columns: {', '.join(missing_columns)}"
            )

        # Create invoice records
        created_count = 0
        skipped_count = 0

        for _, row in df.iterrows():
            # Check if invoice already exists
            result = await db.execute(
                select(Invoice).where(Invoice.invoice_id == row['invoice_id'])
            )
            existing = result.scalar_one_or_none()

            if existing:
                skipped_count += 1
                continue

            # Handle NaN values from pandas
            invoice = Invoice(
                invoice_id=str(row['invoice_id']),
                contract_id=str(row['contract_id']),
                customer_name=str(row['customer_name']),
                issue_date=str(row['issue_date']) if pd.notna(row.get('issue_date')) else None,
                due_date=str(row['due_date']) if pd.notna(row.get('due_date')) else None,
                amount_invoiced=float(row['amount_invoiced']),
                currency=str(row.get('currency', 'USD')) if pd.notna(row.get('currency')) else 'USD',
                status=str(row['status']) if pd.notna(row.get('status')) else None
            )
            db.add(invoice)
            created_count += 1

        await db.commit()

        return {
            "message": "Invoices uploaded successfully",
            "created": created_count,
            "skipped": skipped_count
        }

    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to process CSV: {str(e)}")


@router.get("/", response_model=List[InvoiceResponse])
async def list_invoices(
    skip: int = 0,
    limit: int = 100,
    contract_id: str = None,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Get all invoices, optionally filtered by contract_id"""
    query = select(Invoice).offset(skip).limit(limit)

    if contract_id:
        query = query.where(Invoice.contract_id == contract_id)

    result = await db.execute(query.order_by(Invoice.created_at.desc()))
    invoices = result.scalars().all()
    return [InvoiceResponse.model_validate(i) for i in invoices]


@router.get("/{invoice_id}", response_model=InvoiceResponse)
async def get_invoice(
    invoice_id: str,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Get a specific invoice by invoice_id"""
    result = await db.execute(
        select(Invoice).where(Invoice.invoice_id == invoice_id)
    )
    invoice = result.scalar_one_or_none()

    if not invoice:
        raise HTTPException(status_code=404, detail="Invoice not found")

    return InvoiceResponse.model_validate(invoice)
