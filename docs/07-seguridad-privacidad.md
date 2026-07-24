# 07 — Seguridad y privacidad

La privacidad en ALFA es un **requisito de arquitectura**, no una capa añadida: el portal es público y transparente, pero la especificación del producto (regla BR-01) prohíbe de forma absoluta exponer datos personales. Esta sección resume lo que la infraestructura debe garantizar y lo que la aplicación ya garantiza por diseño.

## Regla BR-01 — Anonimización del listado público (crítica)

El listado público de incidencias y las estadísticas **nunca** exponen:

- Cédula, nombre, email, teléfono
- Dirección exacta ni coordenadas exactas (solo "zona general")
- Evidencia (fotos/video)

Lo único público por reporte: **id público corto, tipo, estado público, fecha, zona general.**

Responsabilidades de infraestructura derivadas:

| Riesgo | Control |
|---|---|
| Acceso directo a BD desde herramientas de terceros (BI, dashboards) | No conceder lecturas sobre tablas base; solo sobre la capa anonimizada (documento 04). |
| Bucket de evidencias accesible públicamente | Bucket privado, sin objetos públicos, verificado en el checklist de go-live. |
| Logs con PII | Los logs de aplicación no registran cédula/email/teléfono en claro; los logs de acceso del proxy no deben retenerse más de lo necesario y quedan bajo el mismo control de acceso que la BD. |
| Respaldos | Los respaldos contienen PII: cifrados y con el mismo nivel de restricción de acceso que producción. |

## Control de acceso al backoffice

- El backoffice (`admin.alfa.*`) es de uso exclusivo del personal de LASO. Autenticación de administradores con sesiones firmadas (`ADMIN_JWT_SECRET`). No existe registro público de administradores; las cuentas se aprovisionan manualmente.
- **Recomendado [SUPUESTO]:** restringir adicionalmente `admin.alfa.*` por lista de IPs o VPN del cliente, y habilitar 2FA si la política del cliente lo permite.
- Toda acción administrativa relevante (aprobar/rechazar, cambio de estado del caso, re-disparo de notificaciones) queda en la **bitácora de auditoría**: quién, qué y cuándo (requisito SR-02). La bitácora es de retención permanente y no debe ser editable por los propios administradores.

## Consentimiento (regla BR-04)

- Si el ciudadano aporta datos de contacto y/o activa notificaciones, el consentimiento explícito es obligatorio y queda registrado junto al reporte (con timestamp).
- Las notificaciones solo se envían a canales con consentimiento registrado. Infraestructura no debe montar procesos paralelos de comunicación (p. ej. exportar emails para campañas) — eso violaría el consentimiento otorgado, que es específico para notificaciones del caso.

## Protección del canal público

| Control | Detalle |
|---|---|
| TLS | Obligatorio en todos los hosts; TLS 1.2+ (recomendado 1.3), HSTS activado. |
| Rate limiting | Límite de creación de reportes por IP (configurable, documento 05) para contener spam/abuso. Aplicado en la API; opcionalmente reforzado en el proxy. |
| Anti-spam | Validación estricta de campos, límites de tamaño y tipo de archivo de evidencia, sanitización de todo texto libre (descripciones, direcciones) antes de almacenar y al renderizar. |
| Cabeceras | `Content-Security-Policy`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy` (cámara/geolocalización solo donde el wizard lo requiere). |
| Subidas | Verificación de tipo real del archivo (no solo extensión), límite de tamaño, almacenamiento fuera del árbol web (object storage privado). |

## Cifrado

- **En tránsito:** HTTPS extremo a extremo; conexiones internas a BD/Redis dentro de red privada (TLS interno si el cliente lo exige por política).
- **En reposo:** discos de BD y bucket de evidencias cifrados con el mecanismo del proveedor o del volumen. Los campos de PII de contacto se manejan con acceso restringido a nivel de aplicación; si la política del cliente exige cifrado a nivel de campo para la cédula, coordinarlo con el equipo de desarrollo antes del go-live.

## Checklist de seguridad para el go-live

1. ☐ HTTPS activo en los tres hosts, HTTP redirige, HSTS activado.
2. ☐ PostgreSQL y Redis inaccesibles desde Internet.
3. ☐ Bucket de evidencias privado (probar acceso anónimo y confirmar 403).
4. ☐ Listado público verificado: sin PII, sin coordenadas exactas, sin evidencia (prueba manual con un reporte real de staging).
5. ☐ Backoffice inaccesible sin autenticación; auditoría registrando acciones.
6. ☐ Rate limiting activo en creación de reportes.
7. ☐ SPF/DKIM/DMARC verificados en el dominio remitente.
8. ☐ Respaldo de BD ejecutado y **restauración probada**.
9. ☐ Secretos fuera del repositorio; permisos de archivos `.env` restringidos.
10. ☐ Prueba SR-04: con el proveedor de email desactivado en staging, el reporte se crea igual y el fallo queda registrado.
