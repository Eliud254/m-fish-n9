# M-Fish Platform

M-Fish is a vertically integrated fish-commerce and prepared-food delivery platform. It controls the product catalogue, kitchen preparation, order fulfillment, delivery network, customer ordering, and payment processing.

---

## 1. Project Structure

```text
m-fish-n9/
├── frontend/                     # Next.js workspace
│   ├── apps/                     # Next.js applications
│   │   ├── admin-web/            # Admin operations dashboard (Port 3000)
│   │   ├── customer-web/         # Customer ordering web app (Port 3001)
│   │   ├── kitchen-web/          # Kitchen staff web app (Port 3002)
│   │   └── rider-pwa/            # Delivery rider PWA app (Port 3003)
│   └── packages/                 # Shared workspace packages
│       └── ui/                   # Shared UI component library
│
├── backend/                      # Django REST Framework project
│   ├── analytics/                # Analytics domain app
│   ├── api/                      # Core API configuration & services
│   ├── customers/                # Customer domain app
│   ├── mfish_backend/            # Django settings and URL configuration
│   ├── orders/                   # Orders domain app
│   ├── payments/                 # Payments & M-Pesa integration app
│   ├── products/                 # Product catalog domain app
│   ├── tests/                    # Automated pytest suite
│   ├── manage.py                 # Django administrative CLI
│   └── requirements.txt          # Python dependencies
│
├── docs/                         # Platform documentation
│   ├── architecture/             # AWS, order flow, and system design docs
│   ├── archive/                  # Historical documentation
│   └── guides/                   # Troubleshooting and runbooks
│
├── pnpm-workspace.yaml           # PNPM monorepo workspace configuration
└── package.json                  # Root monorepo scripts
```

### Repository Structure Explanation
The repository is structured as a monorepo containing both the frontend and backend to centralize development and configuration. 
- **Frontend**: Utilizes `pnpm` workspaces. The applications (`apps/`) are strictly separated by domain (admin, customer, kitchen, rider) to ensure isolation of concerns and separate deployment lifecycles. Shared code, such as the design system and common UI components, is centralized in `packages/ui/` to prevent duplication and enforce UI consistency across all apps.
- **Backend**: Structured as a modular Django project. The monolithic API has been decoupled into distinct, bounded domain apps (e.g., `orders`, `payments`, `products`) to improve maintainability, reduce circular dependencies, and isolate domain logic.
- **Docs**: Documentation is categorized by purpose: `architecture` for design specs, `guides` for operational usage, and `archive` for historical context.

---

## 2. Port Map

| Interface / Component | Directory Path | Port / URL | Role |
| :--- | :--- | :--- | :--- |
| **Admin Web App** | `frontend/apps/admin-web` | http://localhost:3000 | HQ operations, menu, analytics, dispatch |
| **Customer Web App** | `frontend/apps/customer-web` | http://localhost:3001 | Customer food ordering & checkout |
| **Kitchen Web App** | `frontend/apps/kitchen-web` | http://localhost:3002 | Kitchen staff order queue & preparation |
| **Rider PWA App** | `frontend/apps/rider-pwa` | http://localhost:3003 | Delivery rider dispatch & location updates |
| **Django REST API** | `backend/` | http://localhost:8000/api/ | Central backend API, database & auth |

---

## 3. Backend Setup (`backend/`)

### Prerequisites
- Python 3.10+ installed.

### Setup Instructions
```bash
# 1. Navigate to the backend directory
cd backend

# 2. Create and activate a virtual environment
python -m venv venv

# On Windows (PowerShell):
.\venv\Scripts\Activate.ps1

# On macOS/Linux:
source venv/bin/activate

# 3. Install Python dependencies
pip install -r requirements.txt

# 4. Copy environment configuration
cp .env.example .env

# 5. Run database migrations
python manage.py migrate

# 6. Start the Django development server
python manage.py runserver 8000
```

> [!WARNING]
> Do not use development seed commands (e.g., `create_admin` or `seed_kitchen`) in production environments. Any seeded accounts use insecure default credentials designed exclusively for local testing.

---

## 4. Frontend Setup (`frontend/`)

### Prerequisites
- Node.js 18+ and `pnpm` installed.

### Installation & Execution

#### A. Run All Apps Simultaneously (Recommended)
From the monorepo root directory:
```bash
# Install all workspace dependencies
pnpm install

# Start all 4 frontend applications concurrently
npm run dev
```

#### B. Run a Single Frontend App
```bash
# Customer Web App (Port 3001)
pnpm --filter @mfish/customer-web dev

# Admin Web App (Port 3000)
pnpm --filter @mfish/admin-web dev

# Kitchen Web App (Port 3002)
pnpm --filter @mfish/kitchen-web dev

# Rider PWA App (Port 3003)
pnpm --filter @mfish/rider-pwa dev
```

---

## 5. Environment Variables Configuration

See `.env.example` at the repository root and inside the `backend/` directory for full configurations.

### Required Variable Names (Values must be set manually)
```env
NEXT_PUBLIC_CUSTOMER_URL=
NEXT_PUBLIC_KITCHEN_URL=
NEXT_PUBLIC_RIDER_URL=
NEXT_PUBLIC_ADMIN_URL=
NEXT_PUBLIC_API_URL=

SECRET_KEY=
DEBUG=
DATABASE_URL=

MPESA_CONSUMER_KEY=
MPESA_CONSUMER_SECRET=
MPESA_SHORTCODE=
MPESA_PASSKEY=
MPESA_CALLBACK_URL=
MPESA_ENVIRONMENT=
```

---

## 6. Running the Backend Test Suite

To run the full automated test suite (covering authentication, order state machine, M-Pesa idempotency, role permissions, rate limiting, and audit trails):

```bash
cd backend
python -m pytest
```

---

## 7. Troubleshooting & Common Issues

- **`ChunkLoadError` in Next.js**: Occurs when the Next.js dev server hot-reloads chunks while the browser tab retains cached URLs. Clear the browser cache or see `docs/guides/troubleshooting.md`.
- **CORS Blocked**: Verify that `backend/mfish_backend/settings.py` includes your frontend port in `CORS_ALLOWED_ORIGINS` and that the environment variables are correctly mapped.

---

## 8. Documentation Links

- [System Design Architecture](docs/architecture/system-design.md)
- [Order Flow Lifecycle](docs/architecture/order-flow.md)
- [AWS Cloud Infrastructure](docs/architecture/aws-architecture.md)
- [Troubleshooting & Debugging Guide](docs/guides/troubleshooting.md)