// Cliente hacia la API pública de ALFA (NestJS).
// Server-side usa API_BASE_URL (red interna); client-side NEXT_PUBLIC_API_URL.

export const API_URL =
  typeof window === "undefined"
    ? (process.env.API_BASE_URL ?? "http://localhost:3001")
    : (process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3001");

// URL alcanzable desde el NAVEGADOR (imgs, fetch client-side).
// NEXT_PUBLIC_* se inyecta en build, disponible también en SSR.
export const PUBLIC_API_URL =
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3001";

export async function apiGet<T>(path: string): Promise<T> {
  const res = await fetch(`${API_URL}${path}`, { cache: "no-store" });
  if (!res.ok) throw new Error(`API ${res.status}`);
  return res.json() as Promise<T>;
}

export interface DirectoryEntryPublic {
  id: string;
  category: string;
  name: string;
  description?: string | null;
  phone: string | null;
  whatsapp: string | null;
  email: string | null;
  website?: string | null;
  address: string | null;
  zone: string | null;
  hours: string | null;
  tags?: string[];
  schedule?: Record<string, { open: string; close: string } | null> | null;
  photos?: { id: string; url: string }[];
  updatedAt: string;
}

export const CATEGORY_SLUGS: Record<string, string> = {
  albergues: "ALBERGUE",
  clinicas: "CLINICA",
  "refugios-adopcion": "REFUGIO_ADOPCION",
};

export const CATEGORY_TITLES: Record<string, string> = {
  albergues: "Albergues",
  clinicas: "Clínicas Veterinarias",
  "refugios-adopcion": "Refugios y Casas de adopción",
};

export const REPORT_TYPE_LABELS: Record<string, string> = {
  ANIMAL_PERDIDO: "Animal Perdido",
  ANIMAL_ENCONTRADO: "Animal Encontrado",
  MALTRATO: "Maltrato Animal",
  EMERGENCIA: "Emergencia Animal",
  SIN_HOGAR: "Animal sin Hogar",
  OTRO: "Otro tipo",
};
