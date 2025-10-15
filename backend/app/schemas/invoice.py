from pydantic import BaseModel
from typing import Optional
from datetime import datetime


class InvoiceCreate(BaseModel):
    invoice_id: str
    contract_id: str
    customer_name: str
    issue_date: Optional[str] = None
    due_date: Optional[str] = None
    amount_invoiced: float
    currency: str = "USD"
    status: Optional[str] = None


class InvoiceResponse(BaseModel):
    id: int
    invoice_id: str
    contract_id: str
    customer_name: str
    issue_date: Optional[str]
    due_date: Optional[str]
    amount_invoiced: float
    currency: str
    status: Optional[str]
    created_at: datetime

    class Config:
        from_attributes = True
