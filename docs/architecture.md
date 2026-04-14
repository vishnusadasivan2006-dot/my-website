# System Design

## Text Architecture Diagram

[Next.js UI] -> [API Gateway/Express API] -> [Service Layer] -> [Domain Layer] -> [Prisma Repositories] -> [PostgreSQL]
                                         -> [Redis + BullMQ Worker] -> [AI Inference Service (FastAPI)]
                                         -> [S3-Compatible Object Storage]

Admin + Owner flows are guarded by RBAC middleware and audited into `AuditLog`.

## Module Notes
- Presentation: Next.js app router pages + secure forms.
- API: Express routes with validation.
- Service/domain: AuthService, AI client, queue workers.
- Data access: Prisma repositories.
