# Revan Frontend

A React-based frontend for the Revan Revenue Leakage Detection System.

## Features

- 🔐 JWT-based authentication
- 📄 Contract PDF upload with AI processing
- 📊 Invoice CSV bulk upload
- 🔍 Revenue leakage analysis
- 📈 Leakage visualization and reporting
- 💾 CSV export functionality
- 🎨 Clean, modern UI

## Getting Started

### Prerequisites

- Node.js 16+ and npm

### Installation

1. Install dependencies:
```bash
npm install
```

2. Create environment file:
```bash
cp .env.example .env
```

3. Configure the API URL in `.env`:
```
VITE_API_URL=http://localhost:8000/api/v1
```

### Running the Application

**Development mode:**
```bash
npm run dev
```

The application will start at `http://localhost:3000`

**Build for production:**
```bash
npm run build
```

**Preview production build:**
```bash
npm run preview
```

## Authentication

The application uses JWT-based authentication with your FastAPI backend.

**Requirements:**
- Backend API running at `http://localhost:8000` (or configured URL)
- Valid user account created via backend registration

**Authentication Flow:**
1. User enters email and password
2. Frontend sends `POST /api/v1/auth/login` with credentials
3. Backend returns JWT access token
4. Frontend stores token and fetches user info via `GET /api/v1/auth/me`
5. Token is included in all subsequent API requests via `Authorization: Bearer <token>` header
6. Token persists across browser sessions

## Project Structure

```
frontend/
├── src/
│   ├── components/      # React components
│   │   ├── Login.jsx
│   │   ├── Dashboard.jsx
│   │   ├── Upload.jsx
│   │   ├── Comparisons.jsx
│   │   └── Results.jsx
│   ├── services/        # API and auth services
│   │   ├── authService.js
│   │   └── apiService.js
│   ├── utils/           # Utility functions
│   │   ├── mockAI.js
│   │   └── csvParser.js
│   ├── App.jsx          # Main app component
│   └── main.jsx         # Entry point
├── package.json
└── vite.config.js
```

## Available Routes

- `/login` - Login page with email/password
- `/dashboard` - Main dashboard with stats and quick actions
- `/upload` - Upload contracts (PDF) or invoices (CSV)
- `/comparisons` - Run revenue leakage analysis
- `/results` - View leakage analysis results

## API Integration

The frontend is designed to work with the Revan FastAPI backend. All endpoints require JWT authentication except login/register.

**Base URL:** `http://localhost:8000/api/v1`

### Authentication Endpoints

- `POST /api/v1/auth/login` - User authentication
  - Body: `{ "email": "string", "password": "string" }`
  - Returns: `{ "access_token": "string", "token_type": "bearer" }`

- `POST /api/v1/auth/register` - User registration
  - Body: `{ "email": "string", "username": "string", "password": "string", "full_name": "string" }`
  - Returns: User object

- `GET /api/v1/auth/me` - Get current user info
  - Headers: `Authorization: Bearer <token>`
  - Returns: User object

### Contract Endpoints

- `POST /api/v1/contracts/upload` - Upload contract PDF
  - Headers: `Authorization: Bearer <token>`
  - Body: FormData with `file` field
  - Returns: Contract object with processing status

- `GET /api/v1/contracts` - List all contracts
  - Headers: `Authorization: Bearer <token>`
  - Query params: `skip`, `limit`
  - Returns: Array of contract objects

- `GET /api/v1/contracts/{contract_id}` - Get specific contract
  - Headers: `Authorization: Bearer <token>`
  - Returns: Contract object

- `GET /api/v1/contracts/{contract_id}/parsed` - Get parsed contract data
  - Headers: `Authorization: Bearer <token>`
  - Returns: Parsed JSON data from AI extraction

### Invoice Endpoints

- `POST /api/v1/invoices` - Create single invoice
  - Headers: `Authorization: Bearer <token>`
  - Body: Invoice JSON object
  - Returns: Created invoice

- `POST /api/v1/invoices/upload-csv` - Bulk upload invoices from CSV
  - Headers: `Authorization: Bearer <token>`
  - Body: FormData with CSV file
  - Expected CSV columns: `invoice_id`, `contract_id`, `customer_name`, `amount_invoiced`, `issue_date`, `due_date`, `currency`, `status`
  - Returns: `{ "message": "...", "created": int, "skipped": int }`

- `GET /api/v1/invoices` - List invoices
  - Headers: `Authorization: Bearer <token>`
  - Query params: `skip`, `limit`, `contract_id` (optional)
  - Returns: Array of invoice objects

- `GET /api/v1/invoices/{invoice_id}` - Get specific invoice
  - Headers: `Authorization: Bearer <token>`
  - Returns: Invoice object

### Leakage Analysis Endpoints

- `GET /api/v1/leakage/analyze` - Run leakage analysis
  - Headers: `Authorization: Bearer <token>`
  - Query params:
    - `contract_id` (optional) - Analyze specific contract
    - `threshold` (default: 0.01) - Leakage percentage threshold
  - Returns: Leakage analysis object with details

- `GET /api/v1/leakage/summary` - Get leakage summary
  - Headers: `Authorization: Bearer <token>`
  - Query params: `threshold` (default: 0.01)
  - Returns: Summary statistics with top leaking contracts

See [apiService.js](src/services/apiService.js) for complete implementation.

## Environment Variables

- `VITE_API_URL` - Backend API URL (default: `http://localhost:8000/api/v1`)
- `VITE_ENV` - Environment mode (development/production)

## Technologies Used

- **React 18** - UI library
- **Vite** - Build tool and dev server
- **React Router** - Client-side routing
- **CSS3** - Styling (no framework needed for this simple app)

## License

MIT
