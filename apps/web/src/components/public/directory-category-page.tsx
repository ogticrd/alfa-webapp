import SiteFooter from "../site-footer";
import SiteHeader from "../site-header";
import { PublicDirectoryDetail, toStringArray } from "../../lib/public-site";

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

export default function DirectoryCategoryPage({
  category,
}: {
  category: PublicDirectoryDetail;
}) {
  const title =
    typeof category.payload.title === "string" ? category.payload.title : category.name;
  const intro =
    typeof category.payload.intro === "string"
      ? category.payload.intro
      : category.description;
  const searchLabel =
    typeof category.payload.searchLabel === "string"
      ? category.payload.searchLabel
      : `Buscar en ${category.name.toLowerCase()}`;

  return (
    <div className="bg-background text-foreground">
      <SiteHeader />
      <main className="mx-auto max-w-6xl px-6 pb-20 pt-8">
        <nav className="flex items-center gap-2 text-xs text-muted-foreground">
          <a
            className="transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:ring-offset-background"
            href="/directorios"
          >
            Directorios
          </a>
          <ChevronRightIcon />
          <span className="text-primary">{title}</span>
        </nav>

        <section className="mt-5 grid gap-8 rounded-[32px] border border-border bg-card p-8 shadow-sm lg:grid-cols-[1.15fr_0.85fr]">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-muted-foreground">
              Directorio público
            </p>
            <h1 className="mt-3 text-3xl font-semibold text-primary">{title}</h1>
            <p className="mt-4 max-w-2xl text-sm leading-6 text-muted-foreground">{intro}</p>
            <div className="mt-6 grid gap-3 md:grid-cols-[1.2fr_0.8fr]">
              <label className="text-xs text-muted-foreground">
                {searchLabel}
                <input
                  className="mt-2 h-11 w-full rounded-2xl border border-border bg-white px-4 text-sm text-primary"
                  placeholder="Busca por nombre o zona"
                />
              </label>
              <label className="text-xs text-muted-foreground">
                Zona
                <select className="mt-2 h-11 w-full rounded-2xl border border-border bg-white px-4 text-sm text-primary">
                  <option>Todas</option>
                  {Array.from(
                    new Set(category.entries.map((entry) => entry.region).filter(Boolean)),
                  ).map((region) => (
                    <option key={region} value={region ?? ""}>
                      {region}
                    </option>
                  ))}
                </select>
              </label>
            </div>
          </div>

          <div className="overflow-hidden rounded-[28px] bg-muted">
            <img
              alt={title}
              className="h-full min-h-[260px] w-full object-cover"
              src={category.image ?? "/assets/figma/asset-e3e39dbb-7190-4331-8040-e5efe51881c6.png"}
            />
          </div>
        </section>

        <section className="mt-8 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {category.entries.map((entry) => (
            <article
              key={entry.id}
              className="flex h-full flex-col rounded-[28px] border border-border bg-white p-5 shadow-sm"
            >
              <div className="relative overflow-hidden rounded-[22px] bg-muted">
                <img
                  alt={entry.name}
                  className="h-44 w-full object-cover"
                  src={entry.image ?? category.image ?? ""}
                />
                {entry.status_label ? (
                  <span className="absolute right-3 top-3 rounded-full bg-success px-3 py-1 text-[11px] font-semibold text-white">
                    {entry.status_label}
                  </span>
                ) : null}
              </div>
              <div className="mt-4 flex items-center justify-between gap-3">
                <h2 className="text-lg font-semibold text-primary">{entry.name}</h2>
                {entry.region ? (
                  <span className="rounded-full border border-border px-3 py-1 text-[11px] font-semibold text-primary">
                    {entry.region}
                  </span>
                ) : null}
              </div>
              <p className="mt-3 text-sm leading-6 text-muted-foreground">{entry.description}</p>
              <div className="mt-5 space-y-3 text-sm text-muted-foreground">
                <div className="flex gap-2">
                  <MapPinIcon />
                  <span>{entry.address}</span>
                </div>
                {entry.phone ? (
                  <div className="flex gap-2">
                    <PhoneIcon />
                    <span>{entry.phone}</span>
                  </div>
                ) : null}
                {entry.hours ? (
                  <div className="flex gap-2">
                    <ClockIcon />
                    <span>{entry.hours}</span>
                  </div>
                ) : null}
              </div>
              <div className="mt-5 flex flex-wrap gap-2 text-xs text-primary">
                {toStringArray(entry.services).map((service) => (
                  <span
                    key={service}
                    className="rounded-full bg-muted px-3 py-1 font-medium"
                  >
                    {service}
                  </span>
                ))}
              </div>
              <div className="mt-6 flex flex-wrap gap-2">
                {toStringArray(entry.animals).map((animal) => (
                  <span
                    key={animal}
                    className="rounded-full border border-border px-3 py-1 text-xs font-medium text-muted-foreground"
                  >
                    {animal}
                  </span>
                ))}
              </div>
            </article>
          ))}
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
