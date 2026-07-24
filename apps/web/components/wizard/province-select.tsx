"use client";

import { useEffect, useRef, useState } from "react";
import { IconCheck } from "@/components/site/icons";
import { cn } from "@/lib/utils";

// Las 31 provincias de República Dominicana + Distrito Nacional
export const DO_PROVINCES = [
  "Distrito Nacional",
  "Azua",
  "Baoruco",
  "Barahona",
  "Dajabón",
  "Duarte",
  "El Seibo",
  "Elías Piña",
  "Espaillat",
  "Hato Mayor",
  "Hermanas Mirabal",
  "Independencia",
  "La Altagracia",
  "La Romana",
  "La Vega",
  "María Trinidad Sánchez",
  "Monseñor Nouel",
  "Monte Cristi",
  "Monte Plata",
  "Pedernales",
  "Peravia",
  "Puerto Plata",
  "Samaná",
  "San Cristóbal",
  "San José de Ocoa",
  "San Juan",
  "San Pedro de Macorís",
  "Sánchez Ramírez",
  "Santiago",
  "Santiago Rodríguez",
  "Santo Domingo",
  "Valverde",
];

const normalize = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");

/** Intenta mapear un nombre libre (ej. de geocodificación) a una provincia oficial */
export function matchProvince(raw: string | undefined | null): string {
  if (!raw) return "";
  const n = normalize(raw);
  return (
    DO_PROVINCES.find((p) => {
      const np = normalize(p);
      return np === n || n.includes(np) || np.includes(n);
    }) ?? ""
  );
}

export function ProvinceSelect({
  id,
  value,
  onChange,
}: {
  id?: string;
  value: string;
  onChange: (v: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function onDocClick(e: MouseEvent) {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", onDocClick);
    return () => document.removeEventListener("mousedown", onDocClick);
  }, []);

  const filtered = query
    ? DO_PROVINCES.filter((p) => normalize(p).includes(normalize(query)))
    : DO_PROVINCES;

  return (
    <div ref={rootRef} className="relative">
      <button
        id={id}
        type="button"
        role="combobox"
        aria-expanded={open}
        aria-haspopup="listbox"
        onClick={() => {
          setOpen(!open);
          setQuery("");
        }}
        className={cn(
          "flex h-9 w-full items-center justify-between rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-xs focus:outline-none focus:ring-2 focus:ring-ring",
          value ? "text-foreground" : "text-muted-foreground",
        )}
      >
        {value || "Seleccionar provincia"}
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={2}
          className="size-4 opacity-50"
        >
          <path d="m6 9 6 6 6-6" />
        </svg>
      </button>

      {open && (
        <div className="absolute z-30 mt-1 w-full rounded-md border border-border bg-card shadow-md">
          <input
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar provincia…"
            aria-label="Buscar provincia"
            className="w-full border-b border-border bg-transparent px-3 py-2 text-sm outline-none placeholder:text-muted-foreground"
          />
          <ul role="listbox" className="max-h-56 overflow-y-auto py-1">
            {filtered.length === 0 && (
              <li className="px-3 py-2 text-sm text-muted-foreground">
                Sin coincidencias
              </li>
            )}
            {filtered.map((p) => (
              <li key={p} role="option" aria-selected={p === value}>
                <button
                  type="button"
                  onClick={() => {
                    onChange(p);
                    setOpen(false);
                  }}
                  className={cn(
                    "flex w-full items-center justify-between px-3 py-2 text-left text-sm hover:bg-accent",
                    p === value && "font-medium text-primary",
                  )}
                >
                  {p}
                  {p === value && <IconCheck className="size-4 text-success" />}
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
