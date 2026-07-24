# Plataforma ALFA — Fase 1 (MVP)

Monorepo de implementación. Portal de reportes de incidencias de bienestar y protección animal — Fundación LASO.

## Estado de la implementación

| Componente | Estado | Tecnología |
|---|---|---|
| **API backend** (`apps/api`) | ✅ Implementado y verificado | NestJS 11.1 + Prisma + PostgreSQL 16 |
| **Backoffice LASO** (`apps/backoffice`) | ✅ Implementado y verificado | Next.js 16.2 + Tailwind CSS |
| **Portal público ciudadano** (`apps/web`) | ✅ Implementado desde el diseño de Figma (vía MCP) y verificado | Next.js 16.2 + Tailwind + shadcn/ui + Leaflet/OSM (PWA) |

> Portal público en **http://localhost:3002**: landing, wizard de reporte de 5 pasos (con mapa OSM y subida de evidencia), directorios (hub/listados/fichas con fotos, horarios y "Abierto ahora"), FAQ con formulario y política de privacidad. Diseño implementado 1:1 desde Figma (`apps/web/design/MAPEO-FIGMA.md` documenta el mapeo nodo→ruta y las preguntas abiertas de UX).

## Arranque rápido (desarrollo)

Requisitos: Node.js 22+, Docker.

```bash
# 1. Base de datos
docker compose up -d

# 2. API (puerto 3001)
cd apps/api
cp .env.example .env        # editar ADMIN_JWT_SECRET en entornos reales
npm install
npx prisma migrate dev
npm run seed                # crea admin@alfa.local / Alfa2026! + directorios demo
npm run build && npm run start:prod   # o `npm run dev`

# 3. Backoffice (puerto 3000)
cd ../backoffice
npm install
npm run build && npm start  # o `npm run dev`

# 4. Portal público (puerto 3002)
cd ../web
npm install
PORT=3002 npm run build && PORT=3002 npm start
```

**O todo con Docker:** `docker compose up -d --build` levanta db + api (3001) + backoffice (3000) + portal (3002).

- Portal ciudadano: http://localhost:3002
- Backoffice: http://localhost:3000 → login `admin@alfa.local` / `Alfa2026!`
- Swagger de la API: http://localhost:3001/docs
- Health check: http://localhost:3001/health

## API — Endpoints principales

### Públicos (los consumirá el portal ciudadano)

| Método | Ruta | Descripción |
|---|---|---|
| POST | `/reports` | Crear reporte (multipart; campos del wizard + hasta 5 archivos `evidence`). Rate-limited. |
| GET | `/public/incidents` | Listado anonimizado (BR-01): solo id público, tipo, estado público, zona, fecha. Filtros: `type`, `state`, `zone`, `dateFrom`, `dateTo`, paginación. |
| GET | `/public/incidents/:publicId` | Consulta individual anonimizada. |
| GET | `/public/stats` | Estadísticas sobre aprobados (BR-07): en proceso / concluido / no concluido + %. |
| GET | `/public/directories` | Hub de categorías con conteos. |
| GET | `/public/directories/:categoria` | Listado por categoría (`albergue`, `clinica`, `refugio-adopcion`) con búsqueda. |
| POST | `/public/directories/:categoria/:id/corrections` | "Reportar dato desactualizado". |

### Admin (requieren `Authorization: Bearer <token>`)

| Método | Ruta | Descripción |
|---|---|---|
| POST | `/auth/login` | Login admin → JWT (12 h). |
| GET | `/admin/reports` | Bandeja con filtros (`approval`, `caseState`, `type`, `search`) y paginación. |
| GET | `/admin/reports/:id` | Detalle completo: PII, evidencia, notificaciones, historial de transiciones. |
| POST | `/admin/reports/:id/approve` | Aprobar (solo desde `PENDIENTE`). |
| POST | `/admin/reports/:id/reject` | Rechazar con motivo interno opcional. |
| POST | `/admin/reports/:id/case-state` | Cambiar estado del caso (transiciones validadas). |
| GET | `/admin/reports/:id/evidence/:evidenceId` | Streaming de evidencia (nunca pública). |
| POST | `/admin/notifications/:id/retry` | Re-disparar notificación fallida. |
| GET | `/admin/audit` | Bitácora de auditoría (retención permanente). |
| CRUD | `/admin/directories` | Gestión de directorios + correcciones ciudadanas. |

## Reglas de negocio implementadas

- **Máquina de estados (BR-02/BR-03):** `aprobación: PENDIENTE → APROBADO | RECHAZADO` (terminal); `caso: ∅ → EN_PROCESO → CONCLUIDO | NO_CONCLUIDO` (solo en aprobados, transiciones inválidas → HTTP 409). Estado público derivado según BR-06 (pendiente ⇒ "recibido"; aprobado ⇒ estado del caso; rechazado ⇒ oculto).
- **BR-01 (anonimización):** los endpoints públicos hacen `select` estricto — jamás exponen cédula, nombre, email, teléfono, dirección, coordenadas exactas ni evidencia. La zona pública se deriva (ciudad/provincia o coordenadas redondeadas).
- **BR-04 (consentimiento):** si hay datos de contacto o se activan notificaciones sin `consentAccepted`, la API rechaza con 400. El consentimiento queda registrado con timestamp.
- **SR-02 (auditoría):** toda acción admin (aprobar, rechazar, cambiar estado, reintentos, directorios) registra actor + acción + timestamp; el historial de transiciones distingue actor sistema/admin.
- **SR-04 (independencia de servicios externos):** la creación del reporte nunca espera ni falla por email/WhatsApp; las notificaciones son asíncronas con 3 intentos (backoff 10 s / 60 s), registro `ENVIADA`/`FALLIDA` y re-disparo manual desde el backoffice.

## Notificaciones

- **Email:** `EMAIL_MODE=console` (dev: registra en log y marca enviada) o `EMAIL_MODE=smtp` con `SMTP_*` (producción).
- **WhatsApp:** desactivado si `WHATSAPP_API_TOKEN`/`WHATSAPP_PHONE_ID` están vacíos; con credenciales usa la Cloud API de Meta. El canal es opcional en Fase 1.

## Estructura

```
alfa/
├── docker-compose.yml          # PostgreSQL 16 (dev)
├── apps/
│   ├── api/                    # NestJS 11 — núcleo del sistema
│   │   ├── prisma/schema.prisma  # modelo de datos completo
│   │   ├── prisma/seed.ts        # admin + directorios demo
│   │   └── src/
│   │       ├── auth/             # JWT admin
│   │       ├── reports/          # público + admin + máquina de estados
│   │       ├── notifications/    # email/WhatsApp, reintentos SR-04
│   │       ├── directories/      # directorios público + admin
│   │       └── common/domain.ts  # estados, transiciones, id, zona
│   └── backoffice/             # Next.js 16 — herramienta de operación LASO
│       ├── app/login/            # acceso admin
│       ├── app/(panel)/          # bandeja, detalle, auditoría, directorios
│       └── app/api/              # sesión (cookie httpOnly) + proxy autenticado
```

## Documentación relacionada

La documentación técnica de despliegue para el equipo de infraestructura del cliente está en `docs/`.
