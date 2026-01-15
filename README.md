# ALFA MVP

MVP backend-first para reportes de incidencias relacionadas con animales, con portal publico lean y backoffice minimo. La documentacion en `docs/` es la fuente de verdad de alcance, API y modelo de datos.

## Estructura del repositorio
- `apps/api` API REST en NestJS (backend)
- `apps/web` app Next.js (frontend)
- `docs` documentos de producto/arquitectura/API y criterios de aceptacion

## Requisitos
- Docker + Docker Compose
- Node.js (opcional para desarrollo local fuera de Docker)

## Inicio rapido (Docker)
```bash
docker compose up --build
```
- API: `http://localhost:3001/api/v1`
- Swagger: `http://localhost:3001/api/docs`
- Web: `http://localhost:3000`

## Configuracion de entorno
Copia `.env.example` a `.env` y ajusta `DATABASE_URL`.

- Postgres local (por defecto en Docker Compose):
```
DATABASE_URL=postgres://alfa:alfa@localhost:5432/alfa
```
- Supabase (ejemplo):
```
DATABASE_URL=postgresql://postgres:<password>@db.<project-ref>.supabase.co:5432/postgres?sslmode=require
```

## Flujo TDD
Este proyecto usa TDD: empieza con un test fallando, implementa, corre tests, corrige hasta verde y solo entonces marca la tarea como completa.

## Desarrollo API
- Prefijo global: `/api/v1`
- Swagger habilitado en `/api/docs`

## Prisma
Desde `apps/api`:
```bash
npm run prisma:migrate:dev
npm run prisma:migrate:deploy
npm run prisma:generate
```

## Tests
E2E en Docker:
```bash
docker compose -f docker-compose.test.yml up --build --abort-on-container-exit
```

## Estado del proyecto
Ver `docs/STATUS.md` para tareas completas y pendientes.
