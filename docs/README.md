# Plataforma ALFA — Documentación Técnica de Despliegue

**Producto:** ALFA — Portal web público mobile-first (PWA) para reportes de incidencias de bienestar y protección animal
**Fase cubierta:** Fase 1 (MVP)
**Audiencia:** Equipo técnico del cliente (infraestructura / operaciones / seguridad)
**Versión del documento:** 1.0 — 23 de julio de 2026

---

## Propósito

Este paquete describe los requerimientos de servidor, arquitectura de despliegue, dependencias externas, configuración, seguridad y operación necesarios para desplegar y operar adecuadamente la plataforma ALFA en un entorno de producción.

## Contenido del paquete

| Documento | Contenido |
|---|---|
| `01-descripcion-general.md` | Qué es ALFA, componentes del sistema y alcance de la Fase 1 |
| `02-arquitectura-despliegue.md` | Topología de despliegue, componentes, puertos y flujos de red |
| `03-requerimientos-servidor.md` | Especificaciones de hardware, sistema operativo, runtime y red |
| `04-base-datos-almacenamiento.md` | Base de datos, almacenamiento de evidencias, respaldos y retención |
| `05-despliegue-configuracion.md` | Procedimiento de despliegue, variables de entorno y dominios |
| `06-servicios-externos.md` | Proveedores de email, WhatsApp, validación de cédula y mapas |
| `07-seguridad-privacidad.md` | TLS, control de acceso, anonimización de PII, consentimiento y auditoría |
| `08-observabilidad-operacion.md` | Logs, métricas, alertas, KPIs y plan de continuidad |

## Cómo leer este paquete

- Los elementos marcados como **[SUPUESTO]** no están fijados por la especificación del producto y son recomendaciones del equipo de desarrollo. El cliente puede sustituirlos por equivalentes de su preferencia (p. ej. otro proveedor cloud o de email), siempre que se respeten los requisitos funcionales indicados.
- Los elementos marcados como **[OBLIGATORIO]** son restricciones de diseño del producto y no deben sustituirse sin acuerdo con el equipo de desarrollo.

## Resumen ejecutivo para infraestructura

- **Stack de aplicación [OBLIGATORIO]:** Next.js 16.2 (frontend PWA), NestJS 11.1 (API backend), Tailwind CSS + shadcn/ui.
- **Runtime:** Node.js 22 LTS.
- **Base de datos [SUPUESTO]:** PostgreSQL 16+.
- **Mínimo viable de producción:** 1 servidor de aplicación (4 vCPU / 8 GB RAM), 1 servidor/instancia de base de datos (2 vCPU / 4 GB RAM), almacenamiento de objetos para evidencias (100 GB iniciales), reverse proxy con TLS.
- **HTTPS es obligatorio en todo el sitio** (requisito técnico de la PWA, no solo de seguridad).
- El envío de reportes ciudadanos **no debe depender de servicios externos**: si email/WhatsApp/validación de cédula fallan, el reporte se crea igual (requisito SR-04 del producto). La infraestructura debe respetar este aislamiento.
