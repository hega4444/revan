from pydantic import BaseModel, Field
from typing import List, Optional, Annotated
from datetime import datetime


class ContractLineItem(BaseModel):
    description: Annotated[str, Field(description="Description of the line item or service")]
    quantity: Annotated[Optional[float], Field(description="Quantity if applicable")]
    unit_price: Annotated[Optional[float], Field(description="Unit price if applicable")]
    amount: Annotated[float, Field(description="Total amount for this line item")]


class ContractParsed(BaseModel):
    """Schema for AI-parsed contract data"""
    contract_id: Annotated[str, Field(description="The unique contract ID or number found in the document")]
    customer_name: Annotated[str, Field(description="The full customer or client name")]
    line_items: Annotated[List[ContractLineItem], Field(description="List of all line items or services in the contract")]
    total_value: Annotated[float, Field(description="The total contract value or sum of all amounts")]
    currency: Annotated[str, Field(description="Currency code (e.g., USD, EUR)", default="USD")]


class ContractResponse(BaseModel):
    id: int
    contract_id: str
    customer_name: Optional[str]
    total_value: Optional[float]
    currency: str
    file_name: str
    processing_status: str
    error_message: Optional[str]
    uploaded_at: datetime
    processed_at: Optional[datetime]

    class Config:
        from_attributes = True
