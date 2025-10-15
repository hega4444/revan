from google import genai
from app.schemas.contract import ContractParsed
from typing import cast, Optional
import os
from pypdf import PdfReader
from dotenv import load_dotenv

load_dotenv()


def extract_text_from_pdf(file_path: str) -> str:
    """Extract text content from a PDF file"""
    try:
        reader = PdfReader(file_path)
        text = ""
        for page in reader.pages:
            text += page.extract_text() + "\n"
        return text
    except Exception as e:
        raise ValueError(f"Failed to extract text from PDF: {str(e)}")


async def parse_contract_with_ai(file_path: str, raw_text: Optional[str] = None) -> ContractParsed:
    """
    Parse a contract PDF using Google Gemini AI.
    Extracts contract ID, customer name, line items, and total value.
    """
    api_key = os.getenv("GOOGLE_API_KEY")
    if not api_key:
        raise ValueError("GOOGLE_API_KEY not found in environment variables")

    # Extract text if not provided
    if raw_text is None:
        raw_text = extract_text_from_pdf(file_path)

    # Initialize Gemini client
    client = genai.Client(api_key=api_key)

    # Create prompt for contract parsing
    prompt = f"""
You are an expert contract analyzer. Parse the following contract document and extract:
1. Contract ID or Contract Number (look for patterns like C-1001, Contract #, etc.)
2. Customer name or Client name
3. All line items with their descriptions, quantities (if present), unit prices (if present), and amounts
4. Total contract value
5. Currency (default to USD if not specified)

Handle different formats gracefully:
- Structured tables
- Legal text format
- Scanned text format

Here is the contract text:

{raw_text}

Extract all the information according to the schema.
"""

    try:
        response = client.models.generate_content(
            model="gemini-2.0-flash-exp",
            contents=prompt,
            config={
                "response_mime_type": "application/json",
                "response_schema": ContractParsed,
            },
        )

        # Parse the response
        parsed_contract = cast(ContractParsed, response.parsed)
        return parsed_contract

    except Exception as e:
        raise ValueError(f"Failed to parse contract with AI: {str(e)}")
