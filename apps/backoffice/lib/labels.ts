export const TYPE_LABELS: Record<string, string> = {
  ANIMAL_PERDIDO: 'Animal perdido',
  ANIMAL_ENCONTRADO: 'Animal encontrado',
  MALTRATO: 'Maltrato animal',
  EMERGENCIA: 'Emergencia animal',
  SIN_HOGAR: 'Animal sin hogar',
  OTRO: 'Otro tipo',
};

// Tipos que exigen atención prioritaria en la bandeja (UX-AUDIT P0-5)
export const PRIORITY_TYPES = new Set(['EMERGENCIA', 'MALTRATO']);

export const APPROVAL_LABELS: Record<string, string> = {
  PENDIENTE: 'Pendiente',
  APROBADO: 'Aprobado',
  RECHAZADO: 'Rechazado',
};

export const CASE_LABELS: Record<string, string> = {
  EN_PROCESO: 'En proceso',
  CONCLUIDO: 'Concluido',
  NO_CONCLUIDO: 'No concluido',
};

export const PUBLIC_STATE_LABELS: Record<string, string> = {
  recibido: 'Recibido',
  en_proceso: 'En proceso',
  concluido: 'Concluido',
  no_concluido: 'No concluido',
};

export const CATEGORY_LABELS: Record<string, string> = {
  ALBERGUE: 'Albergues',
  CLINICA: 'Clínicas',
  REFUGIO_ADOPCION: 'Refugios / Adopción',
};

// ─── Badges: fórmula soft + ink + border (todos ≥ 6:1, VISUAL-SPEC 3.3) ──

export const BADGE_BASE =
  'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium whitespace-nowrap';

export const APPROVAL_BADGE: Record<string, string> = {
  PENDIENTE: 'bg-warning-soft text-warning-ink border-warning-border',
  APROBADO: 'bg-success-soft text-success-ink border-success-border',
  RECHAZADO: 'bg-danger-soft text-danger-ink border-danger-border',
};

export const CASE_BADGE: Record<string, string> = {
  EN_PROCESO: 'bg-info-soft text-info-ink border-info-border',
  CONCLUIDO: 'bg-success-soft text-success-ink border-success-border',
  NO_CONCLUIDO: 'bg-neutral-soft text-neutral-ink border-neutral-border',
};

// ─── Bitácora: 0 enums crudos en la UI (UX-AUDIT P1-7) ──────────────────

export const ACTION_LABELS: Record<string, string> = {
  APROBAR_REPORTE: 'Aprobó un reporte',
  RECHAZAR_REPORTE: 'Rechazó un reporte',
  CAMBIAR_ESTADO_CASO: 'Cambió el estado de un caso',
  REINTENTAR_NOTIFICACION: 'Reintentó una notificación',
  CREAR_DIRECTORIO: 'Creó una entidad de directorio',
  EDITAR_DIRECTORIO: 'Editó una entidad de directorio',
  DESACTIVAR_DIRECTORIO: 'Desactivó una entidad de directorio',
  RESOLVER_CORRECCION: 'Resolvió una corrección de directorio',
  SUBIR_FOTOS_DIRECTORIO: 'Subió fotos a un directorio',
  ELIMINAR_FOTO_DIRECTORIO: 'Eliminó una foto de directorio',
  RESOLVER_MENSAJE_CONTACTO: 'Resolvió una consulta ciudadana',
  RESOLVER_SUGERENCIA_INSTITUCION: 'Resolvió una recomendación de institución',
};

export const FIELD_LABELS: Record<string, string> = {
  SYSTEM: 'Sistema',
  APPROVAL: 'Aprobación',
  CASE_STATE: 'Caso',
};

// Valores de transiciones del historial en lenguaje del operador
export const TRANSITION_VALUE_LABELS: Record<string, string> = {
  ENVIADO: 'Enviado',
  RECIBIDO: 'Recibido',
  FALLIDO: 'Fallido',
  PENDIENTE: 'Pendiente',
  APROBADO: 'Aprobado',
  RECHAZADO: 'Rechazado',
  EN_PROCESO: 'En proceso',
  CONCLUIDO: 'Concluido',
  NO_CONCLUIDO: 'No concluido',
};

export const NOTIFICATION_STATUS_LABELS: Record<string, string> = {
  PENDIENTE: 'Pendiente',
  ENVIADA: 'Enviada',
  FALLIDA: 'Fallida',
};

export const NOTIFICATION_EVENT_LABELS: Record<string, string> = {
  CONFIRMACION: 'Confirmación',
  CAMBIO_ESTADO: 'Cambio de estado',
  RECHAZO: 'Rechazo',
};

// ─── Fechas (UX-AUDIT P1-12) ────────────────────────────────────────────

/** Fecha completa sin ambigüedad: "23 jul 2026, 22:41" */
export function fmtDate(iso: string): string {
  return new Date(iso).toLocaleString('es-DO', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });
}

/** Edad relativa para listados: "hace 2 h" (la absoluta va en title) */
export function fmtRelative(iso: string): string {
  const diffMs = Date.now() - new Date(iso).getTime();
  const min = Math.floor(diffMs / 60_000);
  if (min < 1) return 'ahora';
  if (min < 60) return `hace ${min} min`;
  const h = Math.floor(min / 60);
  if (h < 24) return `hace ${h} h`;
  const d = Math.floor(h / 24);
  if (d === 1) return 'ayer';
  if (d < 30) return `hace ${d} días`;
  return fmtDate(iso).split(',')[0];
}
