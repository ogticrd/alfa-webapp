# 08 — Observabilidad y operación

## Logs

| Fuente | Contenido | Retención sugerida |
|---|---|---|
| API NestJS | Logs estructurados (JSON): requests, errores, transiciones de estado, resultado de cada envío de notificación | 90 días **[SUPUESTO]** |
| Next.js | Errores de renderizado/servidor | 90 días |
| Reverse proxy | Accesos y errores | 30 días (contienen IPs — tratarlos como dato personal) |
| PostgreSQL | Errores y consultas lentas | 30 días |

- **Los logs de aplicación no contienen PII en claro** (sin cédulas, emails ni teléfonos). Los identificadores de reporte permiten correlacionar sin exponer datos.
- Centralización: cualquier stack que el cliente ya opere sirve (Loki/Grafana, ELK, CloudWatch, etc.) **[SUPUESTO]**. Mínimo aceptable para el MVP: logs de contenedores con rotación (`docker logs` + logrotate) accesibles por el equipo de operación.

## Métricas y monitoreo

Monitoreo mínimo requerido para operar el servicio con el objetivo de disponibilidad (99 %):

| Métrica | Umbral de alerta sugerido |
|---|---|
| Healthcheck API (`/api/health`) y portal | Fallo en 2 verificaciones consecutivas (1–2 min de intervalo) |
| Uso de disco (app y BD) | > 80 % |
| CPU/RAM sostenidos | > 85 % por 10 min |
| Errores 5xx en el proxy | Tasa anómala sostenida |
| Certificado TLS | < 15 días para expirar |
| **Cola de notificaciones** | Envíos fallidos acumulados > umbral, o cola estancada > 10 min |
| Latencia de creación de reporte | p95 > 2 s sostenido |

Nota operativa importante (derivada del requisito SR-04): **distinguir en las alertas** la caída de la plataforma (crítico, afecta a ciudadanos) de la caída de un proveedor de notificaciones (degradación: los reportes siguen creándose; los envíos se reintentan). La segunda no debe despertar a nadie de madrugada, pero sí quedar visible.

## KPIs del producto que el sistema debe poder medir desde el día 1

La aplicación registra los eventos necesarios para estos indicadores; operación debe garantizar que la analítica asociada esté activa desde el go-live:

- Tasa de envío del formulario ≥ 40 %
- Reportes con ubicación válida ≥ 90 %
- Reportes con evidencia adjunta ≥ 50 %
- Tiempo medio de llenado ≤ 5 min
- Entrega de email de confirmación ≥ 95 %
- Actualización de listado/estadísticas tras cambio de estado ≤ 2 min
- % de reportes aprobados dentro de 24–48 h

Los cuatro primeros requieren analítica de frontend (eventos del wizard); los tres últimos salen de datos del backend. Si el cliente tiene requisitos sobre herramientas de analítica permitidas (p. ej. restricciones de cookies/trackers en portales públicos), comunicarlo **antes** del desarrollo del portal público.

## Operación rutinaria

| Tarea | Frecuencia |
|---|---|
| Verificar respaldos de BD ejecutados | Semanal (automatizar la verificación) |
| Prueba de restauración de respaldo | Trimestral |
| Actualizaciones de seguridad del SO / imágenes base | Mensual o según severidad |
| Revisión de espacio en object storage y proyección de crecimiento | Mensual |
| Revisión de fallos de notificación acumulados | Semanal (operación LASO desde el backoffice) |
| Rotación de credenciales de proveedores | Según política del cliente |

## Continuidad y recuperación

| Parámetro | Valor objetivo **[SUPUESTO — a acordar con el cliente]** |
|---|---|
| RPO (pérdida máxima de datos) | ≤ 24 h con respaldo diario; ≤ 15 min si se habilita PITR |
| RTO (tiempo máximo de recuperación) | ≤ 4 h laborables |

Escenarios cubiertos por el diseño:

- **Pérdida de la VM de aplicación:** re-aprovisionar desde imágenes Docker + variables de entorno; sin estado local (el estado vive en BD y object storage).
- **Pérdida de BD:** restaurar último respaldo (+ WAL si hay PITR).
- **Caída de proveedor externo:** sin acción de emergencia; los reportes se crean igual (SR-04) y las notificaciones se reintentan o se re-disparan desde el backoffice.

## Contactos y escalamiento

Completar en el go-live:

| Rol | Responsable | Contacto |
|---|---|---|
| Operación de infraestructura (cliente) | — | — |
| Operación funcional (LASO) | — | — |
| Equipo de desarrollo (soporte de aplicación) | — | — |
| Proveedor de email / WhatsApp (soporte) | — | — |
