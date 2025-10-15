# Authentication Guide

The API uses JWT (JSON Web Token) based authentication with Bearer tokens.

## Setup

1. Add to your `.env` file:
```bash
SECRET_KEY=your-super-secret-key-here
ACCESS_TOKEN_EXPIRE_MINUTES=1440  # 24 hours
```

Generate a secure SECRET_KEY:
```bash
openssl rand -hex 32
```

## Authentication Flow

### 1. Register a New User

```bash
curl -X POST "http://localhost:8000/api/v1/auth/register" \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "username": "johndoe",
    "full_name": "John Doe",
    "password": "securepassword123"
  }'
```

Response:
```json
{
  "id": 1,
  "email": "user@example.com",
  "username": "johndoe",
  "full_name": "John Doe",
  "is_active": true,
  "is_superuser": false,
  "created_at": "2025-10-15T12:00:00",
  "updated_at": "2025-10-15T12:00:00"
}
```

### 2. Login to Get Token

```bash
curl -X POST "http://localhost:8000/api/v1/auth/login" \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "password": "securepassword123"
  }'
```

Response:
```json
{
  "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "token_type": "bearer"
}
```

### 3. Use Token for Protected Endpoints

All endpoints (except `/auth/register` and `/auth/login`) require authentication.

```bash
TOKEN="your-access-token-here"

# Upload a contract
curl -X POST "http://localhost:8000/api/v1/contracts/upload" \
  -H "Authorization: Bearer $TOKEN" \
  -F "file=@data/contracts/C-1001.pdf"

# List contracts
curl -X GET "http://localhost:8000/api/v1/contracts/" \
  -H "Authorization: Bearer $TOKEN"

# Upload invoices
curl -X POST "http://localhost:8000/api/v1/invoices/upload-csv" \
  -H "Authorization: Bearer $TOKEN" \
  -F "file=@data/invoices/mock_erp_invoices.csv"

# Analyze leakage
curl -X GET "http://localhost:8000/api/v1/leakage/analyze" \
  -H "Authorization: Bearer $TOKEN"
```

### 4. Get Current User Info

```bash
curl -X GET "http://localhost:8000/api/v1/auth/me" \
  -H "Authorization: Bearer $TOKEN"
```

## Authentication Endpoints

### Public Endpoints (No Auth Required)
- `POST /api/v1/auth/register` - Register new user
- `POST /api/v1/auth/login` - Login and get token

### Protected Endpoints (Auth Required)
- `GET /api/v1/auth/me` - Get current user info
- `POST /api/v1/auth/test-token` - Test if token is valid
- All `/contracts/*` endpoints
- All `/invoices/*` endpoints
- All `/leakage/*` endpoints

## Token Details

- **Token Type**: Bearer JWT
- **Default Expiration**: 24 hours (1440 minutes)
- **Header Format**: `Authorization: Bearer <token>`

## Error Responses

### 401 Unauthorized
```json
{
  "detail": "Could not validate credentials"
}
```

### 403 Forbidden
```json
{
  "detail": "Inactive user"
}
```

## Security Features

- ✅ Password hashing with bcrypt
- ✅ JWT token with expiration
- ✅ Token validation on every request
- ✅ User active/inactive status check
- ✅ Secure password requirements (min 8 characters)
- ✅ Email validation
- ✅ Unique email and username enforcement

## Python Client Example

```python
import requests

BASE_URL = "http://localhost:8000/api/v1"

# Register
response = requests.post(f"{BASE_URL}/auth/register", json={
    "email": "user@example.com",
    "username": "johndoe",
    "password": "securepass123"
})
print(response.json())

# Login
response = requests.post(f"{BASE_URL}/auth/login", json={
    "email": "user@example.com",
    "password": "securepass123"
})
token = response.json()["access_token"]

# Use token
headers = {"Authorization": f"Bearer {token}"}

# Upload contract
with open("data/contracts/C-1001.pdf", "rb") as f:
    response = requests.post(
        f"{BASE_URL}/contracts/upload",
        headers=headers,
        files={"file": f}
    )
print(response.json())

# Get leakage analysis
response = requests.get(f"{BASE_URL}/leakage/analyze", headers=headers)
print(response.json())
```

## Testing with Swagger UI

1. Go to http://localhost:8000/docs
2. Click "Authorize" button (lock icon)
3. Enter: `Bearer <your-token>`
4. Click "Authorize"
5. Now all requests will include the token
