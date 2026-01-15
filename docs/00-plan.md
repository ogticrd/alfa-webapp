# Work Plan (ALFA MVP)

## Goal
Build the ALFA MVP with backend-first focus (API and data model) and a lean frontend aligned to the PRD.

## Assumptions
- Monorepo with two apps: `apps/api` (NestJS) and `apps/web` (Next.js).
- ORM: Prisma (developer experience, clear migrations, strong typing).
- Evidence storage: local filesystem in dev, S3-compatible in prod via adapter.
- Backoffice without authentication for MVP (assumed controlled network).
- Captcha is optional; documented as a recommended mitigation.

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
- Audit logging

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
1. Documentation (this phase)
2. Data model + migrations
3. Public API
4. Backoffice API
5. Notifications
6. Observability
7. Public frontend
8. Backoffice frontend
9. Testing and hardening

## Dependencies
- PostgreSQL
- Local/S3 storage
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
- State transitions are audited.
- Wizard works end-to-end.
- Public list filters by type/state/date.
