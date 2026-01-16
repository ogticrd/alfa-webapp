"use client";

import { useEffect, useRef, useState } from "react";
import SiteFooter from "../../../components/site-footer";
import SiteHeader from "../../../components/site-header";
const imgCard = "/assets/figma/asset-e3e39dbb-7190-4331-8040-e5efe51881c6.png";

const clinics = [
  {
    id: 1,
    status: "Abierto ahora",
    name: "Clínica Veterinaria PetSalud",
    services: ["Urgencias 24h", "Hospitalización", "Cirugía"],
    address: "Calle Roble 234, Col. Bosques",
    phone: "+34 91 234 56 78",
    hours: "Lun-Vie: 9:00-18:00, Sáb: 10:00-14:00",
  },
  {
    id: 2,
    status: "Abierto ahora",
    name: "Clínica Animal Center",
    services: ["Urgencias 24h", "Odontología", "Cirugía"],
    address: "Av. Los Pinos 120, Col. Central",
    phone: "+34 91 365 42 10",
    hours: "Lun-Dom: 8:00-20:00",
  },
  {
    id: 3,
    status: "Abierto ahora",
    name: "Clínica Veterinaria PetSalud",
    services: ["Urgencias 24h", "Hospitalización", "Cirugía"],
    address: "Calle Roble 234, Col. Bosques",
    phone: "+34 91 234 56 78",
    hours: "Lun-Vie: 9:00-18:00, Sáb: 10:00-14:00",
  },
  {
    id: 4,
    status: "Abierto ahora",
    name: "Clínica Veterinaria PetSalud",
    services: ["Urgencias 24h", "Hospitalización", "Cirugía"],
    address: "Calle Roble 234, Col. Bosques",
    phone: "+34 91 234 56 78",
    hours: "Lun-Vie: 9:00-18:00, Sáb: 10:00-14:00",
  },
  {
    id: 5,
    status: "Abierto ahora",
    name: "Clínica Veterinaria PetSalud",
    services: ["Urgencias 24h", "Hospitalización", "Cirugía"],
    address: "Calle Roble 234, Col. Bosques",
    phone: "+34 91 234 56 78",
    hours: "Lun-Vie: 9:00-18:00, Sáb: 10:00-14:00",
  },
  {
    id: 6,
    status: "Abierto ahora",
    name: "Clínica Veterinaria PetSalud",
    services: ["Urgencias 24h", "Hospitalización", "Cirugía"],
    address: "Calle Roble 234, Col. Bosques",
    phone: "+34 91 234 56 78",
    hours: "Lun-Vie: 9:00-18:00, Sáb: 10:00-14:00",
  },
];

const filterOptions = [
  "Abierto ahora",
  "Servicio de urgencias",
  "Hospitalización",
  "Animales exóticos",
];


function MapPinIcon() {
  return (
    <svg aria-hidden="true" className="h-4 w-4" fill="none" viewBox="0 0 24 24">
      <path
        d="M12 22s-7-5.5-7-12a7 7 0 1 1 14 0c0 6.5-7 12-7 12z"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.6"
      />
      <circle cx="12" cy="10" r="3" stroke="currentColor" strokeWidth="1.6" />
    </svg>
  );
}

function PhoneIcon() {
  return (
    <svg aria-hidden="true" className="h-4 w-4" fill="none" viewBox="0 0 24 24">
      <path
        d="M22 16.9v3a2 2 0 0 1-2.2 2A19.9 19.9 0 0 1 3 5.2 2 2 0 0 1 5 3h3a2 2 0 0 1 2 1.7c.1.9.3 1.8.6 2.7a2 2 0 0 1-.5 2.1l-1.3 1.3a16 16 0 0 0 6.9 6.9l1.3-1.3a2 2 0 0 1 2.1-.5c.9.3 1.8.5 2.7.6A2 2 0 0 1 22 16.9z"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.6"
      />
    </svg>
  );
}

function ClockIcon() {
  return (
    <svg aria-hidden="true" className="h-4 w-4" fill="none" viewBox="0 0 24 24">
      <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.6" />
      <path
        d="M12 7v5l3 2"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.6"
      />
    </svg>
  );
}

function ChevronRightIcon() {
  return (
    <svg aria-hidden="true" className="h-4 w-4" fill="none" viewBox="0 0 24 24">
      <path
        d="M9 6l6 6-6 6"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.6"
      />
    </svg>
  );
}

function StatusBadge({ status }: { status: string }) {
  return (
    <span className="rounded-md bg-success px-2 py-0.5 text-[10px] font-semibold text-white">
      {status}
    </span>
  );
}

function FilterDropdown() {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) {
      return;
    }

    const handleClick = (event: MouseEvent) => {
      if (!containerRef.current) {
        return;
      }
      if (!containerRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, [open]);

  return (
    <div className="relative text-xs text-muted-foreground" ref={containerRef}>
      <span>Filtrar por</span>
      <button
        aria-expanded={open}
        className="mt-2 flex w-full items-center justify-between rounded-md border border-border bg-white px-3 py-2 text-sm text-muted-foreground transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:ring-offset-background"
        onClick={() => setOpen((value) => !value)}
        type="button"
      >
        3 seleccionados
        <span className="text-xs">▾</span>
      </button>
      {open && (
        <div className="absolute left-0 top-[72px] z-20 w-full rounded-md border border-border bg-white p-3 text-sm text-muted-foreground shadow-lg">
          <div className="flex items-center justify-between">
            <span>Buscar</span>
            <button
              className="text-xs transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:ring-offset-background"
              onClick={() => setOpen(false)}
              type="button"
            >
              ×
            </button>
          </div>
          <div className="mt-2 space-y-2">
            {filterOptions.map((item) => (
              <label key={item} className="flex items-center justify-between">
                <span className="flex items-center gap-2">
                  <input type="checkbox" defaultChecked={item !== "Animales exóticos"} />
                  {item}
                </span>
                <span>21</span>
              </label>
            ))}
          </div>
          <button className="mt-3 w-full rounded-md bg-muted px-3 py-2 text-xs font-medium text-primary transition-colors hover:bg-secondary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:ring-offset-background">
            Limpiar filtros
          </button>
        </div>
      )}
    </div>
  );
}

export default function ClinicasPage() {
  return (
    <div className="bg-background text-foreground">
      <SiteHeader />
      <main className="mx-auto max-w-6xl px-6 pb-20 pt-8">
        <nav className="flex items-center gap-2 text-xs text-muted-foreground">
          <a
            className="transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:ring-offset-background"
            href="/directorios"
          >
            Directorio
          </a>
          <ChevronRightIcon />
          <span className="text-primary">Clínicas Veterinarias</span>
        </nav>

        <section className="mt-4">
          <h1 className="text-2xl font-semibold text-primary">Clínicas Veterinarias</h1>
          <p className="mt-2 max-w-3xl text-sm text-muted-foreground">
            Encuentra las clínicas veterinarias más cercanas a tu ubicación.
            Filtra por zona o verifica cuáles están abiertas en este momento.
          </p>
        </section>

        <section className="mt-6 border-b border-border pb-6">
          <div className="grid gap-4 lg:grid-cols-[2fr_1fr_1.2fr_1fr_auto_auto]">
            <label className="text-xs text-muted-foreground">
              Buscar clínicas
              <input
                className="mt-2 w-full rounded-md border border-border px-3 py-2 text-sm text-primary placeholder:text-muted-foreground"
                placeholder="Buscar..."
              />
            </label>
            <label className="text-xs text-muted-foreground">
              Zona
              <select className="mt-2 w-full rounded-md border border-border px-3 py-2 text-sm text-muted-foreground">
                <option>Todas las zonas</option>
                <option>Norte</option>
                <option>Centro</option>
                <option>Sur</option>
              </select>
            </label>
            <FilterDropdown />
            <label className="text-xs text-muted-foreground">
              Ordenar por
              <select className="mt-2 w-full rounded-md border border-border px-3 py-2 text-sm text-muted-foreground">
                <option>Relevancia</option>
                <option>Más cercanos</option>
                <option>Más recientes</option>
              </select>
            </label>
            <button className="mt-6 h-10 rounded-md border border-border px-4 text-xs font-medium text-primary transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:ring-offset-background">
              Limpiar
            </button>
            <button className="mt-6 h-10 rounded-md bg-primary px-4 text-xs font-medium text-primary-foreground transition-colors hover:bg-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:ring-offset-background">
              Buscar
            </button>
          </div>
        </section>

        <p className="mt-6 text-sm text-muted-foreground">
          Resultados ({clinics.length})
        </p>

        <section className="mt-4 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {clinics.map((clinic) => (
            <article
              key={clinic.id}
              className="flex h-full flex-col rounded-lg border border-border bg-white p-4"
            >
              <div className="relative">
                <img
                  alt={clinic.name}
                  className="h-40 w-full rounded-lg object-cover"
                  src={imgCard}
                />
                <div className="absolute right-3 top-3">
                  <StatusBadge status={clinic.status} />
                </div>
              </div>
              <h2 className="mt-4 text-base font-semibold text-primary">
                {clinic.name}
              </h2>
              <div className="mt-2 flex flex-wrap gap-2 text-[11px] text-muted-foreground">
                {clinic.services.map((service) => (
                  <span key={service} className="rounded-md border border-border px-2 py-0.5">
                    {service}
                  </span>
                ))}
              </div>
              <div className="mt-4 space-y-2 text-sm text-muted-foreground">
                <div className="flex items-center gap-2">
                  <MapPinIcon />
                  <span>{clinic.address}</span>
                </div>
                <div className="flex items-center gap-2">
                  <PhoneIcon />
                  <span>{clinic.phone}</span>
                </div>
                <div className="flex items-center gap-2">
                  <ClockIcon />
                  <span>{clinic.hours}</span>
                </div>
              </div>
              <a
                className="mt-4 rounded-md bg-primary px-3 py-2 text-center text-[11px] font-medium text-primary-foreground transition-colors hover:bg-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                href="#"
              >
                Ver detalles
              </a>
            </article>
          ))}
        </section>

        <div className="mt-8 flex items-center justify-center gap-2 text-sm text-muted-foreground">
          <button className="rounded-md px-3 py-2 transition-colors hover:bg-accent hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:ring-offset-background">
            Previous
          </button>
          {[1, 2, 3, 4, 5, 6].map((page) => (
            <button
              key={page}
              className={`h-10 w-10 rounded-md border border-border transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:ring-offset-background ${
                page === 1 ? "bg-white" : "border-transparent"
              }`}
            >
              {page}
            </button>
          ))}
          <button className="rounded-md px-3 py-2 transition-colors hover:bg-accent hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:ring-offset-background">
            Next
          </button>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
