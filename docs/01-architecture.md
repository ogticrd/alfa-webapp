# Architecture

## Logical diagram (high level)
```mermaid
graph TD
  Web[Next.js Web] --> API[NestJS API]
  API --> DB[(PostgreSQL)]
  API --> Storage[(S3/Filesystem)]
  API --> Email[Email Provider]
  API --> WA[WhatsApp Provider]
```

## Key decisions
- **ORM**: Prisma (migrations and strong typing).
- **Evidence storage**: `StorageService` adapter (local in dev, S3 in prod).
- **Notifications**: `EmailProvider` and `WhatsAppProvider` abstractions.
- **Retries**: MVP uses notification attempts table + simple job.

## Deployment strategy
- **Dev**: Docker Compose with Postgres + API + Web.
- **Prod**: Separate containers for API and Web, managed DB, S3-compatible storage.

## Repository structure
Monorepo:
```
/apps
  /api
  /web
/packages
  /shared (optional shared DTOs/types)
```

## Observability (minimum)
- JSON logs with request_id.
- Basic metrics (requests/errors).
- Error stacktraces in internal logs.
