# 01 — Descripción general del producto

## Qué es ALFA

ALFA es un portal web público **mobile-first (PWA)** que permite a la ciudadanía reportar incidencias de bienestar y protección animal (maltrato, abandono, animales perdidos/encontrados, emergencias, animales sin hogar). Es impulsado por Fundación LASO, que administra y opera la plataforma de forma centralizada durante esta fase.

Principios de diseño que afectan la infraestructura:

- **Cero fricción de instalación:** se accede por URL/QR/enlace; no hay app nativa ni tiendas de aplicaciones. Toda la carga de usuarios llega vía web.
- **El activo central es el caso:** cada reporte es un expediente trazable (id único, evidencia, estados, bitácora, cierre). La integridad y trazabilidad de estos datos es el requisito número uno del sistema.
- **Transparencia pública con privacidad estricta:** existe un listado público de incidencias, pero **anonimizado** — nunca expone datos personales, coordenadas exactas ni evidencia.

## Componentes del sistema (Fase 1)

| Componente | Tecnología | Descripción |
|---|---|---|
| **API Backend** | NestJS 11.1 | Núcleo del sistema: modelo de datos, máquina de estados, generación de IDs, publicación anonimizada, estadísticas, adaptadores de notificación (email/WhatsApp). |
| **Backoffice LASO** | Aplicación web (UI utilitaria) | Herramienta interna de operación: bandeja de reportes, aprobar/rechazar, actualización de estado del caso, disparo/registro de notificaciones, auditoría. **Es el componente de mayor prioridad operativa** — LASO lo usa desde el día 1. |
| **Portal público ciudadano** | Next.js 16.2 + Tailwind + shadcn/ui (PWA) | Landing, formulario wizard de 5 pasos, página de confirmación, listado público de incidencias con filtros y estadísticas, directorios (albergues, clínicas, refugios-adopción), FAQ y privacidad/términos. |
| **Base de datos** | PostgreSQL 16+ **[SUPUESTO]** | Reportes, estados, bitácora/auditoría, directorios, registro de notificaciones. |
| **Almacenamiento de evidencias** | Object storage compatible S3 **[SUPUESTO]** | Fotos/video adjuntos a reportes. **Nunca se sirven al público**; solo acceso interno/admin. |
| **Servicios externos** | Ver documento 06 | Email transaccional (obligatorio soportar), WhatsApp (opcional), validación de cédula (opcional), tiles/geocoding de mapas. |

## Alcance funcional de la Fase 1 (lo que este despliegue debe soportar)

**Portal público:**
- Landing con CTA "reportar incidencia".
- Wizard de reporte en 5 pasos: (1) tipo, (2) detalles y evidencia, (3) ubicación con pin en mapa, (4) contacto/consentimiento, (5) resumen y confirmación con ID copiable.
- Listado público `/incidencias` con filtros por tipo/estado/fecha/zona y estadísticas agregadas.
- Directorios: hub, listados por categoría, ficha de entidad con contacto, formulario "reportar dato desactualizado".
- FAQ y Privacidad/Términos.

**Sistema:**
- ID único por reporte + timestamps.
- Máquina de estados (ver documento 07 para las reglas de negocio asociadas).
- Publicación anonimizada automática en el listado público.
- Estadísticas públicas en casi tiempo real (≤ 2 min tras un cambio de estado).
- Notificaciones por email (obligatorio) y WhatsApp (opcional).

**Backoffice LASO:**
- Bandeja y detalle de reportes; aprobar/rechazar; estado del caso (en proceso / concluido / no concluido); disparo y registro de notificaciones; auditoría de quién aprueba/cambia estado con timestamp.

## Explícitamente fuera de alcance (NO desplegado en Fase 1)

- App móvil nativa.
- Login del ciudadano / "mis reportes" / seguimiento autenticado.
- Chat ciudadano–admin.
- Publicación de evidencia (fotos/video) en el portal público.
- Integración directa con 911 u otras instituciones.
- Pagos, donaciones, crowdsourcing.
- IA para triaje y canal WhatsApp conversacional con IA (Fase 2).

> **Nota de planificación:** la arquitectura es modular para habilitar las fases futuras (Fase 2: canal WhatsApp con IA vía MCP; Fase 3: donaciones y adopciones), pero la infraestructura descrita en este paquete cubre exclusivamente la Fase 1.

## Modelo de estados (referencia para operación)

| Dimensión | Estados | Quién lo gestiona |
|---|---|---|
| Estado del sistema | no iniciado → enviado → recibido \| fallido | Automático |
| Aprobación | pendiente → aprobado \| rechazado | Admin LASO |
| Estado del caso | en proceso → concluido \| no concluido | Admin LASO (solo si aprobado) |
| Estado público | pendiente ⇒ "recibido"; aprobado ⇒ estado del caso; rechazado ⇒ oculto | Derivado automáticamente |

Las estadísticas públicas se calculan **solo** sobre reportes con aprobación = aprobado.
