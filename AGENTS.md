# Repository Guidelines

## Project Structure & Module Organization
- Docs live in `docs/` and define scope, architecture, API, data model, and acceptance criteria.
- The planned monorepo layout is documented in `docs/01-architecture.md`:
  - `apps/api` for the NestJS backend
  - `apps/web` for the Next.js frontend
  - `packages/shared` for shared types/DTOs (optional)
- Tests are expected to live alongside each app (e.g., `apps/api/test`, `apps/web/__tests__`).

## Build, Test, and Development Commands
- Local development is intended to run via Docker Compose (see `docs/00-plan.md`).
- Once scaffolding exists, expected commands will include:
  - `docker compose up` to start API, web, and database services
  - `npm run dev` inside `apps/api` or `apps/web` for standalone dev
  - `npm test` for tests (per app)

## Coding Style & Naming Conventions
- TypeScript is the primary language for both apps.
- Use 2-space indentation and keep filenames lowercase with hyphens (e.g., `report-service.ts`).
- Prefer explicit, domain-based naming (e.g., `report`, `evidence`, `notification`).
- Formatting and linting tools will be defined during scaffolding; follow project configs when added.

## Testing Guidelines
- TDD is required: write a failing test first, implement, run tests, fix, and rerun until passing.
- Mark a task complete only after the test passes.
- Target unit + integration tests for API modules; E2E tests for the full wizard flow.
- Use descriptive test names (e.g., `creates report with consent`).
- Run tests with `npm test` in the relevant app once test frameworks are added.

## Commit & Pull Request Guidelines
- Keep commit messages short and imperative (e.g., "Initial docs").
- Include a brief commit body with 2-4 bullet points explaining what changed and why.
- Use Conventional Commits (e.g., "feat(api): add backoffice reports endpoints").
- PRs should include: a brief description, linked issue (if any), and screenshots for UI changes.
- Keep PRs focused; avoid mixing unrelated changes.

## Security & Configuration Tips
- Never expose PII in public endpoints; verify DTO separation.
- Use `.env` for local config and avoid committing secrets.
- Evidence files must remain private and accessible only through backoffice endpoints.
- For local vs Supabase, set `DATABASE_URL` (see `.env.example`).
