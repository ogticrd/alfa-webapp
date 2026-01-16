import SiteFooter from "../../../components/site-footer";
import SiteHeader from "../../../components/site-header";
const imgCard = "/assets/figma/asset-db597e39-acfb-4e2f-9f0a-3e8a43e1a29d.png";

const refuges = [
  {
    id: 1,
    status: "Abierto ahora",
    region: "Centro",
    name: "Refugio Huellas de Vida",
    description:
      "Refugio especializado en rescate y rehabilitación de animales con programas de adopción responsable.",
    address: "Calle Magnolia 88, Centro Histórico",
    phone: "+34 91 412 34 56",
    hours: "Lun-Sáb: 9:00-18:00",
    animals: ["Perros", "Gatos"],
  },
  {
    id: 2,
    status: "Abierto ahora",
    region: "Norte",
    name: "Casa de Adopción Esperanza",
    description:
      "Organización dedicada al rescate, con jornadas de socialización y acompañamiento post-adopción.",
    address: "Av. Libertad 230, Col. Encinos",
    phone: "+34 91 287 45 90",
    hours: "Mar-Dom: 10:00-19:00",
    animals: ["Perros", "Gatos"],
  },
  {
    id: 3,
    status: "Cerrado",
    region: "Sur",
    name: "Refugio Camino Seguro",
    description:
      "Centro de paso con enfoque educativo y apoyo a familias adoptantes.",
    address: "Calle Azahar 76, Col. Palma",
    phone: "+34 91 302 18 22",
    hours: "Lun-Vie: 9:00-17:00",
    animals: ["Perros"],
  },
  {
    id: 4,
    status: "Abierto ahora",
    region: "Este",
    name: "Hogar Animal Armonía",
    description:
      "Refugio comunitario con programas de rehabilitación, esterilización y adopción responsable.",
    address: "Calle Pino 12, Col. Jardín",
    phone: "+34 91 376 45 11",
    hours: "Lun-Sáb: 9:00-18:00",
    animals: ["Perros", "Gatos"],
  },
  {
    id: 5,
    status: "Abierto ahora",
    region: "Norte",
    name: "Fundación Patitas Unidas",
    description:
      "Refugio con programas educativos y seguimiento post-adopción para animales rescatados.",
    address: "Calle Roble 120, Col. Bosques",
    phone: "+34 91 294 33 77",
    hours: "Lun-Vie: 9:00-18:00",
    animals: ["Perros", "Gatos"],
  },
  {
    id: 6,
    status: "Cerrado",
    region: "Oeste",
    name: "Refugio de Paso Aurora",
    description:
      "Espacio temporal con programas de rehabilitación y búsqueda de hogar definitivo.",
    address: "Calle Roble 455, Col. Monte",
    phone: "+34 91 256 98 10",
    hours: "Lun-Vie: 9:00-17:30",
    animals: ["Perros", "Gatos"],
  },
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

export default function RefugiosPage() {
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
          <span className="text-primary">Refugios y casas de adopción</span>
        </nav>

        <section className="mt-4">
          <h1 className="text-2xl font-semibold text-primary">
            Refugios y casas de adopción
          </h1>
          <p className="mt-2 max-w-3xl text-sm text-muted-foreground">
            Encuentra refugios y casas de adopción con programas de rescate,
            rehabilitación y seguimiento post-adopción.
          </p>
        </section>

        <section className="mt-6">
          <div className="grid gap-4 border-b border-border pb-6 lg:grid-cols-[2fr_1fr_1fr_1fr_auto_auto]">
            <label className="text-xs text-muted-foreground">
              Buscar refugios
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
            <label className="text-xs text-muted-foreground">
              Estado
              <div className="mt-2 flex items-center gap-2 rounded-md border border-border px-3 py-2 text-sm text-muted-foreground">
                <input type="checkbox" />
                Abierto ahora
              </div>
            </label>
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
          Resultados ({refuges.length})
        </p>

        <section className="mt-4 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {refuges.map((refuge) => (
            <article
              key={refuge.id}
              className="flex h-full flex-col rounded-lg border border-border bg-white p-4"
            >
              <div className="relative">
                <img
                  alt={refuge.name}
                  className="h-40 w-full rounded-lg object-cover"
                  src={imgCard}
                />
                <div className="absolute right-3 top-3">
                  <StatusBadge status={refuge.status} />
                </div>
              </div>
              <div className="mt-4">
                <h2 className="text-base font-semibold text-primary">
                  {refuge.name}
                </h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  {refuge.description}
                </p>
              </div>
              <div className="mt-4 space-y-2 text-sm text-muted-foreground">
                <div className="flex items-center gap-2">
                  <MapPinIcon />
                  <span>{refuge.address}</span>
                </div>
                <div className="flex items-center gap-2">
                  <PhoneIcon />
                  <span>{refuge.phone}</span>
                </div>
                <div className="flex items-center gap-2">
                  <ClockIcon />
                  <span>{refuge.hours}</span>
                </div>
              </div>
              <div className="mt-4 flex items-center justify-between text-xs text-muted-foreground">
                <div className="flex gap-2">
                  {refuge.animals.map((animal) => (
                    <span key={animal}>{animal}</span>
                  ))}
                </div>
                <a
                  className="rounded-md bg-primary px-3 py-2 text-[11px] font-medium text-primary-foreground transition-colors hover:bg-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                  href="#"
                >
                  Ver detalles
                </a>
              </div>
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

        <section className="mt-10 rounded-lg bg-muted px-6 py-6">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div>
              <h3 className="text-base font-semibold text-primary">
                ¿Conoces un refugio que no está en nuestro directorio?
              </h3>
              <p className="mt-1 text-sm text-muted-foreground">
                Ayúdanos a ampliar nuestra red de apoyo sugiriendo nuevas
                entidades para el directorio.
              </p>
            </div>
            <button className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:ring-offset-background">
              Sugerir refugio
            </button>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
