# Work Plan (ALFA MVP)

## Goal
Build the ALFA MVP with backend-first focus (API and data model) and a lean frontend aligned to the PRD.

## Phase segmentation (proposed)
Phase 1 is split to deliver core flow first, then add operational hardening.

### Phase 1A (current focus)
- Core report flow (public create + evidence upload + public list/detail)
- Minimal backoffice (inbox, detail, approve/reject, operational state)
- Evidence storage (local dev, S3-compatible prod)
- Public frontend (landing, wizard, confirmation, public list)
- Tests for API and wizard flow

### Phase 1B (deferred within Phase 1)
- Notifications (email/WhatsApp) + notification model
- Audit log model + audit endpoints
- Observability (structured logs, basic metrics)

## Assumptions
- Monorepo with two apps: `apps/api` (NestJS) and `apps/web` (Next.js).
- ORM: Prisma (developer experience, clear migrations, strong typing).
- Evidence storage: S3-compatible adapter in all environments; local uses MinIO via Docker Compose.
- Backoffice without authentication for MVP (assumed controlled network).
- Captcha is optional; documented as a recommended mitigation.

## Local dev storage (MinIO)
`docker compose up` starts MinIO with a precreated bucket `alfa-evidence` so a fresh local environment works immediately.
Defaults:
- Endpoint: `http://localhost:9000`
- Console: `http://localhost:9001`
- Access key: `alfa`
- Secret key: `alfa-minio`
- Bucket: `alfa-evidence`

## Risks and mitigations
- **Spam/abuse**: rate limiting, strict validation, sanitization, optional captcha.
- **PII exposure**: strict public/private DTO separation.
- **Evidence scalability**: storage interface with local/S3 adapters.
- **State integrity**: domain-validated transitions + audit log.
- **Notification failures**: basic retries and tracking.

## Work breakdown by module
1) **Repo foundation**
- Monorepo structure
- Base NestJS/Next.js setup
- Environment configuration

2) **Data model and migrations**
- Entities and enums
- Recommended indexes
- Initial migrations

3) **Public backend (API v1)**
- Create report (wizard)
- Evidence upload
- Public list with PII anonymization
- Public detail without evidence

4) **Backoffice backend (API v1)**
- Inbox and detail
- Approve/reject
- Operational state changes
- Audit logging (Phase 1B)

5) **Notifications**
- Email/WhatsApp abstractions
- Notification records
- Send on state changes

6) **Observability**
- Structured logs
- Basic metrics (requests/errors)
- Error tracing

7) **Public frontend**
- Landing + CTA
- 5-step wizard
- Confirmation with ID
- Public list + filters

8) **Backoffice frontend**
- Inbox
- Detail + actions

9) **QA and hardening (TDD)**
- Write failing tests first
- Implement functionality
- Run tests; fix until they pass
- Only mark tasks done after tests pass
- DTO validation coverage
- Security/PII review

## Recommended implementation order
Phase 1A:
1. Documentation (this phase)
2. Data model + migrations (Report + Evidence)
3. Public API (create, evidence upload, list, detail)
4. Backoffice API (inbox, detail, approval, operational state)
5. Storage adapters (local + S3-compatible)
6. Public frontend (landing, wizard, confirmation, public list)
7. Backoffice frontend (inbox, detail + actions)
8. Testing and hardening (TDD)

Phase 1B:
1. Data model + migrations (Notification, AuditLog)
2. Notifications (providers + dispatch)
3. Audit endpoints
4. Observability (structured logs, basic metrics)

## Dependencies
- PostgreSQL
- S3-compatible storage (MinIO in local dev)
- Email provider (SMTP or API)
- WhatsApp provider (placeholder)

## Tradeoffs
- Prisma over TypeORM for productivity and typing.
- Local storage in dev, S3 in prod for scalability.
- Simple retry job over full queue for MVP.

## CI/CD
- Build and test both apps on each PR.
- Docker images built for `api` and `web`.
- `docker compose` for local dev with all required services.
- Separate `compose` for prod-like deployment (optional for MVP).

## Acceptance criteria (global)
- Public API never returns PII.
- Evidence is never publicly exposed.
- Wizard works end-to-end.
- Public list filters by type/state/date.

## Acceptance criteria (Phase 1B)
- State transitions are audited.
