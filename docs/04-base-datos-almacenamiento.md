# 04 — Base de datos y almacenamiento

## Base de datos relacional

**Motor:** PostgreSQL 16+ **[SUPUESTO — recomendación del equipo de desarrollo; coordinar antes de aprovisionar si el cliente prefiere otro motor relacional]**

### Entidades principales que aloja

| Grupo | Contenido | Sensibilidad |
|---|---|---|
| Reportes | Datos del incidente: tipo, descripción, especie, color, tamaño, placa, crías, fecha/hora, referencias de evidencia | Media |
| Ubicación | Pin lat/lng exacto, dirección textual, zona general derivada | **Alta** — las coordenadas exactas y la dirección son PII operativa: solo backoffice |
| Contacto | Cédula, nombre, email, teléfono/WhatsApp, consentimiento | **Alta** — PII estricta, nunca se publica |
| Estados | Estado del sistema, aprobación, estado del caso, estado público derivado | Media |
| Bitácora / auditoría | Quién aprueba/cambia estado + timestamp, historial de transiciones | Media — **retención permanente** |
| Notificaciones | Registro de envíos email/WhatsApp: éxito/fallo/reintentos | Media |
| Directorios | Albergues, clínicas, refugios-adopción: fichas, contactos, correcciones reportadas | Baja (información pública) |

### Configuración requerida

- **Codificación:** UTF-8. **Zona horaria:** almacenar en UTC; presentar en hora local en las aplicaciones.
- **Acceso:** usuario de aplicación con privilegios mínimos (sin SUPERUSER). Las migraciones de esquema se ejecutan con un rol separado durante los despliegues.
- **Conexiones:** pool desde NestJS (tamaño típico 10–20). Si se usa BD gestionada con límite de conexiones bajo, coordinar el tamaño del pool.
- **Red:** accesible únicamente desde la red interna (ver documento 03).

### Separación lógica público/privado (crítica)

El listado público se sirve desde consultas/vistas que exponen **exclusivamente**: id público corto, tipo de reporte, estado público, fecha de creación y zona general. La capa de datos está diseñada para que la anonimización sea estructural (vistas/consultas dedicadas), no un filtrado en frontend. El equipo de infraestructura no debe crear accesos de lectura directos a las tablas base para terceros (dashboards, BI, etc.) sin pasar por esta capa.

## Almacenamiento de evidencias (objetos)

| Aspecto | Requerimiento |
|---|---|
| Servicio | Object storage compatible S3 **[SUPUESTO]** (AWS S3, Cloudflare R2, MinIO autoalojado, etc.) |
| Visibilidad del bucket | **Privado.** Sin listado público, sin objetos públicos, sin URLs permanentes. |
| Acceso de lectura | Solo la API backend; el backoffice recibe URLs firmadas de expiración corta (minutos). |
| Escritura | Vía API o subida directa con URL prefirmada generada por la API. |
| Tipos de archivo | Imágenes (JPEG/PNG/WebP/HEIC) y video corto (MP4/MOV). Límite de tamaño por archivo configurable (ver documento 05). |
| Cifrado | En reposo, con el mecanismo del proveedor (SSE) o del volumen si es autoalojado. |
| Versionado | Recomendado activarlo: la evidencia es parte del expediente del caso y no debe poder sobrescribirse silenciosamente. |

## Respaldos y retención

| Elemento | Frecuencia | Retención | Notas |
|---|---|---|---|
| PostgreSQL — respaldo completo | Diario | ≥ 30 días | Automatizado. Probar restauración al menos una vez antes del go-live y luego trimestralmente. |
| PostgreSQL — PITR/WAL (si BD gestionada) | Continuo | 7–30 días | Recomendado; incluido en la mayoría de servicios gestionados. |
| Object storage (evidencias) | Según proveedor (replicación/versionado) | Igual al ciclo de vida del caso | La evidencia es parte del expediente; no aplicar políticas de expiración automática sin decisión explícita de LASO/legal. |
| Bitácora de auditoría | Incluida en el respaldo de BD | **Permanente** | Requisito de trazabilidad del producto (SR-02). |

**Punto de decisión pendiente para el cliente/LASO (no definido en la especificación de Fase 1):** política de retención y eliminación de PII de contacto (cédula, email, teléfono) a largo plazo. Hasta que exista esa política, la infraestructura debe conservar los datos cifrados en reposo y con acceso restringido.

## Migraciones de esquema

- El esquema evoluciona por migraciones versionadas incluidas en cada release del backend.
- Las migraciones se ejecutan como paso previo al arranque de la nueva versión de la API (ver procedimiento en documento 05), primero en staging y luego en producción.
- Nunca aplicar cambios de esquema manuales fuera del mecanismo de migraciones.
