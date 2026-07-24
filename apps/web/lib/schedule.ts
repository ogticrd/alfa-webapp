export type Schedule = Record<string, { open: string; close: string } | null>;

export const DAY_LABELS: Record<string, string> = {
  lunes: "Lunes",
  martes: "Martes",
  miercoles: "Miércoles",
  jueves: "Jueves",
  viernes: "Viernes",
  sabado: "Sábado",
  domingo: "Domingo",
};

export const DAY_KEYS = [
  "lunes",
  "martes",
  "miercoles",
  "jueves",
  "viernes",
  "sabado",
  "domingo",
];

const JS_DAY_TO_KEY = [
  "domingo",
  "lunes",
  "martes",
  "miercoles",
  "jueves",
  "viernes",
  "sabado",
];

export function isOpenNow(schedule: Schedule | null | undefined): {
  open: boolean;
  closesAt?: string;
  opensAt?: string;
} {
  if (!schedule) return { open: false };
  const now = new Date();
  const today = schedule[JS_DAY_TO_KEY[now.getDay()]];
  if (!today) return { open: false };
  const hhmm = `${String(now.getHours()).padStart(2, "0")}:${String(
    now.getMinutes(),
  ).padStart(2, "0")}`;
  if (hhmm >= today.open && hhmm < today.close) {
    return { open: true, closesAt: today.close };
  }
  return { open: false, opensAt: today.open };
}

export function scheduleSummary(
  schedule: Schedule | null | undefined,
  hours: string | null | undefined,
): string {
  if (schedule) {
    const open = DAY_KEYS.filter((d) => schedule[d]);
    if (open.length > 0) {
      const first = schedule[open[0]]!;
      return `${DAY_LABELS[open[0]].slice(0, 3)}–${DAY_LABELS[
        open[open.length - 1]
      ].slice(0, 3)}: ${first.open} - ${first.close}`;
    }
  }
  return hours ?? "Horario no disponible";
}
