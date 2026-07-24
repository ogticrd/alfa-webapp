# 06 — Servicios externos y dependencias

El producto define cuatro dependencias externas. **Ningún proveedor concreto está fijado por la especificación** — las menciones de proveedores son recomendaciones **[SUPUESTO]** que el cliente puede sustituir. Lo que sí es requisito de producto es el comportamiento ante fallos (última sección).

## 1. Email transaccional — OBLIGATORIO soportar

| Aspecto | Detalle |
|---|---|
| Uso | Confirmación de recepción del reporte (con ID) y notificaciones de cambio de estado, cuando el ciudadano proporcionó email y dio consentimiento. |
| Volumen estimado | Bajo: 1–3 emails por reporte con contacto. |
| KPI asociado | Entrega de email de confirmación ≥ 95 %. |
| Requisitos del proveedor | API transaccional o SMTP autenticado; reportes de entrega/rebote consultables (el sistema registra éxito/fallo por envío). |
| Prerrequisito de infraestructura | SPF + DKIM + DMARC en el dominio remitente (ver documento 05). Sin esto, el KPI de entregabilidad no es alcanzable. |
| Opciones típicas **[SUPUESTO]** | Resend, SendGrid, Amazon SES, Postmark, o SMTP corporativo del cliente si garantiza entregabilidad. |

## 2. WhatsApp — OPCIONAL en Fase 1

| Aspecto | Detalle |
|---|---|
| Uso | Notificaciones de cambio de estado al ciudadano (solo mensajería saliente con plantillas; **sin** IA conversacional — eso es Fase 2). |
| Requisitos | Cuenta de WhatsApp Business API (Meta directamente o un BSP como Twilio/360dialog **[SUPUESTO]**), número verificado, y **plantillas de mensaje aprobadas por Meta** antes del go-live (el proceso de aprobación toma días: iniciarlo con antelación). |
| Consentimiento | Solo se envía a ciudadanos que activaron notificaciones y aceptaron el consentimiento (regla BR-04). El opt-in queda registrado en el sistema. |
| Si no se contrata | El canal queda desactivado por configuración; el sistema opera con email como único canal, usando email como fallback cuando WhatsApp falla. |
| Nota para Fase 2 | El canal conversacional con IA de la Fase 2 reutilizará esta cuenta/número; conviene contratarla pensando en esa evolución, pero no es requisito de la Fase 1. |

## 3. Validación de cédula — OPCIONAL

| Aspecto | Detalle |
|---|---|
| Uso | Autocompletar el nombre del ciudadano en el paso 4 del wizard, únicamente si el ciudadano introduce su cédula voluntariamente. |
| Requisitos | Acceso al servicio de consulta correspondiente (p. ej. padrón/JCE u homólogo local) con las autorizaciones legales que apliquen. **La gestión del convenio/acceso es del cliente.** |
| Tratamiento del dato | La cédula es PII estricta: no se publica nunca, viaja y se almacena protegida (ver documento 07). |
| Si no está disponible | El wizard permite continuar sin validación e ingresar el nombre manualmente. No bloquea ningún flujo. |

## 4. Mapas y geocodificación

| Aspecto | Detalle |
|---|---|
| Uso | Paso 3 del wizard: pin en mapa (lat/lng) + dirección textual. Visualización de zona general (no exacta) en contextos públicos. |
| Requisitos | Proveedor de tiles + geocoding: Google Maps Platform, Mapbox, o OpenStreetMap/Nominatim con política de uso adecuada **[SUPUESTO]**. Presupuestar según volumen de cargas del formulario. |
| Consideración de red | El consumo de tiles es del navegador del ciudadano (no del servidor). Si el cliente exige que todo el tráfico pase por su infraestructura, se necesitaría un proxy de tiles — no está contemplado por defecto. |

## Comportamiento ante fallos de servicios externos — REQUISITO DE PRODUCTO (SR-04)

Esta es la regla más importante de esta sección para infraestructura y monitoreo:

> **El envío del formulario ciudadano NO depende de ningún servicio externo.** Si email, WhatsApp o validación de cédula están caídos, el reporte se crea igual, queda publicado (anonimizado) y el sistema registra la notificación como pendiente/fallida con reintentos.

Implicaciones operativas:

- Una caída del proveedor de email **no es un incidente de disponibilidad de la plataforma**; es una degradación del canal de notificación. Las alertas deben distinguir ambos casos (ver documento 08).
- Los reintentos de notificación son asíncronos (cola). Tras agotar reintentos, el fallo queda registrado y visible en el backoffice; el admin puede re-disparar la notificación.
- La validación de cédula tiene timeout corto y fallback silencioso a entrada manual: nunca debe bloquear el paso 4 del wizard.
