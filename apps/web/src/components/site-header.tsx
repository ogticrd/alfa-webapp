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
          <a href="/">Inicio</a>
          <a href="/directorios">Directorios</a>
          <a href="/#faq">Preguntas frecuentes</a>
          <a href="/#privacidad">Privacidad</a>
        </nav>
        <a
          className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground"
          href="/reportar"
        >
          Reportar incidencia
        </a>
      </div>
    </header>
  );
}
