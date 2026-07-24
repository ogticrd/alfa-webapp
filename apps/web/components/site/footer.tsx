import Link from "next/link";

const COLUMNS: { title: string; links: { label: string; href: string }[] }[] = [
  {
    title: "Enlaces principales",
    links: [
      { label: "Inicio", href: "/" },
      { label: "Reportar incidencia", href: "/reportar" },
      { label: "Directorios", href: "/directorios" },
      { label: "Preguntas frecuentes", href: "/faq" },
    ],
  },
  {
    title: "Directorios",
    links: [
      { label: "Albergues", href: "/directorios/albergues" },
      { label: "Clínicas veterinarias", href: "/directorios/clinicas" },
      {
        label: "Refugios y casas de adopción",
        href: "/directorios/refugios-adopcion",
      },
    ],
  },
];

export function SiteFooter() {
  return (
    <footer className="mt-auto">
      <div className="bg-muted">
        <div className="mx-auto grid max-w-[1340px] gap-10 px-6 py-12 sm:grid-cols-2 lg:grid-cols-4 lg:px-12">
          <div className="flex max-w-[270px] flex-col gap-5">
            <span className="relative inline-flex items-center">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/assets/imgGroup.svg"
                alt=""
                className="h-[25px] w-[26px]"
              />
              <span className="ml-2 text-[20px] font-semibold text-primary">
                Portal ALFA
              </span>
            </span>
            <p className="text-xs leading-5 text-muted-foreground">
              Plataforma digital para reportar incidencias y coordinar apoyo
              mediante una red de instituciones y ciudadanos comprometidos con
              el bienestar animal.
            </p>
            <div className="flex items-center gap-[11px]">
              <a href="#" aria-label="Facebook" className="flex size-6 items-center justify-center">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/assets/imgVector.svg" alt="" className="h-[20px] w-[11px]" />
              </a>
              <a href="#" aria-label="Twitter" className="flex size-6 items-center justify-center">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/assets/imgVector1.svg" alt="" className="h-[17px] w-[20px]" />
              </a>
              <a href="#" aria-label="Instagram" className="flex size-6 items-center justify-center">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/assets/imgVector2.svg" alt="" className="size-[20px]" />
              </a>
            </div>
          </div>

          {COLUMNS.map((col) => (
            <div key={col.title} className="flex flex-col gap-3 lg:px-6">
              <p className="text-xs font-bold leading-5 text-sidebar-foreground">
                {col.title}
              </p>
              <ul className="flex flex-col gap-2">
                {col.links.map((l) => (
                  <li key={l.label}>
                    <Link
                      href={l.href}
                      className="text-xs leading-5 text-muted-foreground hover:text-primary"
                    >
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}

          <div className="flex flex-col gap-3 lg:px-6">
            <p className="text-xs font-bold leading-5 text-sidebar-foreground">
              Legal
            </p>
            <ul className="flex flex-col gap-2">
              <li>
                <Link
                  href="/privacidad"
                  className="text-xs leading-5 text-muted-foreground hover:text-primary"
                >
                  Política de privacidad
                </Link>
              </li>
              <li>
                <Link
                  href="/privacidad#terminos"
                  className="text-xs leading-5 text-muted-foreground hover:text-primary"
                >
                  Términos y condiciones
                </Link>
              </li>
            </ul>
            <p className="mt-2 text-xs font-bold leading-5 text-sidebar-foreground">
              Contacto
            </p>
            <ul className="flex flex-col gap-2">
              <li className="text-xs leading-5 text-muted-foreground">
                contacto@portalalfa.org
              </li>
              <li className="text-xs leading-5 text-muted-foreground">
                (829) 123-4567
              </li>
            </ul>
          </div>
        </div>
      </div>
      <div className="bg-white">
        <div className="mx-auto flex max-w-[1340px] flex-col justify-between gap-2 px-6 py-5 text-xs leading-5 text-muted-foreground sm:flex-row lg:px-12">
          <p>© 2026 Portal ALFA. Todos los derechos reservados.</p>
          <p>Desarrollado por OGTIC</p>
        </div>
      </div>
    </footer>
  );
}
