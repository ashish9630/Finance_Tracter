# Finance Tracking System

A clean REST API backend for managing personal financial transactions, built with Django and Django REST Framework.

---

## Project Structure

```
finance system/
├── finance_tracker/        # Project config
│   ├── settings.py
│   └── urls.py
├── transactions/           # Core app
│   ├── models.py           # Transaction model
│   ├── serializers.py      # DRF serializer + validation
│   ├── views.py            # ViewSet + summary view
│   ├── urls.py             # App routes
│   ├── filters.py          # Filtering by type/category/date
│   ├── permissions.py      # Admin vs Viewer roles
│   └── management/
│       └── commands/
│           └── seed_data.py  # Sample data loader
├── requirements.txt
└── README.md
```

---

## Setup

```bash
# 1. Install dependencies
pip install -r requirements.txt

# 2. Apply migrations
python manage.py migrate

# 3. Seed sample data (creates admin + viewer users + 8 transactions)
python manage.py seed_data

# 4. Start the server
python manage.py runserver
```

---

## Users (created by seed_data)

| Role   | Username | Password   | Can write? |
|--------|----------|------------|------------|
| Admin  | admin    | admin123   | Yes        |
| Viewer | viewer   | viewer123  | Read-only  |

---

## Authentication

All endpoints require a token. Get one first:

```
POST /api/auth/login/
Body: { "username": "admin", "password": "admin123" }

Response: { "token": "<your-token>" }
```

Include the token in every request header:
```
Authorization: Token <your-token>
```

---

## API Endpoints

### Transactions

| Method | Endpoint                    | Description              | Role     |
|--------|-----------------------------|--------------------------|----------|
| GET    | /api/transactions/          | List all transactions    | All      |
| POST   | /api/transactions/          | Create a transaction     | Admin    |
| GET    | /api/transactions/{id}/     | Retrieve one transaction | All      |
| PUT    | /api/transactions/{id}/     | Full update              | Admin    |
| PATCH  | /api/transactions/{id}/     | Partial update           | Admin    |
| DELETE | /api/transactions/{id}/     | Delete a transaction     | Admin    |

### Summary

| Method | Endpoint       | Description                              | Role |
|--------|----------------|------------------------------------------|------|
| GET    | /api/summary/  | Total income, expense, and balance       | All  |

---

## Filtering & Ordering

Append query parameters to `GET /api/transactions/`:

| Parameter   | Example                          | Description              |
|-------------|----------------------------------|--------------------------|
| type        | ?type=income                     | Filter by income/expense |
| category    | ?category=Groceries              | Filter by category       |
| date_from   | ?date_from=2024-01-01            | Transactions from date   |
| date_to     | ?date_to=2024-01-31              | Transactions up to date  |
| ordering    | ?ordering=-amount                | Sort (prefix - for desc) |

Example: `/api/transactions/?type=expense&category=Groceries&ordering=-date`

---

## Request & Response Examples

### Create a Transaction
```
POST /api/transactions/
Authorization: Token <admin-token>
Content-Type: application/json

{
    "amount": "250.00",
    "type": "expense",
    "category": "Rent",
    "date": "2024-02-01",
    "notes": "Monthly rent"
}
```

Response `201 Created`:
```json
{
    "id": 9,
    "amount": "250.00",
    "type": "expense",
    "category": "Rent",
    "date": "2024-02-01",
    "notes": "Monthly rent",
    "created_at": "2024-02-01T10:00:00Z"
}
```

### Get Summary
```
GET /api/summary/
Authorization: Token <your-token>
```

Response `200 OK`:
```json
{
    "total_income": "7300.00",
    "total_expense": "750.00",
    "balance": "6550.00"
}
```

### Validation Error (amount <= 0)
```json
{
    "amount": ["Amount must be greater than zero."]
}
```

---

## Transaction Model Fields

| Field      | Type    | Required | Notes                        |
|------------|---------|----------|------------------------------|
| amount     | Decimal | Yes      | Must be > 0                  |
| type       | String  | Yes      | "income" or "expense"        |
| category   | String  | Yes      | e.g. Salary, Groceries       |
| date       | Date    | Yes      | Format: YYYY-MM-DD           |
| notes      | Text    | No       | Optional description         |
| created_at | DateTime| Auto     | Set on creation              |
