import { randomBytes } from 'crypto';

// ─── Estados públicos (BR-06) ───────────────────────────────────────────
// pendiente ⇒ "recibido" | aprobado ⇒ estado del caso | rechazado ⇒ oculto

export type PublicState =
  | 'recibido'
  | 'en_proceso'
  | 'concluido'
  | 'no_concluido';

export function derivePublicState(
  approval: string,
  caseState: string | null,
): PublicState | null {
  if (approval === 'RECHAZADO') return null; // oculto del listado público
  if (approval === 'PENDIENTE') return 'recibido';
  switch (caseState) {
    case 'EN_PROCESO':
      return 'en_proceso';
    case 'CONCLUIDO':
      return 'concluido';
    case 'NO_CONCLUIDO':
      return 'no_concluido';
    default:
      // aprobado pero sin estado del caso asignado todavía
      return 'recibido';
  }
}

// ─── ID público (INC-XXXXXXXX) ──────────────────────────────────────────

const ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // sin 0/O/1/I

export function generatePublicId(): string {
  const bytes = randomBytes(8);
  let out = '';
  for (let i = 0; i < 8; i++) out += ALPHABET[bytes[i] % ALPHABET.length];
  return `INC-${out}`;
}

// ─── Zona general (BR-01: nunca coordenadas exactas) ────────────────────

export function deriveZone(
  city: string | null | undefined,
  province: string | null | undefined,
  lat: number,
  lng: number,
): string {
  if (city && province) return `${city}, ${province}`;
  if (city) return city;
  if (province) return province;
  // Redondeo a ~1 km: suficiente para agrupar sin exponer el punto exacto
  return `Zona ${lat.toFixed(2)}, ${lng.toFixed(2)}`;
}

// ─── Transiciones válidas de la máquina de estados ──────────────────────

export const APPROVAL_TRANSITIONS: Record<string, string[]> = {
  PENDIENTE: ['APROBADO', 'RECHAZADO'],
  APROBADO: [],
  RECHAZADO: [],
};

export const CASE_TRANSITIONS: Record<string, string[]> = {
  // null → EN_PROCESO se maneja aparte (solo si aprobado)
  EN_PROCESO: ['CONCLUIDO', 'NO_CONCLUIDO'],
  CONCLUIDO: [],
  NO_CONCLUIDO: [],
};
