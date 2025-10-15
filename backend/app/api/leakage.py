from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from app.database import get_db
from app.models.database import User
from app.schemas.leakage import LeakageAnalysis
from app.services.leakage_detector import detect_leakage
from app.core.deps import get_current_user
from typing import Optional

router = APIRouter()


@router.get("/analyze", response_model=LeakageAnalysis)
async def analyze_leakage(
    contract_id: Optional[str] = None,
    threshold: float = 0.01,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    Analyze revenue leakage across all contracts or for a specific contract.

    - **contract_id**: Optional, analyze specific contract only
    - **threshold**: Percentage threshold for leakage detection (default 1%)
    """
    try:
        analysis = await detect_leakage(db, contract_id, threshold)
        return analysis
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to analyze leakage: {str(e)}")


@router.get("/summary")
async def get_leakage_summary(
    threshold: float = 0.01,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    Get a high-level summary of revenue leakage.
    Returns summary statistics and top leaking contracts.
    """
    try:
        analysis = await detect_leakage(db, None, threshold)

        # Create summary
        summary = {
            "total_contracts_analyzed": analysis.total_contracts,
            "contracts_with_leakage": analysis.contracts_with_leakage,
            "total_leakage_amount": analysis.total_leakage_amount,
            "leakage_rate": (
                analysis.contracts_with_leakage / analysis.total_contracts * 100
                if analysis.total_contracts > 0 else 0
            ),
            "top_leaking_contracts": [
                {
                    "contract_id": detail.contract_id,
                    "customer_name": detail.customer_name,
                    "leakage_amount": detail.leakage_amount,
                    "leakage_percentage": detail.leakage_percentage
                }
                for detail in analysis.details[:5]  # Top 5
            ]
        }

        return summary
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to generate summary: {str(e)}")
