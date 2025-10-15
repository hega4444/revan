from sqlalchemy.ext.asyncio import AsyncSession
from app.models.database import Contract, ProcessingStatus
from app.services.document_parser import parse_contract_with_ai, extract_text_from_pdf
from datetime import datetime
import json
import traceback
from sqlalchemy import select


async def process_contract_background(contract_id: int, db: AsyncSession):
    """
    Background task to parse a contract using AI.
    Updates the contract record with parsed data or error information.
    """
    try:
        # Fetch contract
        result = await db.execute(select(Contract).where(Contract.id == contract_id))
        contract = result.scalar_one_or_none()

        if not contract:
            return

        # Update status to processing
        contract.processing_status = ProcessingStatus.PROCESSING
        await db.commit()

        # Extract text from PDF
        raw_text = extract_text_from_pdf(contract.file_path)
        contract.raw_text = raw_text
        await db.commit()

        # Parse with AI
        parsed_data = await parse_contract_with_ai(contract.file_path, raw_text)

        # Update contract with parsed data
        contract.contract_id = parsed_data.contract_id
        contract.customer_name = parsed_data.customer_name
        contract.total_value = parsed_data.total_value
        contract.currency = parsed_data.currency
        contract.parsed_data = parsed_data.model_dump_json()
        contract.processing_status = ProcessingStatus.COMPLETED
        contract.processed_at = datetime.utcnow()
        contract.error_message = None

        await db.commit()

    except Exception as e:
        # Update contract with error
        if contract:
            contract.processing_status = ProcessingStatus.FAILED
            contract.error_message = f"{str(e)}\n{traceback.format_exc()}"
            contract.processed_at = datetime.utcnow()
            await db.commit()
