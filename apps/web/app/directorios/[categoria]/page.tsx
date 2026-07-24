import Link from "next/link";
import { notFound } from "next/navigation";
import {
  IconChevronRight,
  IconClock,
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
import { isOpenNow, scheduleSummary, type Schedule } from "@/lib/schedule";
import { FilterBar } from "./filter-bar";

const DESCRIPTIONS: Record<string, string> = {
  albergues:
    "Encuentra albergues donde se brinda refugio y cuidados a animales rescatados. Utiliza el buscador y los filtros para obtener resultados más relevantes.",
  clinicas:
    "Encuentra las clínicas veterinarias más cercanas a tu ubicación. Utiliza el buscador y los filtros para obtener resultados más relevantes.",
  "refugios-adopcion":
    "Encuentra refugios y casas de adopción donde puedes adoptar o apoyar con donaciones y voluntariado. Utiliza el buscador y los filtros para obtener resultados más relevantes.",
};

export const dynamic = "force-dynamic";

export default async function DirectorioListadoPage({
  params,
  searchParams,
}: {
  params: Promise<{ categoria: string }>;
  searchParams: Promise<{
    search?: string;
    zone?: string;
    tag?: string;
    order?: string;
  }>;
}) {
  const { categoria } = await params;
  const sp = await searchParams;
  const title = CATEGORY_TITLES[categoria];
  if (!title) notFound();

  const qs = new URLSearchParams();
  if (sp.search) qs.set("search", sp.search);
  if (sp.zone) qs.set("zone", sp.zone);
  if (sp.tag) qs.set("tag", sp.tag);

  let entries: DirectoryEntryPublic[] = [];
  try {
    entries = await apiGet<DirectoryEntryPublic[]>(
      `/public/directories/${categoria}?${qs}`,
    );
  } catch {
    // API no disponible: lista vacía con aviso
  }

  if (sp.order === "za") entries.sort((a, b) => b.name.localeCompare(a.name));
  else if (sp.order === "recent")
    entries.sort(
      (a, b) =>
        new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime(),
    );

  // Facetas sobre el conjunto completo de la categoría (sin filtros)
  let all: DirectoryEntryPublic[] = entries;
  try {
    all = await apiGet<DirectoryEntryPublic[]>(
      `/public/directories/${categoria}`,
    );
  } catch {
    /* idem */
  }
  const zones = [...new Set(all.map((e) => e.zone).filter(Boolean))] as string[];
  const tags = [...new Set(all.flatMap((e) => e.tags ?? []))];

  return (
    <div className="bg-white">
      <div className="mx-auto max-w-[1340px] px-6 py-8 lg:px-12">
        <nav className="flex items-center gap-1 text-sm text-muted-foreground">
          <Link href="/directorios" className="hover:text-primary">
            Directorios
          </Link>
          <IconChevronRight className="size-4" />
          <span className="text-primary">{title}</span>
        </nav>

        <h1 className="mt-6 text-[28px] font-bold leading-10 tracking-[-0.75px] text-primary">
          {title}
        </h1>
        <p className="mt-1 max-w-[1037px] text-base leading-6 text-secondary-foreground">
          {DESCRIPTIONS[categoria]}
        </p>

        <div className="my-6 border-t border-border" />

        <FilterBar zones={zones} tags={tags} />

        <p className="mt-8 text-base leading-6 text-secondary-foreground">
          Resultados ({entries.length})
        </p>

        <div className="mt-4 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {entries.map((e) => {
            const openState = isOpenNow(e.schedule as Schedule);
            const photo = e.photos?.[0]
              ? `${PUBLIC_API_URL}${e.photos[0].url}`
              : null;
            return (
              <div
                key={e.id}
                className="flex flex-col rounded-lg border border-border bg-card py-6 shadow-sm"
              >
                <div className="px-6">
                  <div className="relative h-[197px] w-full overflow-hidden rounded-[8px] bg-secondary">
                    {photo ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={photo}
                        alt={e.name}
                        className="size-full object-cover"
                      />
                    ) : (
                      <div className="flex size-full items-center justify-center text-sm text-muted-foreground">
                        Sin foto
                      </div>
                    )}
                    {openState.open && (
                      <span className="absolute right-2.5 top-2.5 rounded-full bg-success px-2 py-0.5 text-xs font-medium text-white">
                        Abierto ahora
                      </span>
                    )}
                  </div>
                </div>

                <div className="px-6 pt-6">
                  <h2 className="text-[18px] font-semibold leading-tight text-primary">
                    {e.name}
                  </h2>
                </div>

                {(e.tags?.length ?? 0) > 0 && (
                  <div className="flex flex-wrap gap-1.5 px-6 pt-3">
                    {e.tags!.map((t) => (
                      <span
                        key={t}
                        className="rounded-full bg-accent px-2.5 py-0.5 text-xs font-medium text-primary"
                      >
                        {t}
                      </span>
                    ))}
                  </div>
                )}

                <div className="mx-6 mt-4 border-t border-border" />

                <div className="flex flex-col gap-1.5 px-6 pt-4">
                  <span className="flex items-center gap-1.5 text-sm text-secondary-foreground">
                    <IconMapPin className="size-4 shrink-0 text-muted-foreground" />
                    {e.address ?? e.zone ?? "—"}
                  </span>
                  {e.phone && (
                    <span className="flex items-center gap-1.5 text-sm text-secondary-foreground">
                      <IconPhone className="size-4 shrink-0 text-muted-foreground" />
                      {e.phone}
                    </span>
                  )}
                  <span className="flex items-center gap-1.5 text-sm text-secondary-foreground">
                    <IconClock className="size-4 shrink-0 text-muted-foreground" />
                    {scheduleSummary(e.schedule as Schedule, e.hours)}
                  </span>
                </div>

                <div className="mt-auto px-6 pt-6">
                  <Button asChild className="w-full">
                    <Link href={`/directorios/${categoria}/${e.id}`}>
                      Ver detalles
                    </Link>
                  </Button>
                </div>
              </div>
            );
          })}
          {entries.length === 0 && (
            <p className="col-span-full py-12 text-center text-sm text-muted-foreground">
              No hay resultados con los filtros actuales.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
