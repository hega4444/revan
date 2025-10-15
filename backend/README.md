# Revenue Leakage Detection Backend

AI-powered backend system for detecting revenue leakage by comparing contract documents with ERP invoice data.

## Features

- =Ä **Contract Upload & Parsing**: Upload PDF contracts and automatically extract key information using Google Gemini AI
- =° **Invoice Management**: Import invoices from CSV files or create them via API
- = **Leakage Detection**: Systematically match invoices to contracts and identify revenue gaps
- =Ê **Analytics API**: Get detailed leakage reports and summaries
- ¡ **Background Processing**: Asynchronous AI parsing of documents

## Setup

### 1. Install Dependencies (using UV)

```bash
uv sync
```

### 2. Configure Environment

Create a `.env` file:

```bash
cp .env.example .env
```

Edit `.env` and add your Google API key:

```
GOOGLE_API_KEY=your_actual_api_key_here
DATABASE_URL=sqlite+aiosqlite:///./leakage_detection.db
```

### 3. Run the Server

```bash
uv run python main.py
```

The API will be available at: `http://localhost:8000`
API docs: `http://localhost:8000/docs`

## Quick Usage

### 1. Upload invoices from CSV:
```bash
curl -X POST "http://localhost:8000/api/v1/invoices/upload-csv" \
  -F "file=@data/mock_erp_invoices.csv"
```

### 2. Upload contracts:
```bash
curl -X POST "http://localhost:8000/api/v1/contracts/upload" \
  -F "file=@data/contracts/C-1001.pdf"
```

### 3. Analyze leakage:
```bash
curl "http://localhost:8000/api/v1/leakage/analyze"
```

## API Endpoints

- `POST /api/v1/contracts/upload` - Upload contract PDF
- `GET /api/v1/contracts/` - List contracts
- `POST /api/v1/invoices/upload-csv` - Upload invoices CSV
- `GET /api/v1/invoices/` - List invoices
- `GET /api/v1/leakage/analyze` - Analyze revenue leakage
- `GET /api/v1/leakage/summary` - Get leakage summary
