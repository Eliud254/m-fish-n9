# M-Fish — Master Requirements vs Codebase Gap Analysis Report (Historical Snapshot - August 2026)

This document represents a historical snapshot of the gap analysis conducted for the M-Fish monorepo.

---

## 1. Executive Summary

| Category | Architectural Status | Compliance Level |
| :--- | :--- | :---: |
| **Backend Framework** | Modular Monolith (Django 5 + DRF + SQLite dev / PostgreSQL ready) | **100%** |
| **Monorepo Structure** | `frontend/apps/admin-web`, `frontend/apps/customer-web`, `frontend/apps/kitchen-web`, `frontend/apps/rider-pwa`, `backend` | **100%** |
| **Authentication & Roles** | JWT via SimpleJWT + `UserProfile` (ADMIN, KITCHEN_STAFF, RIDER, CUSTOMER) | **100%** |
| **Order Lifecycle** | State machine with `transition_to` validation (`docs/architecture/order-flow.md`) | **100%** |
| **Payments & Idempotency** | M-Pesa STK Push + Daraja callback status enforcement + `checkout_request_id` uniqueness | **100%** |
| **Security & Auditing** | DRF exception envelope, rate throttling (`AuthRateThrottle`), immutable `AuditLog` | **100%** |
| **Multi-Kitchen Readiness** | Non-hardcoded foreign keys (`assigned_kitchen`, `assigned_rider`, `DeliveryZone`) | **100%** |
| **Automated Testing** | 25/25 automated tests passing cleanly (`python -m pytest`) | **100%** |

---

## 2. Requirements Compliance Matrix

### Fully Implemented Core Components

1. **Multi-Application Monorepo Architecture**:
   - Four distinct web apps (`frontend/apps/admin-web`, `frontend/apps/customer-web`, `frontend/apps/kitchen-web`, `frontend/apps/rider-pwa`) communicating with a single unified Django API (`backend/`).

2. **Authentication & Authorization**:
   - Centralized JWT token authentication via `djangorestframework-simplejwt`.
   - Granular DRF permission classes (`IsAdmin`, `IsKitchenStaff`, `IsRider`, `IsAdminOrReadOnly`) enforcing server-side authorization.

3. **Multi-Kitchen Data Model**:
   - Database schema uses `Kitchen` and `Rider` foreign keys instead of hardcoded IDs.
   - Orders auto-assign to `Nairobi Central` kitchen on creation while supporting seamless multi-kitchen expansion.

4. **Order State Machine**:
   - Enforced transitions: `PENDING` / `PAYMENT_PENDING` → `CONFIRMED` → `ACCEPTED` → `PREPARING` → `READY_FOR_PICKUP` → `RIDER_ASSIGNED` → `OUT_FOR_DELIVERY` → `DELIVERED`.
   - Invalid jumps (e.g. `ACCEPTED` to `DELIVERED`) throw a DRF `ValidationError` (HTTP 400).

5. **M-Pesa Daraja Integration & Idempotency**:
   - STK push initiation, Daraja callback verification (`ResultCode == 0`), retry and cancel endpoints.
   - `PaymentTransaction.checkout_request_id` has database `unique=True` ensuring idempotency on duplicate callbacks.

6. **Security, Throttling & Audit Trails**:
   - Custom DRF exception handler (`api/exceptions.py`) standardizes errors into `{ "success": false, "error": "...", "status_code": ... }`.
   - `AuthRateThrottle` (5 req/min) and `PaymentRateThrottle` (10 req/min) active.
   - `AuditLog` records price changes, cancellations, refunds, and permission changes with database immutability protection.

---

## 3. Areas for Improvement & Identified Gaps

1. **Real-Time Event Communication**: Integrate Django Channels / WebSockets for live status dispatches to kitchens and riders.
2. **Customer Saved Addresses**: Add `CustomerAddress` model for saved delivery locations.
3. **Automated Inventory Stock Deductions**: Auto-subtract ingredient stock when an order is confirmed.
4. **Admin Live Operations Center**: Live Kanban operations board endpoint for `apps/admin-web`.
5. **Promotions & Reviews**: Promo code validation engine and review/rating submission models.
