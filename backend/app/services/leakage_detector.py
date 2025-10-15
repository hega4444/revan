from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func
from app.models.database import Contract, Invoice, ProcessingStatus
from app.schemas.leakage import LeakageAnalysis, LeakageDetail
from typing import List, Dict, Optional


async def match_invoices_to_contracts(
    db: AsyncSession,
    contract_id: Optional[str] = None
) -> Dict[str, Dict]:
    """
    Match invoices to contracts and calculate totals.
    Returns a dictionary mapping contract_id to aggregated data.
    """
    # Query contracts
    contract_query = select(Contract).where(
        Contract.processing_status == ProcessingStatus.COMPLETED
    )
    if contract_id:
        contract_query = contract_query.where(Contract.contract_id == contract_id)

    result = await db.execute(contract_query)
    contracts = result.scalars().all()

    # Query invoices grouped by contract_id
    invoice_query = select(
        Invoice.contract_id,
        func.sum(Invoice.amount_invoiced).label("total_invoiced"),
        func.count(Invoice.id).label("invoice_count")
    ).group_by(Invoice.contract_id)

    if contract_id:
        invoice_query = invoice_query.where(Invoice.contract_id == contract_id)

    result = await db.execute(invoice_query)
    invoice_totals = {row.contract_id: {
        "total_invoiced": row.total_invoiced or 0,
        "invoice_count": row.invoice_count or 0
    } for row in result}

    # Match and aggregate
    matched_data = {}
    for contract in contracts:
        invoice_data = invoice_totals.get(contract.contract_id, {
            "total_invoiced": 0,
            "invoice_count": 0
        })

        matched_data[contract.contract_id] = {
            "contract": contract,
            "total_invoiced": invoice_data["total_invoiced"],
            "invoice_count": invoice_data["invoice_count"]
        }

    return matched_data


async def detect_leakage(
    db: AsyncSession,
    contract_id: Optional[str] = None,
    threshold: float = 0.01  # 1% tolerance
) -> LeakageAnalysis:
    """
    Detect revenue leakage by comparing contract totals with invoiced amounts.
    Leakage = contract_total - sum(invoices) > threshold
    """
    matched_data = await match_invoices_to_contracts(db, contract_id)

    leakage_details: List[LeakageDetail] = []
    total_leakage = 0.0
    contracts_with_leakage = 0

    for cid, data in matched_data.items():
        contract = data["contract"]
        total_invoiced = data["total_invoiced"]
        invoice_count = data["invoice_count"]

        contract_total = contract.total_value or 0
        leakage_amount = contract_total - total_invoiced

        # Check if there's significant leakage (beyond threshold)
        if leakage_amount > (contract_total * threshold):
            contracts_with_leakage += 1
            total_leakage += leakage_amount

            leakage_percentage = (leakage_amount / contract_total * 100) if contract_total > 0 else 0

            leakage_details.append(LeakageDetail(
                contract_id=contract.contract_id,
                customer_name=contract.customer_name or "Unknown",
                contract_total=contract_total,
                invoiced_total=total_invoiced,
                leakage_amount=leakage_amount,
                leakage_percentage=leakage_percentage,
                currency=contract.currency,
                invoice_count=invoice_count
            ))

    # Sort by leakage amount (highest first)
    leakage_details.sort(key=lambda x: x.leakage_amount, reverse=True)

    return LeakageAnalysis(
        total_contracts=len(matched_data),
        contracts_with_leakage=contracts_with_leakage,
        total_leakage_amount=total_leakage,
        details=leakage_details
    )
