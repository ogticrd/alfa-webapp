# 05 — Despliegue y configuración

## Artefactos de despliegue

El proyecto se entrega como un monorepo con dos aplicaciones desplegables **[SUPUESTO — la estructura definitiva se confirma con la entrega del código]**:

| Artefacto | Contenido | Forma de entrega |
|---|---|---|
| `alfa-web` | Next.js 16.2 — portal público (PWA) + backoffice | Imagen Docker (build standalone de Next.js) |
| `alfa-api` | NestJS 11.1 — API backend + migraciones de BD | Imagen Docker |

Build reproducible: Node.js 22 LTS, instalación con lockfile (`npm ci` o equivalente pnpm). Si el cliente compila desde código fuente en lugar de recibir imágenes, necesita acceso al registro/repositorio que se acuerde en la entrega.

## Procedimiento de despliegue (orden estándar)

1. Desplegar/actualizar **staging** y validar humo básico (crear reporte de prueba, aprobarlo en backoffice, verificar listado público y notificación en sandbox).
2. Respaldo de BD de producción (o verificar el automático más reciente).
3. Ejecutar migraciones de BD de la nueva versión (`alfa-api` incluye el comando de migración).
4. Desplegar `alfa-api` (nueva versión).
5. Desplegar `alfa-web`.
6. Verificación post-despliegue: healthchecks (abajo), creación de reporte de prueba end-to-end, verificación de que el listado público **no** expone PII.

Las migraciones son retrocompatibles dentro de una release para permitir rollback de la aplicación sin revertir la BD. Para rollback: volver a la imagen anterior de `alfa-web`/`alfa-api`.

## Healthchecks

| Endpoint | Aplicación | Uso |
|---|---|---|
| `GET /api/health` | NestJS | Liveness/readiness: proceso arriba + conexión a BD. Usar en el proxy/orquestador y en el monitoreo. |
| `GET /` | Next.js | Respuesta 200 del portal. |

**[SUPUESTO — rutas exactas se confirman con la entrega del código.]**

## Variables de entorno

### `alfa-api` (NestJS)

| Variable | Ejemplo | Descripción |
|---|---|---|
| `NODE_ENV` | `production` | Modo de ejecución |
| `PORT` | `3001` | Puerto interno de la API |
| `DATABASE_URL` | `postgresql://alfa_app:***@db:5432/alfa` | Conexión a PostgreSQL |
| `PUBLIC_BASE_URL` | `https://alfa.dominio` | URL pública del portal (para enlaces en emails) |
| `STORAGE_ENDPOINT` / `STORAGE_BUCKET` / `STORAGE_ACCESS_KEY` / `STORAGE_SECRET_KEY` | — | Object storage de evidencias (bucket privado) |
| `STORAGE_MAX_FILE_MB` | `25` | Límite por archivo de evidencia **[SUPUESTO — ajustable por política]** |
| `EMAIL_PROVIDER_API_KEY` (o `SMTP_HOST`/`SMTP_USER`/`SMTP_PASS`) | — | Email transaccional (documento 06) |
| `EMAIL_FROM` | `notificaciones@alfa.dominio` | Remitente verificado en el proveedor |
| `WHATSAPP_API_TOKEN` / `WHATSAPP_PHONE_ID` | — | WhatsApp Business API (opcional; si no se configura, el canal queda desactivado sin afectar el resto) |
| `CEDULA_API_URL` / `CEDULA_API_KEY` | — | Servicio de validación de cédula (opcional; igual que el anterior) |
| `REDIS_URL` | `redis://redis:6379` | Cola de notificaciones y rate limiting (si se despliega Redis) |
| `ADMIN_JWT_SECRET` | (secreto fuerte, ≥ 32 bytes aleatorios) | Firma de sesiones del backoffice |
| `RATE_LIMIT_WINDOW_S` / `RATE_LIMIT_MAX` | `60` / `10` | Límite de creación de reportes por IP **[SUPUESTO — ajustable tras el piloto]** |

### `alfa-web` (Next.js)

| Variable | Ejemplo | Descripción |
|---|---|---|
| `NODE_ENV` | `production` | Modo de ejecución |
| `PORT` | `3000` | Puerto interno |
| `API_BASE_URL` | `http://alfa-api:3001` | URL interna de la API (server-side) |
| `NEXT_PUBLIC_API_URL` | `https://api.alfa.dominio` | URL pública de la API (client-side) |
| `NEXT_PUBLIC_MAPS_KEY` | — | Clave del proveedor de mapas/tiles (documento 06) |

> La lista definitiva de variables se entrega junto con el código (archivo `.env.example` por aplicación). Esta tabla permite al cliente aprovisionar secretos y accesos por adelantado.

## Gestión de secretos

- Los secretos (BD, storage, proveedores, JWT) **no** viven en el repositorio ni en imágenes: se inyectan por variables de entorno desde el mecanismo del cliente (vault, secretos del orquestador, archivos `.env` con permisos 600 en la VM).
- Rotación: prever procedimiento de rotación para `ADMIN_JWT_SECRET` y credenciales de proveedores sin downtime (la API lee secretos al arranque; rotar = actualizar secreto + reinicio ordenado).

## Configuración del reverse proxy

- Redirección 80 → 443 y HSTS.
- Límite de tamaño de request: alineado con `STORAGE_MAX_FILE_MB` (p. ej. `client_max_body_size 30m` si el límite es 25 MB). Si se usa subida directa a storage con URLs prefirmadas, este límite solo aplica al resto de rutas.
- Timeouts de subida ≥ 60 s para las rutas de evidencia (redes móviles lentas).
- Compresión gzip/brotli para assets del portal.
- Cabeceras de seguridad (ver documento 07).
- Si se antepone CDN al portal público: la invalidación de caché debe respetar el requisito de frescura ≤ 2 min para `/incidencias` y estadísticas.

## DNS y correo

- Registros A/AAAA (o CNAME) para `alfa.`, `admin.alfa.`, `api.alfa.`.
- Para la entregabilidad del email transaccional (objetivo ≥ 95 % de entrega de confirmaciones): configurar **SPF, DKIM y DMARC** en el dominio remitente según las instrucciones del proveedor de email elegido. Esto requiere acceso a la zona DNS del cliente y es un prerrequisito del go-live.
