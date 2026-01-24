# Django Backend Integration Guide

## Overview

The M-Fish application now uses a Django REST API backend for all data operations. The frontend (Next.js) communicates with the Django backend through API endpoints.

## Backend Setup

### 1. Navigate to Backend Directory
```bash
cd backend
```

### 2. Create Virtual Environment
```bash
python -m venv venv

# Windows
venv\Scripts\activate

# macOS/Linux
source venv/bin/activate
```

### 3. Install Dependencies
```bash
pip install -r requirements.txt
```

### 4. Run Migrations
```bash
python manage.py makemigrations
python manage.py migrate
```

### 5. Create Superuser (Optional)
```bash
python manage.py createsuperuser
```

### 6. Initialize Default Products
```bash
python manage.py init_data
```

### 7. Start Django Server
```bash
python manage.py runserver
```

The Django API will be available at `http://localhost:8000/api/`

## Frontend Configuration

### Environment Variable

Create a `.env.local` file in the root directory:

```env
NEXT_PUBLIC_API_URL=http://localhost:8000/api
```

If not set, it defaults to `http://localhost:8000/api`

## API Endpoints

### Products
- `GET /api/products/` - List all products
- `GET /api/products/{id}/` - Get single product
- `POST /api/products/` - Create product
- `PUT /api/products/{id}/` - Update product
- `DELETE /api/products/{id}/` - Delete product

### Orders
- `GET /api/orders/` - List all orders
- `GET /api/orders/{id}/` - Get single order
- `POST /api/orders/` - Create order
- `PUT /api/orders/{id}/update_status/` - Update order status

### Customers
- `GET /api/customers/` - List all customers
- `GET /api/customers/{id}/` - Get single customer

### Analytics
- `GET /api/analytics/stats/` - Get analytics statistics

## Integration Status

✅ **Completed:**
- API service layer (`lib/api.ts`)
- Menu page - fetches products from Django API
- Menu explore section - fetches products from Django API
- Checkout page - submits orders to Django API
- Admin products page - full CRUD with Django API
- Admin orders page - fetches and updates orders via Django API
- Admin customers page - fetches customers from Django API
- Admin analytics page - fetches analytics from Django API
- Admin dashboard - fetches all data from Django API

## Running Both Servers

### Terminal 1 - Django Backend
```bash
cd backend
python manage.py runserver
```

### Terminal 2 - Next.js Frontend
```bash
npm run dev
```

## Data Flow

1. **Products**: Frontend fetches from `/api/products/`, admin can create/update/delete
2. **Orders**: Checkout submits to `/api/orders/`, admin dashboard displays and updates
3. **Customers**: Automatically created/updated when orders are placed
4. **Analytics**: Calculated from orders, products, and customers data

## Troubleshooting

### CORS Errors
If you see CORS errors, ensure Django's `CORS_ALLOWED_ORIGINS` in `settings.py` includes `http://localhost:3000`

### API Connection Issues
1. Verify Django server is running on port 8000
2. Check `NEXT_PUBLIC_API_URL` environment variable
3. Check browser console for API errors

### Data Not Updating
- Django API uses SQLite database - data persists between server restarts
- Frontend refreshes data automatically (orders every 5 seconds, analytics every 30 seconds)

## Next Steps

1. Set up environment variables for production
2. Configure proper database (PostgreSQL/MySQL) for production
3. Add authentication/authorization for admin routes
4. Implement proper error handling and retry logic
5. Add loading states and error messages for better UX
