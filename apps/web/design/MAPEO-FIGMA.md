# Mapeo Figma → Rutas del portal público

Archivo Figma: `ynFVWiDvpdYQJpQ9uq2YjQ` (ALFA). Deliverable de Fase 0 (design intake).

| Nodo | Pantalla | Ruta / Estado |
|---|---|---|
| `143:2619` | Landing (hero, ¿Qué es ALFA?, ¿Cómo funciona? 3 pasos, ¿Con quiénes trabajamos? 3 cards directorios, instituciones colaboradoras, CTA maltrato, footer) | `/` |
| `24:230` | Wizard paso 1 — "¿Qué deseas reportar?" 6 cards de tipo | `/reportar` paso 1 |
| `33:1058` | Wizard paso 2 — "Cuéntanos qué ocurrió" (estado vacío: dropzone evidencia, fecha/hora, descripción, detalles adicionales) | `/reportar` paso 2 |
| `239:6939` | Wizard paso 2 — estado con evidencia cargada (thumbnails con botón eliminar) | `/reportar` paso 2 (lleno) |
| `33:1463` | Wizard paso 3 — "Ubicación del incidente" (mapa con pin, "Usar mi ubicación", dirección/ciudad/provincia/CP, punto de referencia) | `/reportar` paso 3 |
| `239:7431` | Wizard paso 4 — "Datos para notificaciones" (toggle OFF) | `/reportar` paso 4 |
| `239:7769` | Wizard paso 4 — toggle ON (cédula+Validar, nombre autocompletado, correo, teléfono/WhatsApp, checkbox términos) | `/reportar` paso 4 (activo) |
| `46:1443` | Paso 5 — "Reporte recibido" (ID grande, Copiar ID, tipo/fecha/estado, Ver directorios / Volver al inicio) | `/reportar` confirmación |
| `216:1737` | Directorios hub (3 categorías con foto, bullets y "Ver directorio" + CTA "Recomendar institución") | `/directorios` |
| `221:2999` | Listado directorio — Clínicas Veterinarias (búsqueda, zona, filtros por etiqueta, ordenar, cards con foto/badges/tel/dirección/horario, paginación) | `/directorios/clinicas` |
| `225:2775` | Listado directorio — Refugios y casas de adopción (misma plantilla) | `/directorios/refugios-adopcion` |
| `229:3801` | Ficha de entidad (descripción, especialidades 2 col, galería de fotos, etiquetas, contacto, Llamar/Escribir, ubicación con mapa, horario semanal, "Abierto ahora", "reportar dato desactualizado") | `/directorios/[categoria]/[id]` |
| `238:3468` | Política de privacidad y términos de uso | `/privacidad` |
| `239:4527` | Preguntas frecuentes (acordeones por sección, card lateral CTA emergencia, formulario "¿No encontraste respuesta?") | `/faq` |

## Pantallas del PDR sin diseño en el set entregado (preguntas abiertas para UX)

- **`/incidencias` (listado público + estadísticas):** el PDR la exige, pero no hay diseño en los nodos entregados. NO se implementa por inferencia; queda como pregunta abierta. Los endpoints (`GET /public/incidents`, `GET /public/stats`) ya están operativos.
- **Formulario "Recomendar institución"** (CTA del hub de directorios): el CTA existe en el diseño pero no la pantalla del formulario. Se implementa un formulario mínimo consistente con el design system, marcado para revisión de UX.
- **Listado de Albergues** (`/directorios/albergues`): no se entregó nodo específico; se aplica la misma plantilla de listado que clínicas/refugios (221:2999 / 225:2775).
- **Página de login del backoffice**: existe `1:11` "Inicio Sesión" en la Portada del archivo; no estaba en el set entregado. Se puede alinear el login del backoffice a ese diseño como mejora.

## Funcionalidades del diseño que requieren extender API/backoffice

1. **Directorios enriquecidos**: los cards/ficha muestran descripción, etiquetas/especialidades, galería de fotos, horario semanal estructurado ("Abierto ahora"), sitio web. El modelo actual (`DirectoryEntry`) no los tiene → migración + CRUD backoffice + upload de fotos.
2. **FAQ — formulario de preguntas**: necesita endpoint público + bandeja en backoffice.
3. **Recomendar institución**: endpoint público + bandeja en backoffice.
4. **Validación de cédula** (paso 4): endpoint interno que responde "no disponible" (sin servicio externo) activando el flujo E2 del caso de uso (nombre manual).

## Desviaciones del PDR detectadas en el diseño (implementadas según Figma)

1. **Especie y color** son opcionales en el diseño del paso 2 (el PDR los marcaba obligatorios). La API se alineó al diseño (campos opcionales) y se agregó **Raza** (no existía en el PDR).
2. **Fecha/hora editables** en el paso 2 (el PDR decía automática). La API acepta `incidentAt` opcional; si no se envía usa el momento de creación.
3. **El envío ocurre en el paso 4** ("Enviar Reporte"); el paso 5 del stepper es la pantalla de éxito "Reporte recibido" (el PDR describía un resumen previo al envío). Implementado según el diseño (nodo 46:1443).
4. **Respuestas de FAQ**: el diseño solo muestra las preguntas (acordeones cerrados) y 2 respuestas visibles. El resto de respuestas se redactó a partir del comportamiento real del sistema — pendiente validación editorial de UX (marcado en `app/faq/page.tsx`).

## Decisiones técnicas de la fase visual

- **Mapa**: Leaflet + tiles públicos de OpenStreetMap (sin API key), aprobado por el usuario. Pin rojo SVG custom fiel al diseño. Fallback manual si falla geolocalización (flujo E7).
- **Validación de cédula**: endpoint `POST /public/cedula/validate` responde 503 sin servicio externo configurado → el wizard activa el flujo E2 (nombre manual), como exige el caso de uso.
- **Assets**: exportados del Figma vía MCP a `public/assets` (los URLs del MCP expiran en 7 días). Iconos de tipo de reporte convertidos a componentes React con `currentColor` para el estado seleccionado.
