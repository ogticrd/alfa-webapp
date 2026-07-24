# Auditoría UX/Accesibilidad — Backoffice ALFA (Fundación LASO)

**Fecha:** 2026-07-23
**Alcance:** Login, Bandeja de reportes, Detalle de reporte, Directorios, Bandeja de entrada, Auditoría.
**Método:** Revisión de las 6 capturas actuales + lectura del código fuente (`app/(panel)/*`, `app/login`, `lib/labels.ts`, `app/globals.css`) + cálculo de ratios de contraste WCAG 2.1 (fórmula de luminancia relativa) para cada par de colores usado.
**Dolor reportado por el usuario:** "los colores de la interfaz no tienen nada de contraste y puede mejorar en sentido general". El diagnóstico lo confirma: el problema no es tanto que los badges fallen AA (la mayoría pasa), sino que **toda la estructura de la UI (bordes, separadores, jerarquía, estados vacíos, acciones) vive entre 1.0:1 y 3.3:1**, por lo que la interfaz se percibe "lavada" y sin jerarquía.

---

## Ratios de contraste medidos (referencia para todos los hallazgos)

| Par de colores (uso) | Ratio | AA requerido | Resultado |
|---|---|---|---|
| Texto `#ededed` sobre tarjeta `bg-white` (**modo oscuro**) | **1.17:1** | 4.5:1 | FALLA crítica |
| Hover de fila `zinc-50` vs blanco | 1.04:1 | 3:1 (no-texto) | FALLA |
| Separador de filas `zinc-100` vs blanco | 1.10:1 | 3:1 | FALLA |
| Borde tarjetas/tablas `zinc-200` vs blanco | 1.27:1 | 3:1 | FALLA |
| Borde "pendiente" inbox `amber-200` vs blanco | 1.25:1 | 3:1 | FALLA |
| Borde de inputs `zinc-300` vs blanco | 1.48:1 | 3:1 | FALLA |
| Texto vacíos/placeholder `zinc-400` sobre blanco | **2.56:1** | 4.5:1 | FALLA |
| Texto resuelto (`opacity-60` sobre zinc-500) | ~2.34:1 | 4.5:1 | FALLA |
| Anotaciones `amber-600` (PII, "no publicable") sobre blanco, 12px | **3.19:1** | 4.5:1 | FALLA |
| Blanco sobre `green-600` (**botón Aprobar reporte**, 14px) | **3.30:1** | 4.5:1 | FALLA |
| Texto secundario `zinc-500` sobre blanco | 4.83:1 | 4.5:1 | Pasa (marginal) |
| Blanco sobre `red-600` (Confirmar rechazo) | 4.83:1 | 4.5:1 | Pasa |
| Blanco sobre `blue-600` (Guardar) | 5.17:1 | 4.5:1 | Pasa |
| Links `blue-700` sobre blanco | 6.70:1 | 4.5:1 | Pasa |
| Badges (amber-800/100, green-800/100, blue-800/100, red-800/100) | 6.4–7.2:1 | 4.5:1 | Pasan |

Conclusión del dolor reportado: **los colores de contenido pasan por poco, pero los colores de estructura (bordes, fondos, hovers, señales de estado) y varias piezas clave (botón Aprobar, textos de vacío, anotaciones PII) fallan.** Eso produce la sensación de "nada de contraste".

---

## 1. Hallazgos priorizados

### P0 — Corregir de inmediato

---

#### P0-1 · El modo oscuro está roto: texto invisible (1.17:1)

- **Pantalla:** todas (incluido Login).
- **Problema:** `app/globals.css` (líneas 15–20) cambia `--foreground` a `#ededed` cuando el sistema operativo está en modo oscuro, pero **todas** las tarjetas, tablas y el formulario de login usan `bg-white` hardcodeado sin fijar color de texto. Resultado: texto `#ededed` sobre blanco = **1.17:1** — la interfaz es ilegible para cualquier operador con su SO en modo oscuro.
- **Por qué importa para LASO:** un operador con macOS/Windows en oscuro (configuración muy común) abre el backoffice y literalmente no ve el contenido de ninguna tarjeta. Es el fallo de mayor severidad posible y explica quejas de "no se ve nada".
- **Recomendación:** decisión binaria: (a) *quick fix* — eliminar el bloque `@media (prefers-color-scheme: dark)` de `globals.css` y servir siempre tema claro; o (b) soportar oscuro de verdad con tokens semánticos (`--surface`, `--text`, `--border`) y sin `bg-white` literales. No dejar el estado intermedio actual.
- **Código:** `app/globals.css:15-20`; `bg-white` en `app/(panel)/page.tsx:87`, `app/(panel)/reports/[id]/page.tsx:116` y ~15 sitios más.

---

#### P0-2 · Jerarquía visual plana: la estructura de la UI vive entre 1.0:1 y 1.5:1

- **Pantalla:** todas; más grave en Bandeja y Directorios.
- **Problema:** separadores de fila `border-zinc-100` (1.10:1), bordes de tarjeta/tabla `zinc-200` (1.27:1), bordes de inputs `zinc-300` (1.48:1) y hover de fila `zinc-50` (1.04:1). WCAG 1.4.11 exige ≥3:1 para límites de componentes de UI. Además todo es blanco-sobre-blanco: no hay fondo de página que separe las tarjetas del lienzo.
- **Por qué importa para LASO:** el operador escanea la bandeja decenas de veces al día; sin separadores perceptibles las filas "se funden", el ojo pierde la línea al leer 8 columnas, y los inputs (búsqueda, formularios) apenas se distinguen del fondo. Es la causa raíz #1 de la queja de contraste.
- **Recomendación:** fondo de página `zinc-50`/`zinc-100` (las tarjetas blancas ganan definición gratis); subir separadores de fila a `zinc-200`, bordes de tarjeta a `zinc-300` como mínimo perceptual (y ≥3:1 en inputs: `zinc-400`+ o borde 1.5px); hover de fila a `zinc-100` + `cursor-pointer`; cabeceras de tabla con fondo `zinc-50` y texto `zinc-700`.
- **Código:** `app/(panel)/layout.tsx:13` (no hay fondo de página), `app/(panel)/page.tsx:87,90,110`, `lib/labels.ts`, inputs en `directory-manager.tsx:168`.

---

#### P0-3 · La acción más importante del sistema falla contraste: "Aprobar reporte" a 3.30:1

- **Pantalla:** Detalle de reporte (también Directorios e Inbox).
- **Problema:** blanco sobre `green-600` = 3.30:1 (AA exige 4.5:1 en texto de 14px). Misma familia de fallos: anotaciones críticas de privacidad en `amber-600` a 12px = 3.19:1 ("(PII)", "(exacta — uso interno, no publicable)", "(nunca se publica)"); textos de estado vacío y placeholders en `zinc-400` = 2.56:1.
- **Por qué importa para LASO:** "Aprobar" publica el reporte al portal ciudadano: es la decisión de mayor consecuencia y es el elemento con peor contraste del panel. Y las anotaciones amber son *avisos de manejo de datos personales* — que el aviso "no publicable" sea lo menos legible de la tarjeta es un riesgo operativo real (publicar ubicación exacta o PII por descuido).
- **Recomendación:** botón Aprobar a `bg-green-700` (blanco/green-700 = 5.02:1) con `font-semibold`; anotaciones PII convertidas en badges con fondo (`bg-amber-100 text-amber-800`, 6.4:1) e ícono de candado/ojo tachado, no texto suelto; vacíos y placeholders a `zinc-600` (7.7:1) o `zinc-500` mínimo.
- **Código:** `report-actions.tsx:50` (`bg-green-600`), `reports/[id]/page.tsx:133,159,227` (amber-600), `text-zinc-400` en múltiples archivos.

---

#### P0-4 · Acciones irreversibles sin confirmación, sin feedback de éxito y sin undo

- **Pantalla:** Detalle, Directorios, Inbox.
- **Problema:**
  - **Aprobar reporte**: 1 clic, sin confirmación, sin undo (Rechazar sí tiene 2 pasos — asimetría correcta pero incompleta).
  - **Desactivar entidad** (`directory-manager.tsx:409`): 1 clic en un link rojo pegado a "Editar", sin confirmación — un misclick oculta la entidad del portal público.
  - **Eliminar foto**: botón "×" de 16px (`size-4`) que solo aparece en hover (`hidden group-hover:flex`), sin confirmación — invisible, imposible en táctil, y destructivo.
  - **Ningún flujo muestra confirmación de éxito**: todo es `router.refresh()` silencioso; el único feedback es que el badge cambió (si el operador sabe dónde mirar). `ResolveButton` y `ResolveCorrection` ni siquiera manejan errores del fetch.
- **Por qué importa para LASO:** decenas de decisiones al día + cero fricción en lo irreversible + cero confirmación = errores garantizados e inseguridad ("¿se guardó?"), que suele traducirse en doble clic y acciones duplicadas.
- **Recomendación:** confirmación (dialog nativo o modal ligero) para Aprobar, Desactivar y borrar foto, indicando la consecuencia ("Se publicará en el portal ciudadano"); toast de éxito/error global para toda mutación; botones con estado ocupado visible ("Aprobando…"), no solo `opacity-50`; targets ≥24×24px y siempre visibles (WCAG 2.5.8).
- **Código:** `report-actions.tsx:47-52`, `directory-manager.tsx:364-371,407-414`, `inbox/resolve-button.tsx`, `resolve-correction.tsx`.

---

#### P0-5 · La Bandeja no está diseñada como cola de triaje (la pantalla más usada)

- **Pantalla:** Bandeja de reportes.
- **Problema:**
  1. La vista por defecto es "Todos" — el trabajo diario es "Pendientes".
  2. Los tabs no tienen contadores ("Pendientes (12)"), así que la carga de trabajo es invisible.
  3. **Una "Emergencia animal" se ve idéntica a un "Animal perdido"**: el tipo es texto plano sin ninguna señal de prioridad.
  4. El área clicable es solo el ID en fuente mono (`page.tsx:112-117`); el resto de la fila no navega.
  5. No hay orden visible ni edad del reporte ("hace 2 h" importa más que "23/7/26, 10:41 p. m." para triaje/SLA).
  6. Columnas "EVID." y "NOTIF." crípticas, llenas de ceros que solo agregan ruido.
- **Por qué importa para LASO:** cada fricción se multiplica por decenas de reportes al día. Hoy el operador debe: cambiar de tab manualmente, escanear sin señales de prioridad, apuntar a un link de ~90px, y hacer aritmética mental de fechas.
- **Recomendación:** default = Pendientes (o pendientes primero) con contador por tab; acento visual para EMERGENCIA/MALTRATO (borde izquierdo rojo/ámbar 3px + ícono en la celda Tipo); fila completa clicable con hover perceptible; edad relativa ("hace 2 h") con fecha completa en tooltip/title; fusionar EVID./NOTIF. en indicadores compactos solo cuando >0 (📎 2) o moverlos al detalle.
- **Código:** `app/(panel)/page.tsx:31-36` (TABS sin counts), `:109-143` (fila), `lib/labels.ts:47-52` (fmtDate).

---

### P1 — Alta prioridad

---

#### P1-6 · Estados codificados solo por color y dos columnas de badges gemelas

- **Pantalla:** Bandeja, Detalle.
- **Problema:** "Aprobación" (Pendiente/Aprobado/Rechazado) y "Caso" (En proceso/Concluido/No concluido) usan chips idénticos en forma y tamaño, distinguidos solo por tono pastel (WCAG 1.4.1 — el color no puede ser el único medio). En escaneo rápido, `amber-100` y `green-100` a 12px son casi intercambiables; y "Aprobado + En proceso" vs "Aprobado + Concluido" exige leer dos chips por fila. Verde además significa tres cosas distintas (Aprobado, Concluido, Activa).
- **Por qué importa para LASO:** el estado es *el* dato de triaje; usuarios con daltonismo (8% de hombres) no pueden distinguirlos, y todos pagan un impuesto cognitivo por fila.
- **Recomendación:** añadir ícono o prefijo a cada badge (● Pendiente / ✓ Aprobado / ✕ Rechazado); diferenciar familias visualmente (Aprobación = chip sólido con punto; Caso = chip outline); considerar una sola columna "Estado" combinada (Pendiente → En proceso → Concluido / Rechazado) que refleje el flujo real; documentar la semántica de color en un solo lugar (`lib/labels.ts` ya es ese lugar — bien).
- **Código:** `lib/labels.ts:35-45`, `page.tsx:121-138`.

---

#### P1-7 · Vocabulario interno filtrado a la UI (enums crudos y errores de API sin traducir)

- **Pantalla:** Detalle (Historial), Auditoría, Directorios.
- **Problema:**
  - Historial de estados muestra `ENVIADO → RECIBIDO`, `∅`, y el nombre del campo en mono uppercase (`reports/[id]/page.tsx:198-211`) pese a que `PUBLIC_STATE_LABELS` existe en `lib/labels.ts` y no se usa.
  - Auditoría muestra `SUBIR_FOTOS_DIRECTORIO` crudo (visible en la captura): falta la clave en `ACTION_LABELS` (`audit/page.tsx:13-22`), junto con las de eliminar foto y resolver mensajes.
  - Errores de validación en Directorios se muestran tal cual llegan del API NestJS, unidos por comas y en inglés (`directory-manager.tsx:113-120`).
- **Por qué importa para LASO:** los operadores no son desarrolladores; los enums crudos socavan la confianza y obligan a memorizar jerga técnica. La bitácora es además evidencia de gestión ante terceros.
- **Recomendación:** mapear todos los valores visibles con los diccionarios de `lib/labels.ts` (completar `ACTION_LABELS`, usar `PUBLIC_STATE_LABELS` en el historial, traducir `field`); interceptar errores del API y mostrar mensajes en español orientados a la acción.

---

#### P1-8 · Navegación sin estado activo, nombres confundibles y sin identidad de usuario

- **Pantalla:** header global.
- **Problema:** los 4 links del nav son idénticos (`text-zinc-600`) sin importar la sección actual — no hay "¿dónde estoy?" (`layout.tsx:18-34`). "Bandeja" y "Bandeja de entrada" son dos secciones distintas con nombres casi iguales. No hay badge de pendientes en el nav (el operador debe entrar a cada sección para saber si hay trabajo). No se muestra quién está logueado (relevante en un panel auditado con varios administradores).
- **Por qué importa para LASO:** orientación básica (WCAG 2.4.8) y priorización del trabajo diario; la ambigüedad "Bandeja/Bandeja de entrada" produce clics errados constantes.
- **Recomendación:** estado activo con `usePathname()` (peso semibold + subrayado/2px inferior, no solo color); renombrar a "Reportes" y "Mensajes" (o "Consultas"); badges de conteo pendiente en nav ("Reportes • 12", "Mensajes • 1"); mostrar email del admin junto a "Salir".

---

#### P1-9 · Formulario de Directorios: placeholders como única etiqueta

- **Pantalla:** Directorios (crear/editar).
- **Problema:** los 12 campos usan solo `placeholder` (`directory-manager.tsx:196-262`) — incumple WCAG 3.3.2. En cuanto un campo tiene valor, no hay forma de saber qué es ("¿este número era Teléfono o WhatsApp? ¿este era lat o lng?"). El placeholder además renderiza a ~2.5:1. El formulario aparece arriba de la tabla, desconectado de la fila editada, sin título que diga *qué* entidad se está editando, y "Guardar" no indica sobre qué actúa.
- **Por qué importa para LASO:** el directorio se publica al portal ciudadano; un teléfono en el campo equivocado o lat/lng invertidos son errores públicos. Editar sin contexto ("¿estoy editando PetSalud o San Martín?") invita a sobrescribir la entidad equivocada.
- **Recomendación:** `<label>` visible por campo (los placeholders quedan como ejemplo de formato); título del panel "Editando: Clínica Veterinaria PetSalud" / "Nueva entidad"; agrupar en secciones (Identidad, Contacto, Ubicación, Horario); validación inline por campo; a mediano plazo mover a drawer/modal o página dedicada.

---

#### P1-10 · Inbox: la señal de "pendiente" es invisible y las resueltas quedan ilegibles

- **Pantalla:** Bandeja de entrada.
- **Problema:** lo único que distingue una consulta pendiente es un borde `amber-200` a **1.25:1** — imperceptible (se ve en la captura: la tarjeta parece igual a cualquier otra). Las resueltas usan `opacity-60` sobre toda la tarjeta, dejando el texto secundario en ~2.3:1 (ilegible justo cuando el operador quiere consultar el histórico). El email del ciudadano no es un link `mailto:` y no existe flujo de respuesta: "Marcar resuelta" (botón gris de 12px, el único CTA) implica que el operador respondió por fuera, sin registro.
- **Por qué importa para LASO:** responder consultas ciudadanas es una tarea diaria; hoy el estado pendiente/resuelto (el dato central de la pantalla) es casi invisible, y el flujo real de respuesta ocurre fuera del sistema sin trazabilidad.
- **Recomendación:** badge de estado explícito ("● Pendiente" ámbar / "✓ Resuelta" verde) + fondo `amber-50` con borde `amber-400` para pendientes; eliminar `opacity-60` (badge + texto `zinc-600` bastan); `mailto:` en el email (con asunto prellenado con el ID de la consulta); confirmación al marcar resuelta y manejo de error en `ResolveButton`.
- **Código:** `inbox/page.tsx:54-75`, `resolve-button.tsx`.

---

#### P1-11 · Detalle: layout etiqueta-izquierda/valor-derecha rompe el escaneo y Aprobar no avisa cuando no hay evidencia

- **Pantalla:** Detalle de reporte.
- **Problema:** el componente `Row` (`reports/[id]/page.tsx:76-83`) usa `justify-between` con valor alineado a la derecha: con etiquetas cortas y tarjetas de ~720px, el ojo salta un hueco de 400–500px por cada dato, y los "—" quedan flotando en el margen derecho (visible en la captura: una columna de guiones). Las descripciones largas se alinean a la derecha, antinatural para leer. Además, se puede aprobar un reporte con 0 evidencias y contacto anónimo sin ningún aviso contextual.
- **Por qué importa para LASO:** el detalle es donde se toma la decisión aprobar/rechazar; el operador necesita leer 15–20 pares etiqueta-valor rápido y evaluar la credibilidad del reporte (evidencia, contacto) antes de publicar.
- **Recomendación:** pares en dos columnas pegadas (etiqueta `w-40 text-zinc-600` + valor alineado a la izquierda) o grid de definición; descripción como bloque de párrafo, no como fila; resumen de contexto junto a las acciones ("⚠ Sin evidencia · Reporte anónimo") para decisiones informadas.

---

#### P1-12 · Fechas ambiguas en todo el panel: "23/7/26"

- **Pantalla:** todas las que listan fechas.
- **Problema:** `fmtDate` usa `dateStyle: 'short'` (`lib/labels.ts:47-52`) → "23/7/26, 10:41 p. m.". Año de 2 dígitos ambiguo (¿2026 o día 26?), y hora siempre presente aunque para triaje lo útil es la antigüedad.
- **Por qué importa para LASO:** la bitácora de auditoría es un registro formal ("retención permanente") con fechas ambiguas; y en la bandeja la fecha absoluta obliga a calcular mentalmente cuán viejo es cada reporte.
- **Recomendación:** listados → tiempo relativo ("hace 2 h", "ayer") con fecha completa en `title`; detalle y auditoría → "23 jul 2026, 10:41 p. m." (`dateStyle: 'medium'`).

---

### P2 — Mejoras necesarias, menor urgencia

---

#### P2-13 · Auditoría: JSON crudo, sin enlaces, sin filtros

- **Pantalla:** Auditoría.
- **Problema:** la columna Detalle muestra JSON crudo truncado (`{"to":"EN_PROCESO","from":null,...}`) en mono 12px; el `publicId` que aparece dentro del JSON no enlaza al reporte; no hay filtros por admin/acción/fecha ni paginación (`pageSize=100` fijo, `audit/page.tsx:26` — el registro 101 es inaccesible desde la UI).
- **Por qué importa para LASO:** la bitácora existe para responder "¿quién hizo qué a cuál reporte?"; hoy exige leer JSON y buscar el reporte a mano.
- **Recomendación:** renderizar el detalle en lenguaje natural ("Cambió el caso de INC-QSBK8R5J a **En proceso**") con el ID como link a `/reports/…`; filtros básicos y paginación real; JSON crudo disponible bajo un expandible para lo forense.

---

#### P2-14 · Accesibilidad de base: foco, labels ARIA, semántica de tabla y affordances solo-hover

- **Pantalla:** todas.
- **Problema:** no hay estilos `focus-visible` propios (se depende del default del navegador sobre componentes muy personalizados); el input de búsqueda no tiene `<label>` ni `aria-label` ni botón de envío (solo Enter, nada indica cómo buscar — `page.tsx:76-84`); la paginación y los tabs no marcan `aria-current`; los `<th>` no llevan `scope="col"`; varias affordances existen solo en hover (× de fotos, subrayado de links de acción).
- **Por qué importa para LASO:** uso intensivo diario favorece teclado; sin anillo de foco consistente la navegación por Tab es adivinanza.
- **Recomendación:** en `globals.css` un anillo global (`:focus-visible { outline: 2px solid #2563eb; outline-offset: 2px }`); `aria-label="Buscar reportes"` + botón/ícono de búsqueda visible; `aria-current="page"` en tab/página activa; `scope="col"`; ninguna acción disponible únicamente en hover.

---

#### P2-15 · Inconsistencias de sistema: tipografía, paginación que no escala

- **Pantalla:** todas / Bandeja.
- **Problema:** el layout raíz carga Geist y define `--font-sans`, pero `globals.css:25` fuerza `font-family: Arial` en el body — se paga el coste de la fuente sin usarla y la UI queda con Arial genérico; la paginación de la bandeja enumera *todas* las páginas como botones (`page.tsx:148-162`) — con 40 páginas serán 40 botones; no hay estados de carga entre navegaciones del servidor.
- **Recomendación:** `font-family: var(--font-sans)` en el body; paginación Anterior/Siguiente + "Página X de Y" (+ números truncados si se desea); `loading.tsx` con esqueletos para bandeja y detalle.

---

## 2. Quick wins (bajo esfuerzo / alto impacto)

Estimación total: ~1–2 días de trabajo. La mayoría son cambios de clases Tailwind o diccionarios.

| # | Cambio | Archivo(s) | Resuelve |
|---|---|---|---|
| QW1 | Eliminar el bloque `prefers-color-scheme: dark` (hasta soportar oscuro de verdad) | `globals.css:15-20` | P0-1 |
| QW2 | Fondo de página `bg-zinc-100` en el layout del panel | `layout.tsx:13` | P0-2 |
| QW3 | Subir tokens: separadores fila → `zinc-200`; bordes tarjeta → `zinc-300`; inputs → `zinc-400`; hover fila → `zinc-100` + `cursor-pointer`; vacíos `zinc-400` → `zinc-600` | global | P0-2, P0-3 |
| QW4 | Botón Aprobar → `bg-green-700 font-semibold`; anotaciones PII → badge `bg-amber-100 text-amber-800` | `report-actions.tsx:50`, `reports/[id]/page.tsx` | P0-3 |
| QW5 | `confirm()` nativo en Aprobar, Desactivar y borrar foto (modal puede venir después) | `report-actions.tsx`, `directory-manager.tsx` | P0-4 |
| QW6 | Default de bandeja = Pendientes; tab activa con `aria-current` | `page.tsx:31-36` | P0-5 |
| QW7 | Acento de prioridad: borde izquierdo rojo en filas EMERGENCIA/MALTRATO | `page.tsx:110` | P0-5 |
| QW8 | Íconos/prefijos en badges (●/✓/✕) y outline para la familia "Caso" | `lib/labels.ts:35-45` | P1-6 |
| QW9 | Completar `ACTION_LABELS` (SUBIR_FOTOS_DIRECTORIO, etc.) y usar `PUBLIC_STATE_LABELS` en el historial | `audit/page.tsx:13-22`, `reports/[id]/page.tsx:198-211` | P1-7 |
| QW10 | Estado activo en nav (semibold + borde inferior) y renombrar "Bandeja de entrada" → "Mensajes" | `layout.tsx:18-34` | P1-8 |
| QW11 | `<label>` visibles en el formulario de Directorios + título "Editando: {nombre}" | `directory-manager.tsx:182-263` | P1-9 |
| QW12 | Inbox: badge "Pendiente/Resuelta" explícito, quitar `opacity-60`, `mailto:` en el email | `inbox/page.tsx:54-75` | P1-10 |
| QW13 | `fmtDate` → año de 4 dígitos / `dateStyle: 'medium'`; relativo en listados | `lib/labels.ts:47-52` | P1-12 |
| QW14 | `:focus-visible` global, `aria-label` + botón en búsqueda, `scope="col"` en `<th>` | `globals.css`, tablas | P2-14 |
| QW15 | `font-family: var(--font-sans)` en body (usar Geist ya cargada) | `globals.css:25` | P2-15 |

## 3. Cambios estructurales (requieren diseño/desarrollo mayor)

1. **Sistema de tokens semánticos** en `@theme` (`--color-surface`, `--color-surface-raised`, `--color-border`, `--color-border-strong`, `--color-text`, `--color-text-muted`, `--color-danger/success/warning/info` + variantes). Migrar los ~20 componentes de utilidades ad-hoc a tokens. Es el prerequisito para arreglar contraste de forma sostenible y para un modo oscuro real. Hoy no existe ningún componente compartido de UI (cada botón/badge/tabla repite clases) — extraer `Badge`, `Button`, `EmptyState`, `Toast`, `ConfirmDialog`.
2. **Bandeja como cola de trabajo:** ordenación pendiente-primero + antigüedad, fila entera clicable, columna de estado unificada del flujo (Pendiente → En proceso → Concluido/Rechazado), contadores en tabs alimentados por el API, búsqueda con botón y persistencia de filtros, paginación prev/next.
3. **Flujo de decisión en detalle:** confirmación con consecuencias explícitas ("Se publicará la zona, nunca la dirección exacta"), aviso cuando evidencia=0 o reporte anónimo, y "Aprobar y siguiente pendiente" para procesamiento en serie (elimina el viaje bandeja→detalle por cada reporte).
4. **Editor de Directorios en drawer o página dedicada** con secciones (Identidad / Contacto / Ubicación con mini-mapa para lat-lng / Horario / Fotos), validación por campo en español, y confirmación con motivo al desactivar.
5. **Sistema de feedback global:** toasts de éxito/error para toda mutación, estados de carga (`loading.tsx` + esqueletos), y manejo de error consistente en todos los fetch de cliente (hoy `ResolveButton`, `RetryButton`, `uploadPhotos`, `deactivate` ignoran fallos).
6. **Auditoría consultable:** detalle en lenguaje natural con links a reportes/entidades, filtros por admin/acción/rango de fechas, paginación real, export CSV.
7. **Header con contexto operativo:** contadores en vivo (reportes pendientes, mensajes pendientes, correcciones pendientes) e identidad del administrador conectado.

## 4. Criterios de aceptación medibles

**Contraste (WCAG 2.1 AA):**
1. Todo texto informativo ≥ **4.5:1** contra su fondo (incluye placeholders, estados vacíos, texto sobre botones y anotaciones PII). Verificable con axe DevTools / Lighthouse: 0 violaciones de `color-contrast`.
2. Texto grande (≥24px o ≥18.5px bold) ≥ **3:1**.
3. Componentes de UI y bordes de inputs, chips y tarjetas ≥ **3:1** contra el fondo adyacente (WCAG 1.4.11).
4. Indicador de foco visible en el 100% de elementos interactivos, con ≥ **3:1** contra adyacentes.
5. Si se ofrece modo oscuro, cumple los 4 puntos anteriores; si no, la UI se renderiza en claro **independientemente** de `prefers-color-scheme`.

**Estados y semántica:**
6. Ningún estado se comunica solo por color: todo badge lleva texto + ícono/forma diferencial (verificable cambiando el render a escala de grises: los 3 estados de aprobación deben seguir siendo distinguibles).
7. **0 enums crudos** visibles en la UI (`SUBIR_FOTOS_DIRECTORIO`, `EN_PROCESO`, `ENVIADO`…): grep visual por pantalla tras cada release.
8. Todas las fechas con año de 4 dígitos o formato relativo con absoluto en tooltip.

**Bandeja / eficiencia del operador:**
9. Los reportes pendientes son visibles en ≤ **1 clic** desde el login (vista por defecto o acceso directo con contador).
10. Cada tab de filtro muestra su conteo; una fila EMERGENCIA es identificable en < **1 segundo** sin leer el texto de tipo (señal visual dedicada).
11. Toda la fila es clicable; el target mínimo de cualquier control es **24×24px** (WCAG 2.5.8) y ninguna acción existe solo en hover.

**Acciones y feedback:**
12. El 100% de las acciones irreversibles (aprobar, desactivar, eliminar foto) requieren confirmación que enuncia la consecuencia.
13. Toda mutación produce feedback visible (toast o mensaje in situ) en < **1 s**, tanto en éxito como en error; 0 llamadas fetch de cliente sin manejo de error.

**Formularios y navegación:**
14. Todo campo de formulario tiene `<label>` visible y programáticamente asociado (0 violaciones de `label` en axe); los placeholders solo muestran ejemplos de formato.
15. La sección activa del nav se distingue por al menos dos medios (peso + indicador) y expone `aria-current`.

---

## Apéndice — Inventario de archivos revisados

| Archivo | Rol |
|---|---|
| `app/(panel)/layout.tsx` | Header/nav global |
| `app/(panel)/page.tsx` | Bandeja de reportes |
| `app/(panel)/reports/[id]/page.tsx` + `report-actions.tsx` + `retry-button.tsx` | Detalle y acciones |
| `app/(panel)/directories/directory-manager.tsx` + `page.tsx` + `resolve-correction.tsx` | Directorios |
| `app/(panel)/inbox/page.tsx` + `resolve-button.tsx` | Bandeja de entrada |
| `app/(panel)/audit/page.tsx` | Bitácora |
| `app/login/page.tsx` | Login |
| `app/globals.css` | Tokens/base (origen del bug de modo oscuro) |
| `lib/labels.ts` | Diccionarios y estilos de badges |
