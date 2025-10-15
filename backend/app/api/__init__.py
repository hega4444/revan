from fastapi import APIRouter
from app.api import contracts, invoices, leakage, auth

api_router = APIRouter()

api_router.include_router(auth.router, prefix="/auth", tags=["authentication"])
api_router.include_router(contracts.router, prefix="/contracts", tags=["contracts"])
api_router.include_router(invoices.router, prefix="/invoices", tags=["invoices"])
api_router.include_router(leakage.router, prefix="/leakage", tags=["leakage"])
