# M-Fish Django Backend

Django REST API backend for the M-Fish e-commerce platform.

## Setup Instructions

### 1. Create Virtual Environment

```bash
cd backend
python -m venv venv

# On Windows
venv\Scripts\activate

# On macOS/Linux
source venv/bin/activate
```

### 2. Install Dependencies

```bash
pip install -r requirements.txt
```

### 3. Run Migrations

```bash
python manage.py makemigrations
python manage.py migrate
```

### 4. Create Superuser (Admin)

```bash
python manage.py createsuperuser
```

Use these credentials:
- Email: `admin@mfish.com`
- Password: `admin123` (or your choice)

### 5. Load Initial Data (Optional)

Create a management command or use Django admin to add initial products:
- Fried Fish (KSh 500)
- Fried Omena (KSh 200)
- Fresh Omena (KSh 150)
- Fried Fillet (KSh 500)

### 6. Run Development Server

```bash
# Windows (PowerShell / CMD)
.\venv\Scripts\python manage.py runserver

# Linux / Mac
./venv/bin/python manage.py runserver
```

The API will be available at `http://localhost:8000/api/`

## API Endpoints

### Products

- `GET /api/products/` - List all products
  - Query params: `?category=fried-fish&search=fish`
- `GET /api/products/{id}/` - Get single product
- `POST /api/products/` - Create product
- `PUT /api/products/{id}/` - Update product
- `DELETE /api/products/{id}/` - Delete product

### Orders

- `GET /api/orders/` - List all orders
  - Query params: `?status=pending&search=john`
- `GET /api/orders/{id}/` - Get single order
- `POST /api/orders/` - Create order
- `PUT /api/orders/{id}/` - Update order
- `PUT /api/orders/{id}/update_status/` - Update order status
- `DELETE /api/orders/{id}/` - Delete order

### Customers

- `GET /api/customers/` - List all customers
  - Query params: `?search=john`
- `GET /api/customers/{id}/` - Get single customer

### Analytics

- `GET /api/analytics/stats/` - Get analytics statistics

## Example API Requests

### Create Order

```bash
curl -X POST http://localhost:8000/api/orders/ \
  -H "Content-Type: application/json" \
  -d '{
    "customer": "John Doe",
    "phone": "+254712345678",
    "email": "john@example.com",
    "items": [
      {
        "name": "Fried Fish",
        "quantity": 2,
        "price": 500
      }
    ],
    "subtotal": 1000,
    "deliveryFee": 70,
    "address": "123 Main St, Kasarani",
    "deliveryZone": "Kasarani",
    "paymentMethod": "mpesa"
  }'
```

### Update Order Status

```bash
curl -X PUT http://localhost:8000/api/orders/ORD-123456/update_status/ \
  -H "Content-Type: application/json" \
  -d '{
    "status": "processing"
  }'
```

## Database

The project uses SQLite by default (for development). For production, update `settings.py` to use PostgreSQL or MySQL.

## CORS

CORS is configured to allow requests from `http://localhost:3000` (Next.js frontend). Update `CORS_ALLOWED_ORIGINS` in `settings.py` for production.

## Next Steps

1. Connect the Next.js frontend to this Django API
2. Replace localStorage calls with API calls
3. Add authentication/authorization for admin routes
4. Set up proper database for production
5. Add environment variables for sensitive data
