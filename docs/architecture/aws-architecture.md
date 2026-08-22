# AWS Architecture — M-Fish Platform

> **Current Status**: Development uses local SQLite + local Next.js servers.
> This document describes the **target production architecture** on AWS.
> Services should be introduced incrementally as the platform scales.

## Target Architecture Diagram

```
Internet
   │
   ▼
Route 53 (DNS)
   │
   ▼
CloudFront CDN (Static assets + API caching)
   │
   ├──► S3 (Static media — product images, logos)
   │
   ▼
Application Load Balancer
   │
   ├──► ECS Fargate (customer-web — Next.js)
   ├──► ECS Fargate (admin-web — Next.js)
   ├──► ECS Fargate (kitchen-web — Next.js)
   ├──► ECS Fargate (rider-pwa — Next.js)
   └──► ECS Fargate (Django API — Gunicorn)
           │
           ├──► RDS PostgreSQL (Primary database)
           ├──► ElastiCache Redis (Caching + WebSocket sessions)
           └──► SQS (Async order processing queue)
```

## Services & Justification

| Service | Purpose | Priority |
|---------|---------|---------|
| **ECS Fargate** | Run containerized Next.js apps and Django | Phase 1 |
| **RDS PostgreSQL** | Replace SQLite for production data | Phase 1 |
| **S3** | Store media files (product images) | Phase 1 |
| **CloudFront** | CDN for static assets and Next.js pages | Phase 1 |
| **Application Load Balancer** | Route traffic to correct services | Phase 1 |
| **Secrets Manager** | Store API keys, DB passwords securely | Phase 1 |
| **CloudWatch** | Logging and monitoring | Phase 1 |
| **ElastiCache Redis** | Caching and WebSocket support (real-time) | Phase 2 |
| **SQS / EventBridge** | Async order event processing | Phase 2 |
| **Cognito** | If replacing Django auth with managed auth | Phase 3 (optional) |

## Cost Considerations (Early Stage)

For an early-stage startup, start with:
- **Single ECS cluster** running all services
- **Single RDS instance** (t3.micro or t3.small)
- **No NAT Gateway** initially (use public subnets)
- **No ElastiCache** until WebSockets are implemented

Estimated monthly cost (minimal): ~$80–150 USD/month

## Environment Separation

```
Development  → Local SQLite + Local Next.js (no AWS needed)
Staging      → AWS (low-cost, mirrors production)
Production   → AWS (full redundancy)
```

## Secret Management

All secrets should be stored in **AWS Secrets Manager** and injected into ECS tasks as environment variables. Never bake secrets into Docker images or commit them to git.
