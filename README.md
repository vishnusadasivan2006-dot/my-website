# EagleSpark — AI-Driven Defect Detection in Semiconductor Wafer Inspection

Production-grade SaaS starter implementing secure auth, RBAC, wafer upload + async AI inference orchestration, reporting foundation, and admin controls.

## Build Plan
1. Define clean modular architecture (UI/API/service/domain/data layers).
2. Implement secure auth (Argon2, JWT, refresh token storage, lockout, RBAC).
3. Build upload + queue + inference integration flow.
4. Implement public pages + authenticated dashboard + admin pages.
5. Add OpenAPI spec, DB schema, CI, Docker, and operational docs.

## Folder Structure
- `apps/web`: Next.js TypeScript frontend.
- `apps/api`: Express TypeScript backend (Prisma/Postgres, BullMQ/Redis).
- `apps/ai-service`: FastAPI inference service.
- `docs/openapi.yaml`: API-first contract.
- `docs/architecture.md`: design and module explanation.
- `infra/nginx/default.conf`: reverse proxy with hardening headers.
- `.github/workflows/ci.yml`: lint/build/test/security scan workflow.

## Database Schema
Defined in `apps/api/prisma/schema.prisma` with:
- `User`, `RefreshToken`, `AnalysisJob`, `AuditLog`.
- Enums: `Role`, `JobStatus`.
- Indexed history and status queries.

## Local Setup
```bash
cp .env.example .env
npm install
npm run dev:api
npm run dev:web
npm run dev:ai
```

Or full stack via containers:
```bash
docker compose up --build
```

## Security Highlights Implemented
- Argon2 password hashing.
- JWT access/refresh tokens with DB-hashed refresh token storage.
- Login lockout after repeated failures.
- RBAC role middleware (`owner`, `admin`, `customer`, `viewer`).
- Rate limiting + Helmet + strict CORS allowlist.
- Upload MIME and size validation.
- Error handling avoids internals leakage.
- Audit-log model in DB for traceability.

## API Docs
- OpenAPI: `docs/openapi.yaml`.
- Health endpoints: `/health`, `/ready`.

## Seed / Demo Accounts
Use registration endpoint for first user, then elevate role directly in DB for owner/admin demo:
```sql
update "User" set role='owner' where email='owner@eaglespark.com';
```

## Testing
```bash
npm -ws run test
```

## Performance Targets
- API p95 < 300ms for metadata endpoints.
- Async batch jobs via queue worker for heavy inference.
- Paginated history (API-ready).

## Deployment Guide (Production)
1. Provision PostgreSQL, Redis, object storage, SMTP, and TLS certs.
2. Set environment values from `.env.example` in secret manager.
3. Run DB migrations (`npm --workspace apps/api run prisma:migrate`).
4. Deploy API, web, AI service, and worker; place behind Nginx/ALB.
5. Enable observability (JSON logs -> centralized logging, Sentry-compatible monitoring).
6. Configure backups for Postgres and object storage.

## Security Hardening Checklist
- [x] AuthN/AuthZ and RBAC
- [x] Password hashing (Argon2)
- [x] Brute-force lockout + rate limiting
- [x] Secure headers, CORS policy
- [x] Upload validation
- [x] CI vulnerability scan hook
- [ ] AV malware scanner on upload hook (integration point pending)
- [ ] MFA for owner/admin (schema/service extension point)
- [ ] Signed URL generation for private object storage (planned in storage adapter)

