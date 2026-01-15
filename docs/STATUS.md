# Status

## Overall
- Methodology: TDD required; a task is complete only after tests pass.

## Foundation
- [x] Repository initialized
- [x] Docs created (plan, architecture, API, data model)
- [x] Monorepo scaffolding (NestJS API + Next.js Web)
- [x] Dockerized local/test setup

## Data model & persistence
- [x] Prisma setup and migrations (Report)
- [x] Repository pattern for Report
- [ ] Evidence model + migration
- [ ] Notification model + migration
- [ ] AuditLog model + migration

## Public API (v1)
- [x] POST /api/v1/reports (create report)
- [ ] POST /api/v1/reports/{id}/evidence
- [ ] GET /api/v1/reports (public list)
- [ ] GET /api/v1/reports/{id} (public detail)

## Backoffice API (v1)
- [ ] GET /api/v1/admin/reports
- [ ] GET /api/v1/admin/reports/{id}
- [ ] PATCH /api/v1/admin/reports/{id}/approval
- [ ] PATCH /api/v1/admin/reports/{id}/operational-state
- [ ] GET /api/v1/admin/audit

## Notifications
- [ ] Email provider abstraction
- [ ] WhatsApp provider abstraction
- [ ] Notification dispatch on state changes

## Storage
- [ ] Local storage adapter for evidence
- [ ] S3-compatible adapter for production

## Observability
- [ ] Structured logging
- [ ] Basic metrics

## Frontend (public)
- [ ] Landing + CTA
- [ ] 5-step wizard
- [ ] Confirmation with ID
- [ ] Public list + filters

## Frontend (backoffice)
- [ ] Inbox
- [ ] Detail + actions
