# M-Fish Platform

A vertically integrated fish-food ordering and delivery platform built for the Kenyan market.

Unlike third-party delivery aggregators, M-Fish **owns and operates** its own kitchens, giving full control over food quality, preparation, and delivery.

---

## Applications

| App | Port | Description |
|-----|------|-------------|
| `apps/admin-web` | 3000 | HQ admin dashboard |
| `apps/customer-web` | 3001 | Customer ordering app |
| `apps/kitchen-web` | 3002 | Kitchen order management |
| `apps/rider-pwa` | 3003 | Rider delivery PWA |

## Backend

- **Location**: `services/api/`
- **Framework**: Django 5 + Django REST Framework
- **Database**: SQLite (dev) / PostgreSQL (production)
- **Payment**: M-Pesa (Daraja API)

## Shared Packages

| Package | Description |
|---------|-------------|
| `packages/ui` | Shared React UI components (Radix UI + Tailwind) |
| `packages/types` | Shared TypeScript domain types and enums |
| `packages/config` | Shared ESLint and build configurations |

---

## Local Development

### Prerequisites
- Node.js 20+
- PNPM 10+
- Python 3.11+

### Start all frontends

```bash
# From monorepo root
npm run dev
```

### Start the Django API

```bash
cd services/api
pip install -r requirements.txt
python manage.py migrate
python manage.py runserver
```

### Environment setup

```bash
cp .env.example .env
# Fill in the required values
```

---

## Port Map

```
http://localhost:3000  → Admin Dashboard
http://localhost:3001  → Customer App
http://localhost:3002  → Kitchen App
http://localhost:3003  → Rider PWA
http://localhost:8000  → Django API
```

---

## Architecture Docs

- [System Design](docs/architecture/system-design.md)
- [Order Flow](docs/architecture/order-flow.md)
- [AWS Architecture](docs/architecture/aws-architecture.md)