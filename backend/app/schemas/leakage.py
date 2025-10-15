from pydantic import BaseModel
from typing import List, Optional


class LeakageDetail(BaseModel):
    contract_id: str
    customer_name: str
    contract_total: float
    invoiced_total: float
    leakage_amount: float
    leakage_percentage: float
    currency: str
    invoice_count: int


class LeakageAnalysis(BaseModel):
    total_contracts: int
    contracts_with_leakage: int
    total_leakage_amount: float
    details: List[LeakageDetail]
    summary: Optional[str] = None
