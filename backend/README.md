# M-Fish Django Backend

A modern, production-grade Django REST Framework backend powering the **M-Fish** platform across all apps:
- `admin-web` (Administration, analytics, orders, menu, inventory, finance)
- `customer-web` (Customer storefront, menu browsing, ordering, payments)
- `kitchen-web` (Kitchen display system, queue management, order preparation)
- `rider-pwa` (Rider delivery management, live location updates, earnings)

---

## 🚀 Quick Start

### 1. Requirements
Ensure Python 3.10+ is installed on your machine.

### 2. Run Migrations & Seed Database
```bash
cd backend
python manage.py migrate
python manage.py seed_data
```

### 3. Start the Development Server
```bash
python manage.py runserver 8000
```
The API is available at `http://127.0.0.1:8000/api/` and the Django Admin panel at `http://127.0.0.1:8000/admin/`.

---

## 👥 Default Seed Accounts

| Role | Email / Identifier | Password | Notes |
|---|---|---|---|
| **Admin** | `admin@mfish.com` | `admin123` | Full access to Admin web & Django admin |
| **Kitchen Staff** | `kitchen_staff` | `kitchen123` | Kitchen web queue and order prep |
| **Rider** | `rider_user` | `rider123` | Rider PWA delivery & location tracking |
| **Customer** | `customer@mfish.com` | `customer123` | Storefront orders & loyalty points |

---

## 📡 API Endpoints Overview

### Authentication
- `POST /api/auth/token/` - JWT login (returns `{ access, refresh, user }`)
- `POST /api/auth/token/refresh/` - Refresh JWT access token
- `POST /api/auth/register/` - Register new customer account
- `GET /api/auth/me/` - Retrieve authenticated user profile
- `POST /api/auth/staff-token/` - Quick login for staff (kitchen/rider)

### Products & Menu
- `GET, POST /api/products/` - List/create products (supports multipart image uploads & search/category filters)
- `GET, PUT, PATCH, DELETE /api/products/<id>/` - Detail/edit/delete product
- `GET /api/menu/daily/` - Daily specials
- `GET /api/menu/featured/` - Featured menu items
- `PATCH /api/menu/<id>/availability/` - Toggle product availability
- `POST /api/menu/reorder/` - Reorder menu categories/items

### Orders
- `GET, POST /api/orders/` - List & create orders with line items
- `GET, PUT, PATCH /api/orders/<id>/` - Order details
- `PUT, PATCH /api/orders/<id>/update_status/` - Transition order status (`PREPARING`, `READY_FOR_PICKUP`, `DELIVERED`, etc.)
- `POST /api/orders/<id>/cancel/` - Cancel order with reason

### Kitchen Management
- `GET /api/kitchens/my_kitchen/` - Current kitchen hub information
- `GET /api/kitchens/queue/` - Live incoming order queue
- `POST /api/kitchens/orders/<id>/accept/` - Accept incoming order
- `POST /api/kitchens/orders/<id>/prepare/` - Start preparing order
- `POST /api/kitchens/orders/<id>/ready/` - Mark order ready for pickup

### Rider & Delivery
- `GET /api/riders/me/` - Current rider status
- `POST /api/riders/toggle_online/` - Go online/offline
- `POST /api/riders/update_location/` - Push GPS coordinates
- `GET /api/riders/available_deliveries/` - Deliveries ready for assignment
- `POST /api/riders/deliveries/<id>/accept/` - Accept delivery
- `POST /api/riders/deliveries/<id>/pickup/` - Pick up order from kitchen
- `POST /api/riders/deliveries/<id>/deliver/` - Mark order delivered

### Payments & M-Pesa
- `POST /api/payments/initiate/` - Initiate M-Pesa STK push
- `GET /api/payments/status/<order_id>/` - Poll payment status
- `POST /api/payments/retry/<order_id>/` - Retry payment
- `POST /api/payments/mpesa-callback/` - Safaricom Daraja callback handler

### Inventory & Operations
- `GET, POST /api/inventory/` - Inventory stock list
- `POST /api/inventory/<id>/add_stock/` - Restock
- `POST /api/inventory/<id>/remove_stock/` - Record usage
- `POST /api/inventory/<id>/adjust/` - Audit adjustment
- `POST /api/inventory/<id>/waste/` - Record waste
- `GET /api/inventory/summary/` - Total items, low stock alerts, value

### Analytics, Finance & Customer Support
- `GET /api/analytics/stats/` - Revenue, active orders, top products
- `GET, POST /api/rider-payouts/` - Rider payouts and finance
- `GET, POST /api/loyalty/` - Customer loyalty points and tiers
- `GET, POST /api/promotions/` - Manage promo codes & validate discounts
- `GET, POST /api/support-tickets/` - Customer support tickets
- `GET /api/audit-logs/` - Security and audit trails
