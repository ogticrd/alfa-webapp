import SiteFooter from "../../../components/site-footer";
import SiteHeader from "../../../components/site-header";
const imgCard = "/assets/figma/asset-e3e39dbb-7190-4331-8040-e5efe51881c6.png";

const shelters = [
  {
    id: 1,
    status: "Abierto ahora",
    region: "Norte",
    name: "Refugio Patitas Felices",
    description:
      "Refugio especializado en perros y gatos con capacidad para 50 animales. Ofrecemos servicios de adopción y cuidado temporal.",
    address: "Calle Roble 234, Col. Bosques",
    phone: "+34 91 234 56 78",
    hours: "Lun-Vie: 9:00-18:00, Sáb: 10:00-14:00",
    animals: ["Perros", "Gatos"],
  },
  {
    id: 2,
    status: "Abierto ahora",
    region: "Este",
    name: "Casa Refugio Esperanza",
    description:
      "Albergue comunitario con programas de rehabilitación para animales rescatados y procesos de adopción responsables.",
    address: "Av. Primavera 1021, Barrio Jardín",
    phone: "+34 91 445 78 90",
    hours: "Lun-Sáb: 8:30-19:00",
    animals: ["Perros", "Gatos"],
  },
  {
    id: 3,
    status: "Cerrado",
    region: "Sur",
    name: "Albergue Camino Seguro",
    description:
      "Espacio temporal para animales víctimas de maltrato con atención veterinaria y apoyo conductual especializado.",
    address: "Calle Naranjo 54, Col. Palma",
    phone: "+34 91 312 45 67",
    hours: "Lun-Vie: 9:00-17:30",
    animals: ["Perros"],
  },
  {
    id: 4,
    status: "Abierto ahora",
    region: "Norte",
    name: "Fundación Arca Animal",
    description:
      "Centro de rescate con campañas de adopción y jornadas de esterilización para animales en situación de calle.",
    address: "Calle Lirio 44, Col. Encinos",
    phone: "+34 91 278 89 01",
    hours: "Lun-Sáb: 9:00-18:00",
    animals: ["Perros", "Gatos"],
  },
  {
    id: 5,
    status: "Abierto ahora",
    region: "Norte",
    name: "Refugio Nuevo Hogar",
    description:
      "Programa integral de rescate con atención médica, socialización y adopciones supervisadas.",
    address: "Calle Roble 324, Col. Bosques",
    phone: "+34 91 248 12 65",
    hours: "Lun-Vie: 9:00-18:00, Sáb: 10:00-14:00",
    animals: ["Perros", "Gatos"],
  },
  {
    id: 6,
    status: "Cerrado",
    region: "Norte",
    name: "Casa de Paso Aurora",
    description:
      "Albergue temporal con capacidad limitada y seguimiento post-adopción para animales vulnerables.",
    address: "Calle Roble 324, Col. Bosques",
    phone: "+34 91 234 56 78",
    hours: "Lun-Vie: 9:00-18:00, Sáb: 10:00-14:00",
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
  const isOpen = status === "Abierto ahora";
  return (
    <span
      className={`rounded-md px-2 py-0.5 text-[10px] font-semibold ${
        isOpen ? "bg-success text-white" : "bg-destructive text-white"
      }`}
    >
      {status}
    </span>
  );
}

function RegionBadge({ region }: { region: string }) {
  return (
    <span className="rounded-md border border-border px-2 py-0.5 text-[10px] font-semibold text-primary">
      {region}
    </span>
  );
}

export default function AlberguesPage() {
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
          <span className="text-primary">Albergues</span>
        </nav>

        <section className="mt-4">
          <h1 className="text-2xl font-semibold text-primary">Albergues</h1>
          <p className="mt-2 max-w-3xl text-sm text-muted-foreground">
            Encuentra albergues para animales cerca de ti y consulta su
            información de contacto.
          </p>
        </section>

        <section className="mt-6">
          <div className="grid gap-4 border-b border-border pb-6 lg:grid-cols-[2fr_1fr_1fr_1fr_auto_auto]">
            <label className="text-xs text-muted-foreground">
              Buscar albergues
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
          Resultados ({shelters.length})
        </p>

        <section className="mt-4 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {shelters.map((shelter) => (
            <article
              key={shelter.id}
              className="flex h-full flex-col rounded-lg border border-border bg-white p-4"
            >
              <div className="relative">
                <img
                  alt={shelter.name}
                  className="h-40 w-full rounded-lg object-cover"
                  src={imgCard}
                />
                <div className="absolute right-3 top-3">
                  <StatusBadge status={shelter.status} />
                </div>
              </div>
              <div className="mt-4 flex items-center gap-2">
                <RegionBadge region={shelter.region} />
              </div>
              <div className="mt-3">
                <h2 className="text-base font-semibold text-primary">
                  {shelter.name}
                </h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  {shelter.description}
                </p>
              </div>
              <div className="mt-4 space-y-2 text-sm text-muted-foreground">
                <div className="flex items-center gap-2">
                  <MapPinIcon />
                  <span>{shelter.address}</span>
                </div>
                <div className="flex items-center gap-2">
                  <PhoneIcon />
                  <span>{shelter.phone}</span>
                </div>
                <div className="flex items-center gap-2">
                  <ClockIcon />
                  <span>{shelter.hours}</span>
                </div>
              </div>
              <div className="mt-4 flex items-center justify-between text-xs text-muted-foreground">
                <div className="flex gap-2">
                  {shelter.animals.map((animal) => (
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
                ¿Conoces un albergue que no está en nuestro directorio?
              </h3>
              <p className="mt-1 text-sm text-muted-foreground">
                Ayúdanos a ampliar nuestra red de apoyo a los animales sugiriendo
                nuevas entidades para el directorio.
              </p>
            </div>
            <button className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:ring-offset-background">
              Sugerir albergue
            </button>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
