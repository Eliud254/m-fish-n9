# M-Fish Monorepo

Welcome to **M-Fish** — the Lake Victoria fresh fish ordering, preparation, delivery, and management platform.

The project is structured into **two folders**:

```
m-fish/
├── frontend/       # Unified Next.js Web App (Customer, Admin, Kitchen, Rider)
└── backend/        # Python Django REST API & Database
```

---

## ⚡ Quick Start

### 1. Start the Django Backend (Terminal 1)
```bash
cd backend
python manage.py migrate
python manage.py seed_data    # Seeds sample products, users & data
python manage.py runserver 8000
```
- API Endpoint: `http://localhost:8000/api/`
- Django Admin: `http://localhost:8000/admin/`

### 2. Start the Unified Frontend (Terminal 2)
```bash
cd frontend
pnpm dev
```
(Or from root: `pnpm dev` or `pnpm dev:frontend`)
- Frontend App: `http://localhost:3000`

---

## 🌐 Unified Portals in the Single Frontend App

Everything runs on port **3000**:

| Portal | URL Path | Description | Default Credentials |
|---|---|---|---|
| **Customer Storefront** | `http://localhost:3000/` | Browse fresh fish, cart, M-Pesa checkout, order tracking | `customer@mfish.com` / `customer123` |
| **Admin Command Center** | `http://localhost:3000/admin` | Analytics, orders, products, inventory, kitchen, riders, finances | `admin@mfish.com` / `admin123` |
| **Kitchen Display (KDS)** | `http://localhost:3000/kitchen` | Real-time prep queue, accept, prepare, and complete orders | `kitchen_staff` / `kitchen123` |
| **Rider Delivery App** | `http://localhost:3000/rider` | Mobile-friendly PWA for delivery tracking, GPS, pickups & drop-offs | `rider_user` / `rider123` |

---

## 📦 Architecture Highlights

- **Shared Hooks (`frontend/hooks/`):** Unified React hooks for `useAuth`, `useProducts`, `useOrders`, `useKitchen`, `useRiders`, `useInventory`, `usePayments`, and `useAnalytics`.
- **Shared Types (`frontend/types/`):** TypeScript interfaces matching all Django backend models.
- **M-Pesa STK Push (`backend/api/`):** Full mobile money integration ready for Safaricom Daraja callbacks.
