const imgGroup = "/assets/figma/asset-409ef869-dbe8-4ab7-b6de-febfebf308b7.svg";
const imgFacebook = "/assets/figma/asset-c6d9ea51-64f1-4fbc-961b-93f9fde59231.svg";
const imgTwitter = "/assets/figma/asset-d568fa32-00de-482e-a426-8474748ba04e.svg";
const imgInstagram =
  "/assets/figma/asset-4edb6167-b6ba-4d86-ac8f-ff8df13db1bf.svg";

export default function SiteFooter() {
  return (
    <footer className="bg-muted py-14" id="faq">
      <div className="mx-auto grid max-w-6xl gap-10 px-6 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <img alt="Portal ALFA" className="h-7 w-7" src={imgGroup} />
            <span className="text-lg font-semibold text-primary">Portal ALFA</span>
          </div>
          <p className="text-xs text-muted-foreground">
            Plataforma digital para reportar incidencias y coordinar apoyo
            mediante una red de instituciones y ciudadanos comprometidos con el
            bienestar animal.
          </p>
          <div className="flex items-center gap-3">
            <a
              className="h-6 w-6"
              href="https://www.facebook.com"
              rel="noreferrer"
              target="_blank"
            >
              <img alt="Facebook" className="h-full w-full" src={imgFacebook} />
            </a>
            <a
              className="h-6 w-6"
              href="https://www.twitter.com"
              rel="noreferrer"
              target="_blank"
            >
              <img alt="Twitter" className="h-full w-full" src={imgTwitter} />
            </a>
            <a
              className="h-6 w-6"
              href="https://www.instagram.com"
              rel="noreferrer"
              target="_blank"
            >
              <img alt="Instagram" className="h-full w-full" src={imgInstagram} />
            </a>
          </div>
        </div>
        <div className="space-y-3 text-xs text-muted-foreground">
          <p className="text-sm font-semibold text-sidebar-foreground">
            Enlaces principales
          </p>
          <a className="block" href="/">
            Inicio
          </a>
          <a className="block" href="/reportar">
            Reportar incidencia
          </a>
          <a className="block" href="/directorios">
            Directorios
          </a>
          <a className="block" href="/#faq">
            Preguntas frecuentes
          </a>
        </div>
        <div className="space-y-3 text-xs text-muted-foreground">
          <p className="text-sm font-semibold text-sidebar-foreground">
            Directorios
          </p>
          <a className="block" href="/directorios/albergues">
            Albergues
          </a>
          <a className="block" href="/directorios/clinicas">
            Clínicas veterinarias
          </a>
          <a className="block" href="/directorios/refugios">
            Refugios y casas de adopción
          </a>
        </div>
        <div className="space-y-3 text-xs text-muted-foreground">
          <p className="text-sm font-semibold text-sidebar-foreground" id="privacidad">
            Legal
          </p>
          <a className="block" href="/#privacidad">
            Política de privacidad
          </a>
          <a className="block" href="/#privacidad">
            Términos y condiciones
          </a>
          <p className="pt-4 text-sm font-semibold text-sidebar-foreground">
            Contacto
          </p>
          <a className="block" href="mailto:contacto@portalalfa.org">
            contacto@portalalfa.org
          </a>
          <a className="block" href="tel:+34911234567">
            +34 91 123 45 67
          </a>
        </div>
      </div>
      <div className="mx-auto mt-10 flex max-w-6xl flex-col gap-2 px-6 text-xs text-muted-foreground md:flex-row md:items-center md:justify-between">
        <p>© 2023 Portal ALFA. Todos los derechos reservados.</p>
        <p>Desarrollado por Fundación LASO</p>
      </div>
    </footer>
  );
}
