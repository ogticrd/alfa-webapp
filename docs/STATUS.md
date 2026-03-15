# Status

## Overall

- Methodology: TDD required; a task is complete only after tests pass.

## Phase 1A (current focus)

- Core report flow (public create + evidence upload + public list/detail)
- Minimal backoffice (inbox, detail, approve/reject, operational state)
- Evidence storage (local dev, S3-compatible prod)
- Public frontend (landing, wizard, confirmation, public list)
- Tests for API and wizard flow

## Phase 1B (deferred within Phase 1)

- Notifications (email/WhatsApp) + notification model
- Audit log model + audit endpoints
- Observability (structured logs, basic metrics)

## Foundation

- [x] Repository initialized
- [x] Docs created (plan, architecture, API, data model)
- [x] Monorepo scaffolding (NestJS API + Next.js Web)
- [x] Dockerized local/test setup

## Data model & persistence

- [x] Prisma setup and migrations (Report)
- [x] Persistence layer for Report
- [x] Evidence model + migration
- [x] Notification model + migration (Phase 1B)
- [x] AuditLog model + migration (Phase 1B)

## Public API (v1)

- [x] POST /api/v1/reports (create report)
- [x] POST /api/v1/reports/{id}/evidence
- [x] GET /api/v1/reports (public list)
- [x] GET /api/v1/reports/{id} (public detail)

## Backoffice API (v1)

- [x] GET /api/v1/admin/reports
- [x] GET /api/v1/admin/reports/{id}
- [x] PATCH /api/v1/admin/reports/{id}/approval
- [x] PATCH /api/v1/admin/reports/{id}/operational-state
- [x] GET /api/v1/admin/audit (Phase 1B)

## Notifications

- [x] Email provider abstraction (Phase 1B)
- [x] WhatsApp provider abstraction (Phase 1B)
- [x] Notification dispatch on confirmation/state changes (Phase 1B)

## Storage

- [x] Local storage adapter for evidence (filesystem fallback + MinIO/S3)
- [x] S3-compatible adapter for production

## Observability

- [x] Structured logging (Phase 1B)
- [x] Basic metrics (Phase 1B)

## Frontend (public)

- [ ] Landing + CTA
- [ ] 5-step wizard
- [ ] Confirmation with ID
- [ ] Public list + filters

## Frontend (backoffice)

- [ ] Inbox
- [ ] Detail + actions
