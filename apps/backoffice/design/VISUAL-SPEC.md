# ALFA Backoffice — Especificación Visual

**Versión:** 1.0 · 2026-07-23
**Objetivo:** reemplazar la UI zinc genérica actual por un sistema propio de la marca "ALFA Roan" (Fundación LASO), optimizado para operación diaria: contraste alto, densidad razonable, estados semánticos inconfundibles.
**Implementación destino:** Tailwind v4 (`@theme` con CSS variables), sin librería de componentes.

Todos los ratios de contraste de este documento fueron **calculados con la fórmula de luminancia relativa WCAG 2.x** (script en `scratchpad/contrast.py`). Criterios: texto normal ≥ 4.5:1, texto grande (≥18.66px bold o ≥24px) y componentes UI ≥ 3:1.

---

## 1. Paleta del backoffice (tokens CSS)

Concepto: **lienzo crema cálido + superficies blancas + sidebar marrón oscuro de marca**. El blanco de las cards sobre crema crea jerarquía sin bordes duros; el marrón `roan-950` da identidad y ancla visual permanente. Los semánticos usan la fórmula *fondo suave + texto oscuro del mismo matiz + borde del matiz*, con tonos ligeramente cálidos para armonizar.

### 1.1 Bloque `@theme` propuesto (globals.css)

```css
@import "tailwindcss";

@theme {
  /* ---- Fuentes ---- */
  --font-sans: "Poppins", ui-sans-serif, system-ui, sans-serif;
  --font-body: "Inter", ui-sans-serif, system-ui, sans-serif;
  --font-mono: "JetBrains Mono", ui-monospace, "SF Mono", monospace;

  /* ---- Lienzo y superficies ---- */
  --color-app: #f6f1e7;            /* fondo general de la app (crema, un paso más profundo que roan-50) */
  --color-surface: #ffffff;        /* cards, tablas, paneles */
  --color-surface-soft: #faf7f2;   /* roan-50: hover de fila, fondos sutiles */
  --color-surface-zebra: #fbf9f4;  /* zebra opcional de tablas */

  /* ---- Sidebar (marca) ---- */
  --color-sidebar: #332017;        /* roan-950 */
  --color-sidebar-active: #4c2b0a; /* primary: ítem activo */
  --color-sidebar-ink: #f4ede0;    /* texto principal del sidebar */
  --color-sidebar-muted: #d3bfa6;  /* texto secundario / ítems inactivos */
  --color-sidebar-accent: #e0b083; /* barra indicadora de ítem activo */

  /* ---- Texto (3 niveles sobre claro) ---- */
  --color-ink: #2b1a10;            /* nivel 1: titulares, datos primarios */
  --color-ink-soft: #5f402f;       /* nivel 2: cuerpo, labels */
  --color-ink-muted: #7a5c43;      /* nivel 3: metadatos, cabeceras de tabla, placeholders */
  --color-ink-disabled: #a89880;   /* solo estados disabled (exento de AA) */

  /* ---- Bordes ---- */
  --color-border: #e8dfcc;         /* divisores decorativos, bordes de card */
  --color-border-strong: #9a7947;  /* bordes de inputs y controles (≥3:1 sobre blanco) */
  --color-ring: #a9743d;           /* focus ring */

  /* ---- Marca / acciones ---- */
  --color-primary: #4c2b0a;
  --color-primary-hover: #3a2008;
  --color-primary-foreground: #faf7f2;
  --color-secondary: #f4ede0;      /* botón secundario tonal */
  --color-link: #84491a;           /* enlaces e IDs (sustituye el azul genérico) */

  /* ---- Semánticos: sólido / fondo suave / texto sobre suave / borde ---- */
  --color-warning: #975a08;        /* Pendiente (ámbar) */
  --color-warning-soft: #faf0d6;
  --color-warning-ink: #7c4a03;
  --color-warning-border: #dcb765;

  --color-success: #187339;        /* Aprobado / Concluido / Activa (verde) */
  --color-success-soft: #e2f0e2;
  --color-success-ink: #166534;
  --color-success-border: #9ecfa8;

  --color-danger: #b42318;         /* Rechazado / acciones destructivas (rojo) */
  --color-danger-soft: #fbe9e5;
  --color-danger-ink: #9f1d1d;
  --color-danger-border: #efb0a5;

  --color-info: #21598f;           /* En proceso (azul apagado, convive con la paleta cálida) */
  --color-info-soft: #e3edf7;
  --color-info-ink: #1e5488;
  --color-info-border: #a8c4e0;

  --color-neutral-soft: #eeebe4;   /* No concluido (gris cálido) */
  --color-neutral-ink: #57534e;
  --color-neutral-border: #cfc9bd;

  /* ---- Radios (coherentes con la marca: base 8px, botones 6px) ---- */
  --radius-lg: 0.5rem;   /* cards, paneles, inputs contenedores */
  --radius-md: 0.375rem; /* botones, inputs, selects */

  /* ---- Sombra cálida (tinte marrón, nunca negro puro) ---- */
  --shadow-card: 0 1px 2px rgb(51 32 23 / 0.06), 0 1px 3px rgb(51 32 23 / 0.08);
}
```

### 1.2 Tabla de contraste verificada (cada par, ratio calculado)

| Par (texto / fondo) | Uso | Ratio | Requisito | Estado |
|---|---|---:|---:|---|
| `#2b1a10` / `#ffffff` | ink sobre card | **16.69:1** | 4.5 | PASS |
| `#2b1a10` / `#f6f1e7` | ink sobre fondo app | **14.83:1** | 4.5 | PASS |
| `#5f402f` / `#ffffff` | ink-soft sobre card | **9.29:1** | 4.5 | PASS |
| `#5f402f` / `#f6f1e7` | ink-soft sobre fondo app | **8.25:1** | 4.5 | PASS |
| `#7a5c43` / `#ffffff` | ink-muted sobre card | **6.11:1** | 4.5 | PASS |
| `#7a5c43` / `#f6f1e7` | ink-muted sobre fondo app / th de tabla | **5.42:1** | 4.5 | PASS |
| `#7a5c43` / `#e9dcc5` | ink-muted sobre accent (usar solo si es imprescindible) | **4.51:1** | 4.5 | PASS (justo) |
| `#f4ede0` / `#332017` | texto sidebar | **13.26:1** | 4.5 | PASS |
| `#d3bfa6` / `#332017` | texto muted sidebar | **8.66:1** | 4.5 | PASS |
| `#f4ede0` / `#4c2b0a` | texto sobre ítem activo | **10.88:1** | 4.5 | PASS |
| `#e0b083` / `#332017` | barra indicadora activa (componente UI) | **7.87:1** | 3.0 | PASS |
| `#9a7947` / `#ffffff` | borde de input (componente UI) | **4.04:1** | 3.0 | PASS |
| `#9a7947` / `#f6f1e7` | borde de input sobre crema | **3.59:1** | 3.0 | PASS |
| `#a9743d` / `#ffffff` | focus ring | **4.00:1** | 3.0 | PASS |
| `#faf7f2` / `#4c2b0a` | texto de botón primario | **11.86:1** | 4.5 | PASS |
| `#4c2b0a` / `#ffffff` | botón primario contra la página | **12.67:1** | 3.0 | PASS |
| `#faf7f2` / `#3a2008` | texto en hover del primario | **14.14:1** | 4.5 | PASS |
| `#4c2b0a` / `#f4ede0` | texto de botón secundario tonal | **10.88:1** | 4.5 | PASS |
| `#84491a` / `#ffffff` | enlaces / IDs sobre card | **7.12:1** | 4.5 | PASS |
| `#84491a` / `#f6f1e7` | enlaces sobre fondo app | **6.33:1** | 4.5 | PASS |
| `#7c4a03` / `#faf0d6` | badge Pendiente (texto/fondo) | **6.52:1** | 4.5 | PASS |
| `#ffffff` / `#975a08` | ámbar sólido (si se necesita botón warning) | **5.55:1** | 4.5 | PASS |
| `#166534` / `#e2f0e2` | badge Aprobado/Concluido | **6.04:1** | 4.5 | PASS |
| `#ffffff` / `#187339` | botón "Aprobar" sólido | **5.92:1** | 4.5 | PASS |
| `#9f1d1d` / `#fbe9e5` | badge Rechazado | **6.71:1** | 4.5 | PASS |
| `#ffffff` / `#b42318` | botón peligro sólido | **6.57:1** | 4.5 | PASS |
| `#9f1d1d` / `#ffffff` | texto de botón peligro-suave / ghost danger | **7.87:1** | 4.5 | PASS |
| `#1e5488` / `#e3edf7` | badge En proceso | **6.62:1** | 4.5 | PASS |
| `#ffffff` / `#21598f` | azul sólido | **7.27:1** | 4.5 | PASS |
| `#57534e` / `#eeebe4` | badge No concluido | **6.41:1** | 4.5 | PASS |
| `#2b1a10` / `#faf7f2` | texto sobre hover de fila | **15.62:1** | 4.5 | PASS |
| `#2b1a10` / `#fbf9f4` | texto sobre zebra | **15.87:1** | 4.5 | PASS |
| `#7a5c43` / `#ffffff` | placeholder de inputs | **6.11:1** | 4.5 | PASS |
| `#a89880` / `#ffffff` | texto disabled (exento WCAG) | 2.81:1 | — | n/a |

**Reglas de uso derivadas:**
- Nunca usar `roan-500 #bc8953` como color de texto (3.07:1 sobre blanco: falla AA). Solo para decoración/iconografía grande o el focus ring alternativo.
- `--color-border (#e8dfcc)` es decorativo (divisores, contorno de cards con sombra). Todo control interactivo cuyo límite lo define el borde (inputs, selects, checkboxes) usa `--color-border-strong (#9a7947)`.
- `ink-muted` es el nivel mínimo permitido para texto informativo. Nada más claro que `#7a5c43` puede transmitir información.

---

## 2. Layout: sidebar de operación (reemplaza el header horizontal)

**Decisión:** sidebar vertical fijo a la izquierda, en marrón `roan-950`. Razones: (a) es el patrón estándar de herramientas de operación — la navegación siempre visible y en el mismo eje que crece el menú (hoy 4 secciones, mañana más); (b) libera la franja superior para título de página + acciones contextuales; (c) da a la marca un ancla permanente de alto contraste, que es exactamente lo que le falta al backoffice actual.

### 2.1 Estructura general

```
┌──────────────┬──────────────────────────────────────────────┐
│  SIDEBAR     │  TOPBAR (h-14: título/breadcrumb + acciones) │
│  w-60 fijo   ├──────────────────────────────────────────────┤
│  roan-950    │  CONTENIDO  bg-app  p-6 lg:p-8               │
│              │  max-w-[1400px] mx-auto                      │
└──────────────┴──────────────────────────────────────────────┘
```

- **Sidebar:** `fixed inset-y-0 left-0 w-60 bg-sidebar flex flex-col` (240px). En `lg:` siempre visible; bajo `lg:` colapsa a off-canvas con overlay (`bg-black/40`) y botón hamburguesa en el topbar. No se propone modo "mini rail" en v1 (complejidad sin beneficio con 4 secciones).
- **Contenido:** `pl-60` en el wrapper (`lg:`), `min-h-screen bg-app`.
- **Topbar:** `sticky top-0 z-10 h-14 bg-app/95 backdrop-blur border-b border-border flex items-center justify-between px-6 lg:px-8`. Contiene: título de página `font-sans text-lg font-semibold text-ink` (o breadcrumb en detalle), y a la derecha metadatos ("7 reporte(s)") + acciones de página.

### 2.2 Anatomía del sidebar (de arriba a abajo)

1. **Marca** — `h-16 flex items-center gap-2.5 px-5 border-b border-white/10`:
   - Huella SVG (24px, `fill-sidebar-accent`) + wordmark `ALFA` (`font-sans font-bold text-lg tracking-[0.2em] text-sidebar-ink`).
   - Debajo del wordmark, en la misma celda: `text-[11px] text-sidebar-muted` → "Backoffice · Fundación LASO".
2. **Navegación** — `flex-1 overflow-y-auto px-3 py-4 space-y-1`:
   - Label de sección (si se agrupa): `px-3 pt-4 pb-1 text-[11px] font-semibold uppercase tracking-wider text-sidebar-muted/80`. Grupos sugeridos: **Operación** (Bandeja de reportes, Bandeja de entrada), **Gestión** (Directorios), **Sistema** (Auditoría).
   - Ítem: `flex items-center gap-3 h-10 px-3 rounded-md text-sm font-medium text-sidebar-muted hover:text-sidebar-ink hover:bg-white/5 transition-colors`.
   - Ítem activo: `bg-sidebar-active text-sidebar-ink relative` + barra `before:absolute before:left-0 before:top-2 before:bottom-2 before:w-[3px] before:rounded-full before:bg-sidebar-accent` (con `overflow` visible o `-left-3` según implementación) .
   - Contador opcional (pendientes) alineado a la derecha: `ml-auto text-xs font-semibold bg-sidebar-accent text-sidebar rounded-full px-2 py-0.5` (marrón oscuro sobre `#e0b083`: contraste sobrado).
3. **Bloque de usuario** — `border-t border-white/10 p-3`:
   - `flex items-center gap-3 px-2 py-2 rounded-md hover:bg-white/5`: avatar de iniciales (`size-8 rounded-full bg-sidebar-accent text-sidebar font-semibold text-xs grid place-items-center`), columna con `text-sm text-sidebar-ink truncate` (nombre) y `text-xs text-sidebar-muted truncate` (email), y botón "Salir" como icon-button (`size-8 grid place-items-center rounded-md text-sidebar-muted hover:text-sidebar-ink hover:bg-white/10`).

### 2.3 Iconografía (SVG inline, sin librería)

Estilo: trazo tipo Lucide — `viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"`, tamaño `size-5` en nav y `size-4` en botones. Paths sugeridos:

| Sección | Icono | Path |
|---|---|---|
| Bandeja de reportes | bandeja/inbox | `M22 12h-6l-2 3h-4l-2-3H2` + `M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z` |
| Directorios | edificio | `M3 21h18` + `M6 21V7l6-4 6 4v14` + `M9 9h.01M15 9h.01M9 13h.01M15 13h.01M9 17h6` |
| Bandeja de entrada (formularios) | sobre | `M4 4h16a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z` + `m22 6-10 7L2 6` |
| Auditoría | pergamino/lista | `M8 21h12a2 2 0 0 0 2-2v-2H10v2a2 2 0 1 1-4 0V5a2 2 0 1 0-4 0v3h4` + `M19 17V5a2 2 0 0 0-2-2H4` |
| Salir | logout | `M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4` + `m16 17 5-5-5-5` + `M21 12H9` |
| Marca | huella | 4 elipses (dedos) + almohadilla: `<ellipse cx="7" cy="7" rx="1.8" ry="2.4"/><ellipse cx="12" cy="5.5" rx="1.8" ry="2.4"/><ellipse cx="17" cy="7" rx="1.8" ry="2.4"/><path d="M12 10c-2.8 0-5.5 2.6-5.5 5.2 0 2 1.4 3.3 3.2 3.3 1 0 1.6-.4 2.3-.4s1.3.4 2.3.4c1.8 0 3.2-1.3 3.2-3.3C17.5 12.6 14.8 10 12 10z"/>` con `fill="currentColor" stroke="none"` |

---

## 3. Especificación por componente (clases Tailwind concretas)

### 3.1 Login (siguiendo la referencia de Figma)

La referencia usa lienzo blanco con **formas orgánicas crema en las esquinas** (superior-izquierda e inferior-derecha) y el logo huella + ALFA en marrón. Traducción:

- **Página:** `min-h-screen grid place-items-center bg-white relative overflow-hidden`.
- **Blobs decorativos** (SVG inline `fill="#efe5d3"`, `aria-hidden`): uno `absolute -top-16 -left-16 w-[340px]` y otro `absolute -bottom-16 -right-16 w-[340px] rotate-180`. Path orgánico sugerido: `M0 0h220c-30 80-90 60-110 130C90 200 40 190 0 240V0z` (ajustable; la forma exacta no es crítica, sí la esquina redondeada asimétrica).
- **Card:** `relative w-full max-w-sm bg-surface border border-border rounded-lg shadow-[--shadow-card] p-8`. (Sobre blanco el card se distingue por borde+sombra; alternativa: página `bg-app` y card blanco.)
- **Marca centrada:** huella (`size-10 text-primary`) + `h1 font-sans text-2xl font-bold tracking-[0.25em] text-ink text-center` → "ALFA"; debajo `p text-sm text-ink-muted text-center` → "Backoffice · Acceso exclusivo Administración LASO". Separación `mt-2 mb-8`.
- **Campos:** según 3.6 (label + input). Espaciado `space-y-4`.
- **Botón:** primario full-width (`w-full h-10`) → "Entrar".
- **Error de credenciales:** banner `mt-4 flex items-start gap-2 rounded-md border border-danger-border bg-danger-soft px-3 py-2 text-sm text-danger-ink`.

### 3.2 Tablas (bandeja, directorios, auditoría)

- **Contenedor:** `bg-surface border border-border rounded-lg shadow-[--shadow-card] overflow-hidden` (+ wrapper `overflow-x-auto` para scroll horizontal propio).
- **Table:** `w-full text-sm font-body text-ink`.
- **Cabecera:** `thead` → `bg-app`; `th` → `px-4 py-2.5 text-left text-[11px] font-semibold uppercase tracking-wider text-ink-muted whitespace-nowrap border-b border-border`. Columnas numéricas: `text-right tabular-nums`.
- **Filas:** `tr` → `border-b border-border last:border-0 hover:bg-surface-soft transition-colors`; si la fila navega al detalle, además `cursor-pointer`. `td` → `px-4 py-3 align-middle`.
- **Zebra (opcional, recomendado en Auditoría por ser la tabla más ancha):** `odd:bg-surface-zebra` en `tbody tr`, manteniendo el hover por encima.
- **Celda ID:** `font-mono text-[13px] font-medium text-link hover:underline underline-offset-2`.
- **Celda fecha / números:** `text-ink-muted tabular-nums whitespace-nowrap`; contadores relevantes (EVID., NOTIF. > 0) en `text-ink font-medium`.
- **Celda JSON (auditoría):** `font-mono text-xs text-ink-soft max-w-[420px] truncate` con `title` completo.
- **Acciones por fila (Editar / Desactivar):** enlaces `text-[13px] font-medium`; Editar `text-link hover:underline`, Desactivar `text-danger-ink hover:underline`.
- **Filtros de la bandeja (pills):** contenedor `flex flex-wrap items-center gap-2`; pill inactiva `h-8 px-3.5 rounded-full border border-border-strong bg-surface text-[13px] font-medium text-ink-soft hover:bg-surface-soft`; pill activa `h-8 px-3.5 rounded-full bg-primary text-primary-foreground text-[13px] font-medium`. Buscador a la derecha según 3.6.
- **Paginación / pie:** `flex items-center justify-between px-4 py-3 border-t border-border text-[13px] text-ink-muted`.

### 3.3 Badges de estado (fondo suave + texto oscuro del matiz + borde)

Base: `inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium whitespace-nowrap` con punto opcional `<span class="size-1.5 rounded-full bg-current opacity-80">`.

| Estado | Clases de color | Ratio texto/fondo |
|---|---|---:|
| **Pendiente** | `bg-warning-soft text-warning-ink border-warning-border` | 6.52:1 |
| **Aprobado** | `bg-success-soft text-success-ink border-success-border` | 6.04:1 |
| **Rechazado** | `bg-danger-soft text-danger-ink border-danger-border` | 6.71:1 |
| **En proceso** | `bg-info-soft text-info-ink border-info-border` | 6.62:1 |
| **Concluido** | `bg-success-soft text-success-ink border-success-border` + icono check (`size-3`, path `m20 6-11 11-5-5`) en vez de punto | 6.04:1 |
| **No concluido** | `bg-neutral-soft text-neutral-ink border-neutral-border` | 6.41:1 |
| **Activa / Inactiva** (directorios) | Activa = éxito; Inactiva = neutral | 6.04 / 6.41 |

Aprobado y Concluido comparten matiz verde deliberadamente (ambos son "resultado positivo") pero viven en columnas distintas y Concluido lleva check; no hay ambigüedad. El color nunca es el único canal: el texto del badge siempre está presente.

### 3.4 Botones

Base común: `inline-flex items-center justify-center gap-2 h-9 px-4 rounded-md text-sm font-medium font-sans transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50`. Tamaños: `h-8 px-3 text-[13px]` (compacto en tablas), `h-10 px-5` (login/formularios largos). Icon-button: `size-9 p-0`.

| Variante | Clases | Notas |
|---|---|---|
| **Primario** | `bg-primary text-primary-foreground hover:bg-primary-hover` | Texto 11.86:1; hover 14.14:1 |
| **Secundario (outline)** | `bg-surface text-ink-soft border border-border-strong hover:bg-surface-soft hover:text-ink` | Borde 4.04:1 ≥ 3:1 |
| **Secundario tonal** | `bg-secondary text-primary hover:bg-[#e9dcc5]` | Para acciones de apoyo dentro de cards; texto 10.88:1 |
| **Peligro** | `bg-danger text-white hover:bg-danger-ink` | "Rechazar", "Desactivar"; 6.57:1 (hover 7.87:1) |
| **Peligro suave** | `bg-danger-soft text-danger-ink border border-danger-border hover:bg-[#f6d9d2]` | Confirmaciones de segundo nivel |
| **Éxito** | `bg-success text-white hover:bg-[#166534]` | Solo "Aprobar reporte"; 5.92:1 (hover 7.13:1) |
| **Ghost** | `text-ink-soft hover:bg-[#2b1a10]/5 hover:text-ink` | Acciones terciarias, icon-buttons |

Regla: **máximo un botón primario/éxito por vista**; el resto secundario o ghost.

### 3.5 Cards / paneles

- **Card estándar:** `bg-surface border border-border rounded-lg shadow-[--shadow-card]`.
- **Cabecera de card:** `flex items-center justify-between px-5 py-4 border-b border-border` con `h2 text-sm font-semibold font-sans text-ink` (+ contador `text-[13px] text-ink-muted`).
- **Cuerpo:** `p-5`; listas clave-valor del detalle: `divide-y divide-border` con filas `flex justify-between gap-4 py-2.5 text-sm` → clave `text-ink-muted`, valor `text-ink text-right font-medium` (valores vacíos "—" en `text-ink-disabled`).
- **Avisos de sensibilidad** ("PII", "uso interno, no publicable"): badge ámbar de 3.3, nunca texto naranja suelto.
- **Detalle de incidente:** grid `grid-cols-1 lg:grid-cols-[1fr_320px] gap-6`; columna derecha con cards de Acciones, Contacto, Notificaciones (`space-y-6`). Card "Acciones" con los botones Éxito y Peligro-suave apilados `space-y-2`, full-width.

### 3.6 Formularios

- **Label:** `block text-sm font-medium text-ink-soft mb-1.5`.
- **Input / select / textarea:** `w-full h-10 rounded-md border border-border-strong bg-surface px-3 text-sm text-ink placeholder:text-ink-muted focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-1 focus:border-ring transition-shadow` (textarea: `h-auto min-h-24 py-2`). En tablas/filtros: `h-9`.
- **Input con icono** (buscador): wrapper `relative`; icono lupa `absolute left-3 top-1/2 -translate-y-1/2 size-4 text-ink-muted pointer-events-none`; input `pl-9`.
- **Texto de ayuda:** `mt-1.5 text-xs text-ink-muted`.
- **Error:** input `border-danger aria-invalid:border-danger focus:ring-danger/60` + mensaje `mt-1.5 text-xs font-medium text-danger-ink`.
- **Disabled:** `disabled:bg-app disabled:text-ink-disabled disabled:border-border`.
- **Checkbox/radio:** `size-4 rounded border-border-strong text-primary focus-visible:ring-2 focus-visible:ring-ring accent-[#4c2b0a]`.

### 3.7 Timeline de historial de estados

- **Contenedor:** `relative pl-6 space-y-5 before:absolute before:left-[7px] before:top-1 before:bottom-1 before:w-px before:bg-border` (raíl vertical).
- **Ítem:** `relative`; **nodo:** `absolute -left-6 top-1 size-[15px] rounded-full border-2 border-surface grid place-items-center` con fondo según naturaleza del evento: creación/sistema `bg-neutral-border`, aprobación `bg-success`, rechazo `bg-danger`, cambio a en-proceso `bg-info`, concluido `bg-success`.
- **Línea 1:** `flex flex-wrap items-baseline gap-x-2 text-sm` → transición `<span class="font-mono text-[13px] font-medium text-ink">ENVIADO → RECIBIDO</span>`, actor `text-ink-muted` ("sistema" / email del admin).
- **Línea 2:** `text-xs text-ink-muted tabular-nums` → fecha/hora.
- **Nota opcional** (motivo de rechazo): `mt-1 rounded-md bg-surface-soft border border-border px-3 py-2 text-[13px] text-ink-soft`.

### 3.8 Estados vacíos

`flex flex-col items-center justify-center text-center py-14 px-6`:
1. Medallón: `size-12 rounded-full bg-secondary grid place-items-center mb-4` con icono huella o el de la sección (`size-6 text-ink-muted`).
2. Título: `text-sm font-semibold font-sans text-ink-soft` ("Sin notificaciones", "Sin recomendaciones", "Sin resultados para esta búsqueda").
3. Descripción: `mt-1 text-[13px] text-ink-muted max-w-xs` — qué significa y qué hacer.
4. Acción opcional: botón secundario `mt-4` ("Limpiar filtros", "+ Nueva entidad").
Dentro de cards del detalle (Evidencia, Contacto) usar la versión compacta: solo texto `text-sm text-ink-muted` con icono `size-4` inline.

---

## 4. Tipografía y espaciado

### 4.1 Fuentes

| Rol | Fuente | Uso |
|---|---|---|
| **Display / UI** (`font-sans`) | **Poppins** 500/600/700 | Títulos de página, cabeceras de card, navegación, botones, wordmark |
| **Cuerpo / datos densos** (`font-body`) | **Inter** 400/500/600 (variable) | Texto corrido, celdas de tabla, formularios — mayor altura-x y dígitos más legibles que Poppins en 13–14px; activar `tabular-nums` en columnas numéricas y fechas |
| **Técnico** (`font-mono`) | **JetBrains Mono** 400/500 (o `ui-monospace`) | IDs `INC-XXXX`, coordenadas, JSON de auditoría, transiciones de estado |

Poppins queda para lo que "habla" (jerarquía y marca); Inter para lo que "se lee en masa". Si se quiere minimizar payload, el fallback aceptable es Poppins también en cuerpo, pero Inter es la recomendación para las tablas.

### 4.2 Escala tipográfica

| Token | Tamaño/altura | Uso |
|---|---|---|
| `text-xl/28 font-semibold font-sans` | 20px | Título de página (topbar) |
| `text-lg/26 font-semibold font-sans` | 18px | Títulos de modal / login secundario |
| `text-sm font-semibold font-sans` | 14px | Cabeceras de card |
| `text-sm font-body` | 14px | Cuerpo, celdas, inputs, botones |
| `text-[13px] font-body` | 13px | Metadatos de tabla, pills, acciones por fila |
| `text-xs` | 12px | Badges, ayuda, timestamps de timeline |
| `text-[11px] uppercase tracking-wider font-semibold` | 11px | `th` de tablas, labels de sección del sidebar |

Mínimo absoluto 11px y solo en mayúsculas con tracking; nunca para contenido de lectura.

### 4.3 Espaciado y geometría

- **Base 4px** (escala Tailwind estándar). Ritmos clave: celdas `px-4 py-3` (py-2.5 en modo denso), padding de card `p-5`, contenido de página `p-6 lg:p-8`, separación entre cards/secciones `gap-6`, entre label e input `mb-1.5`, entre campos `space-y-4`.
- **Radios:** cards/paneles/contenedores 8px (`rounded-lg`), botones/inputs 6px (`rounded-md`), badges y pills `rounded-full`. Coincide con el radio base de marca (8px / botones 6px).
- **Sombra:** solo `--shadow-card` en superficies elevadas; nada de sombras grandes — la jerarquía la dan el crema del fondo y los bordes.
- **Ancho máximo de contenido:** `max-w-[1400px] mx-auto`; el detalle de incidente `max-w-[1200px]`.
- **Focus:** todo elemento interactivo con `focus-visible:ring-2 ring-ring ring-offset-2` (offset 1 en inputs); jamás `outline-none` sin reemplazo.

---

## 5. Resumen de migración (mapa "antes → después")

| Hoy (zinc genérico) | Nuevo |
|---|---|
| Header horizontal blanco | Sidebar `roan-950` + topbar contextual |
| Fondo blanco plano | `bg-app #f6f1e7` + cards blancas |
| Links azules por defecto | `--color-link #84491a` (7.12:1) |
| Badges pastel de bajo contraste | Fórmula soft+ink+border, todos ≥ 6:1 |
| Botón "Aprobar" verde saturado `#16a34a` (blanco 2.9:1, falla AA) | `bg-success #187339` (5.92:1) |
| Grises `zinc-400/500` para metadatos | `ink-muted #7a5c43` (≥ 5.4:1 en todas las superficies) |
| Placeholder gris claro ilegible | `#7a5c43` (6.11:1) |
