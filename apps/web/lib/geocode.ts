// Geocodificación inversa con Nominatim (OpenStreetMap).
// Sin API key — misma familia de servicio libre que los tiles del mapa.
// Si falla o tarda, se ignora silenciosamente (SR-04/E7: nunca bloquea).

export interface ReverseResult {
  address: string;
  city: string;
  province: string;
  postalCode: string;
}

interface NominatimAddress {
  house_number?: string;
  road?: string;
  neighbourhood?: string;
  suburb?: string;
  city?: string;
  town?: string;
  village?: string;
  municipality?: string;
  state?: string;
  postcode?: string;
}

export async function reverseGeocode(
  lat: number,
  lng: number,
): Promise<ReverseResult | null> {
  try {
    const res = await fetch(
      `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lng}&accept-language=es&zoom=18`,
      { signal: AbortSignal.timeout(6000) },
    );
    if (!res.ok) return null;
    const data = (await res.json()) as { address?: NominatimAddress };
    const a = data.address;
    if (!a) return null;

    const road = [a.road, a.house_number].filter(Boolean).join(" ");
    const sector = a.neighbourhood ?? a.suburb ?? "";
    return {
      address: [road, sector].filter(Boolean).join(", "),
      city: a.city ?? a.town ?? a.village ?? a.municipality ?? "",
      province: a.state ?? "",
      postalCode: a.postcode ?? "",
    };
  } catch {
    return null;
  }
}

/** Máscara de cédula dominicana: 000-0000000-0 (máx. 11 dígitos) */
export function formatCedula(raw: string): string {
  const digits = raw.replace(/\D/g, "").slice(0, 11);
  if (digits.length <= 3) return digits;
  if (digits.length <= 10) return `${digits.slice(0, 3)}-${digits.slice(3)}`;
  return `${digits.slice(0, 3)}-${digits.slice(3, 10)}-${digits.slice(10)}`;
}
