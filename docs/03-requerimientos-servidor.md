# 03 — Requerimientos de servidor

## Servidor de aplicación (Next.js + NestJS)

| Recurso | Mínimo | Recomendado producción |
|---|---|---|
| vCPU | 2 | 4 |
| RAM | 4 GB | 8 GB |
| Disco (SO + apps + logs) | 40 GB SSD | 80 GB SSD |
| Red | 100 Mbps | 1 Gbps |

Notas de dimensionamiento:

- El MVP atiende tráfico ciudadano de una fundación en fase de arranque; el perfil esperado es de decenas a pocos cientos de usuarios concurrentes. El dimensionamiento recomendado cubre ese perfil con margen para campañas de difusión (QR, redes sociales), que generan picos puntuales.
- Next.js y NestJS pueden convivir en el mismo servidor como procesos/contenedores separados. Si se separan en dos VMs, 2 vCPU / 4 GB cada una es suficiente.
- La subida de evidencia (fotos/video) es la operación más pesada de red. Si el object storage soporta subida directa con URLs prefirmadas, el servidor de aplicación no procesa esos bytes; si la subida pasa por la API, prever el ancho de banda y el límite de tamaño de request correspondientes (ver documento 05).

## Base de datos

| Recurso | Mínimo | Recomendado producción |
|---|---|---|
| vCPU | 2 | 2–4 |
| RAM | 4 GB | 8 GB |
| Disco | 50 GB SSD | 100 GB SSD (con crecimiento monitoreado) |
| Motor | PostgreSQL 16+ **[SUPUESTO]** | Idem, versión con soporte vigente |

- El volumen de datos estructurados del MVP es bajo (reportes + bitácora + directorios + registro de notificaciones); el disco lo dominan índices y la bitácora de auditoría, que **nunca se depura** (requisito de trazabilidad).
- Si el cliente usa BD gestionada (opción B del documento 02), habilitar respaldos automáticos diarios y retención ≥ 30 días (ver documento 04).

## Almacenamiento de evidencias (object storage)

| Parámetro | Valor |
|---|---|
| Tipo | Object storage compatible S3 (AWS S3, Cloudflare R2, MinIO autoalojado, etc.) **[SUPUESTO]** |
| Capacidad inicial | 100 GB |
| Proyección | ~5–15 MB por reporte con evidencia (fotos comprimidas / video corto). 100 GB ≈ 7.000–20.000 reportes con evidencia. Monitorear y ampliar según adopción. |
| Acceso | **Privado. Sin excepciones.** La evidencia nunca se publica en el portal público (regla de negocio BR-01). Acceso solo desde la API y mediante URLs firmadas de corta duración para el backoffice. |

## Software base

| Componente | Versión | Notas |
|---|---|---|
| Sistema operativo | Linux x86_64 — Ubuntu Server 24.04 LTS o equivalente **[SUPUESTO]** | Cualquier distribución con soporte vigente sirve; los contenedores reducen el acople al SO. |
| Node.js | **22 LTS** | Requisito de runtime: Next.js 16 y NestJS 11 requieren Node ≥ 20.9; se estandariza 22 LTS para todo el proyecto. |
| Gestor de procesos | Docker + Docker Compose (recomendado) o systemd + PM2 | Los artefactos de despliegue se entregan como imágenes de contenedor. **[SUPUESTO]** |
| Reverse proxy | Nginx o Caddy **[SUPUESTO]** | Terminación TLS, compresión (gzip/brotli), límites de tamaño de request, cabeceras de seguridad. |
| Redis | 7+ (opcional, recomendado) **[SUPUESTO]** | Cola de notificaciones con reintentos y rate limiting distribuido. El MVP puede operar sin Redis (reintentos en proceso), pero se recomienda incluirlo desde el inicio. |

## Requisitos de red

| Regla | Detalle |
|---|---|
| Entrante | Solo 80/443 hacia el reverse proxy. Todo lo demás cerrado desde Internet. |
| Interna | App → PostgreSQL (5432), App → Redis (6379), App → object storage. |
| Saliente (del servidor de app) | HTTPS hacia: proveedor de email, WhatsApp Business API, servicio de validación de cédula, geocoding (si se hace server-side). Si el cliente opera firewall de salida, incluir estos destinos en la lista de permitidos. |
| SSH/administración | Restringido por IP o bastión/VPN según política del cliente. |

## Disponibilidad y capacidad

- **Objetivo de disponibilidad de la Fase 1: 99 %** (referencial, definido en los requisitos no funcionales del producto). Esto equivale a ~7 h de indisponibilidad al mes y **no exige** alta disponibilidad multi-nodo; una VM bien operada con respaldos y monitoreo lo cumple.
- Requisito de frescura de datos públicos: un cambio de estado hecho por un admin debe reflejarse en el listado público y las estadísticas en **≤ 2 minutos**. Si se introduce caché/CDN delante del portal, su TTL o mecanismo de invalidación debe respetar ese límite.
- El formulario ciudadano debe ser usable en redes móviles inestables: no introducir en el proxy timeouts agresivos (< 60 s) para las rutas de subida de evidencia.
