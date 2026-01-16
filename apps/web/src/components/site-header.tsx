const imgGroup = "/assets/figma/asset-409ef869-dbe8-4ab7-b6de-febfebf308b7.svg";

export default function SiteHeader() {
  return (
    <header className="border-b border-border/40 bg-white">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
        <a className="flex items-center gap-3" href="/">
          <div className="relative h-7 w-7">
            <img alt="Portal ALFA" className="h-full w-full" src={imgGroup} />
          </div>
          <span className="text-lg font-semibold text-primary">Portal ALFA</span>
        </a>
        <nav className="hidden items-center gap-8 text-sm font-medium text-muted-foreground md:flex">
          <a
            className="transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:ring-offset-background"
            href="/"
          >
            Inicio
          </a>
          <a
            className="transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:ring-offset-background"
            href="/directorios"
          >
            Directorios
          </a>
          <a
            className="transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:ring-offset-background"
            href="/preguntas-frecuentes"
          >
            Preguntas frecuentes
          </a>
          <a
            className="transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:ring-offset-background"
            href="/privacidad"
          >
            Privacidad
          </a>
        </nav>
        <a
          className="rounded-md border border-transparent bg-primary px-4 py-2 text-sm font-medium text-primary-foreground shadow-sm transition-colors transition-shadow transition-transform hover:-translate-y-0.5 hover:border-primary hover:bg-primary-foreground hover:text-primary hover:shadow-md active:translate-y-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          href="/reportar"
        >
          Reportar incidencia
        </a>
      </div>
    </header>
  );
}
