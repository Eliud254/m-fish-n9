# System Design — M-Fish Platform

## Overview

M-Fish is a vertically integrated food delivery platform. Unlike DoorDash or Uber Eats, M-Fish owns its kitchens. This means we control the entire supply chain from preparation to delivery.

## Architecture Style

```
Modular Monolith Backend (Django)
+
Multiple Next.js Frontend Apps
+
Shared Package Layer (PNPM Workspaces)
+
Managed AWS Infrastructure (Production)
```

## Application Layer

```
apps/
├── customer-web   (port 3001)  — Customer browsing, ordering, tracking
├── kitchen-web    (port 3002)  — Kitchen order queue and status management
├── rider-pwa      (port 3003)  — Rider delivery assignments and GPS
└── admin-web      (port 3000)  — HQ management, analytics, operations
```

## Shared Package Layer

```
packages/
├── ui      — Radix UI + Tailwind components shared across all apps
├── types   — TypeScript domain types (Order, User, Kitchen, Rider, etc.)
└── config  — Shared ESLint/TypeScript configuration
```

## Backend (Django Modular Monolith)

```
services/api/
├── api/          — Main URL routing entry point
├── customers/    — Customer profiles and addresses
├── orders/       — Order lifecycle management
├── products/     — Product catalogue and categories
├── payments/     — M-Pesa integration and payment tracking
├── analytics/    — Order and revenue analytics
└── management/   — Django management commands
```

## Database

- **Development**: SQLite3 (zero config, portable)
- **Production**: PostgreSQL via AWS RDS

## Authentication

- **Current**: Django session-based authentication
- **Future**: JWT tokens for the PWA and native apps (using `djangorestframework-simplejwt`)
- **Roles**: CUSTOMER, KITCHEN_STAFF, RIDER, ADMIN, SUPER_ADMIN

## Real-Time (Planned)

- Order status updates → Django Channels (WebSockets)
- Rider location tracking → WebSockets / SSE
- Kitchen notifications → WebSockets

## Technology Versions

| Technology | Version |
|------------|---------|
| Next.js | 15.2.4 |
| React | 19 |
| Django | 5.0.1 |
| DRF | 3.14.0 |
| TailwindCSS | 3.4 |
| PNPM | 10.9.0 |
