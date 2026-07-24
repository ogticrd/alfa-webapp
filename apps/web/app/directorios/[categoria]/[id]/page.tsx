import Link from "next/link";
import { notFound } from "next/navigation";
import {
  IconCheck,
  IconChevronRight,
  IconClock,
  IconGlobe,
  IconMail,
  IconMapPin,
  IconPhone,
} from "@/components/site/icons";
import { Button } from "@/components/ui/button";
import {
  PUBLIC_API_URL,
  CATEGORY_TITLES,
  apiGet,
  type DirectoryEntryPublic,
} from "@/lib/api";
import {
  DAY_KEYS,
  DAY_LABELS,
  isOpenNow,
  type Schedule,
} from "@/lib/schedule";
import { MiniMap } from "./mini-map";
import { ReportOutdated } from "./report-outdated";

export default async function FichaEntidadPage({
  params,
}: {
  params: Promise<{ categoria: string; id: string }>;
}) {
  const { categoria, id } = await params;
  const title = CATEGORY_TITLES[categoria];
  if (!title) notFound();

  let e: DirectoryEntryPublic & { lat?: number | null; lng?: number | null };
  try {
    e = await apiGet(`/public/directories/${categoria}/${id}`);
  } catch {
    notFound();
  }

  const schedule = e.schedule as Schedule | null;
  const openState = isOpenNow(schedule);
  const tags = e.tags ?? [];
  const half = Math.ceil(tags.length / 2);

  return (
    <div className="bg-roan-50">
      <div className="mx-auto max-w-[1340px] px-6 py-8 lg:px-12">
        <nav className="flex flex-wrap items-center gap-1 text-sm text-muted-foreground">
          <Link href="/directorios" className="hover:text-primary">
            Directorios
          </Link>
          <IconChevronRight className="size-4" />
          <Link href={`/directorios/${categoria}`} className="hover:text-primary">
            {title}
          </Link>
          <IconChevronRight className="size-4" />
          <span className="text-primary">{e.name}</span>
        </nav>

        <div className="mt-6 grid gap-6 lg:grid-cols-3">
          {/* Columna principal */}
          <div className="lg:col-span-2">
            <section className="rounded-lg border border-border bg-card p-6">
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-center gap-4">
                  <span className="flex size-14 items-center justify-center rounded-full bg-accent text-xl font-bold text-primary">
                    {e.name
                      .split(" ")
                      .slice(0, 2)
                      .map((w) => w[0])
                      .join("")}
                  </span>
                  <h1 className="text-[22px] font-bold leading-7 tracking-[-0.6px] text-primary">
                    {e.name}
                  </h1>
                </div>
                <ReportOutdated categoria={categoria} entryId={e.id} />
              </div>

              {e.description && (
                <p className="mt-5 text-sm leading-6 text-secondary-foreground">
                  {e.description}
                </p>
              )}

              {tags.length > 0 && (
                <>
                  <h2 className="mt-6 text-[16px] font-semibold text-primary">
                    Especialidades
                  </h2>
                  <div className="mt-3 grid gap-x-8 gap-y-2 sm:grid-cols-2">
                    {[tags.slice(0, half), tags.slice(half)].map((col, ci) => (
                      <ul key={ci} className="flex flex-col gap-2">
                        {col.map((t) => (
                          <li key={t} className="flex items-center gap-1.5">
                            <IconCheck className="size-[17px] text-success" />
                            <span className="text-sm text-secondary-foreground">
                              {t}
                            </span>
                          </li>
                        ))}
                      </ul>
                    ))}
                  </div>
                </>
              )}

              {(e.photos?.length ?? 0) > 0 && (
                <>
                  <h2 className="mt-6 text-[16px] font-semibold text-primary">
                    Galería de fotos
                  </h2>
                  <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3">
                    {e.photos!.map((p) => (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        key={p.id}
                        src={`${PUBLIC_API_URL}${p.url}`}
                        alt={e.name}
                        className="h-[120px] w-full rounded-md border border-border object-cover"
                      />
                    ))}
                  </div>
                </>
              )}

              {tags.length > 0 && (
                <div className="mt-6 flex flex-wrap gap-1.5">
                  {tags.map((t) => (
                    <span
                      key={t}
                      className="rounded-full bg-accent px-2.5 py-0.5 text-xs font-medium text-primary"
                    >
                      {t}
                    </span>
                  ))}
                </div>
              )}
            </section>
          </div>

          {/* Sidebar */}
          <div className="flex flex-col gap-6">
            <section className="rounded-lg border border-border bg-card p-6">
              <h2 className="text-[16px] font-semibold text-primary">
                Información de contacto
              </h2>
              <ul className="mt-4 flex flex-col gap-3">
                {e.phone && (
                  <li className="flex items-center gap-2 text-sm text-secondary-foreground">
                    <IconPhone className="size-4 shrink-0 text-muted-foreground" />
                    <div>
                      <p className="text-xs text-muted-foreground">Teléfono</p>
                      {e.phone}
                    </div>
                  </li>
                )}
                {e.email && (
                  <li className="flex items-center gap-2 text-sm text-secondary-foreground">
                    <IconMail className="size-4 shrink-0 text-muted-foreground" />
                    <div>
                      <p className="text-xs text-muted-foreground">Email</p>
                      {e.email}
                    </div>
                  </li>
                )}
                {e.website && (
                  <li className="flex items-center gap-2 text-sm text-secondary-foreground">
                    <IconGlobe className="size-4 shrink-0 text-muted-foreground" />
                    <div>
                      <p className="text-xs text-muted-foreground">Sitio web</p>
                      {e.website}
                    </div>
                  </li>
                )}
              </ul>
              <div className="mt-5 flex gap-2">
                {e.phone && (
                  <Button asChild className="flex-1">
                    <a href={`tel:${e.phone.replace(/[^+\d]/g, "")}`}>Llamar</a>
                  </Button>
                )}
                {(e.email || e.whatsapp) && (
                  <Button asChild variant="outline" className="flex-1">
                    <a
                      href={
                        e.whatsapp
                          ? `https://wa.me/${e.whatsapp.replace(/[^\d]/g, "")}`
                          : `mailto:${e.email}`
                      }
                    >
                      Escribir
                    </a>
                  </Button>
                )}
              </div>
            </section>

            <section className="rounded-lg border border-border bg-card p-6">
              <h2 className="text-[16px] font-semibold text-primary">
                Ubicación
              </h2>
              <p className="mt-3 flex items-start gap-2 text-sm text-secondary-foreground">
                <IconMapPin className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
                {e.address ?? e.zone ?? "—"}
              </p>
              {e.lat != null && e.lng != null && (
                <div className="mt-3">
                  <MiniMap lat={e.lat} lng={e.lng} />
                </div>
              )}
            </section>

            {schedule && (
              <section className="rounded-lg border border-border bg-card p-6">
                <h2 className="flex items-center gap-2 text-[16px] font-semibold text-primary">
                  <IconClock className="size-4 text-muted-foreground" />
                  Horario
                </h2>
                <ul className="mt-4 flex flex-col gap-1.5">
                  {DAY_KEYS.map((d) => (
                    <li
                      key={d}
                      className="flex justify-between text-sm text-secondary-foreground"
                    >
                      <span>{DAY_LABELS[d]}</span>
                      <span>
                        {schedule[d]
                          ? `${schedule[d]!.open} - ${schedule[d]!.close}`
                          : "Cerrado"}
                      </span>
                    </li>
                  ))}
                </ul>
                <p className="mt-4 text-sm font-medium">
                  {openState.open ? (
                    <span className="text-success">
                      ● Abierto ahora
                      {openState.closesAt && (
                        <span className="ml-2 font-normal text-muted-foreground">
                          Cierra a las {openState.closesAt}
                        </span>
                      )}
                    </span>
                  ) : (
                    <span className="text-destructive">
                      ● Cerrado
                      {openState.opensAt && (
                        <span className="ml-2 font-normal text-muted-foreground">
                          Abre a las {openState.opensAt}
                        </span>
                      )}
                    </span>
                  )}
                </p>
              </section>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
