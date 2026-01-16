import type { ReactNode } from "react";
import SiteFooter from "../../components/site-footer";
import SiteHeader from "../../components/site-header";

const privacyHighlights = [
  {
    title: "Nombre completo",
    description:
      "Datos de identificación que el usuario proporciona al registrarse o reportar una incidencia.",
  },
  {
    title: "Información de contacto",
    description:
      "Correo electrónico y número de teléfono cuando reporta una incidencia o solicita seguimiento.",
  },
  {
    title: "Datos del incidente",
    description:
      "Detalles proporcionados sobre el caso de maltrato animal, ubicación y descripción del hecho.",
  },
  {
    title: "Evidencia multimedia",
    description:
      "Fotografías o videos adjuntos relacionados con el incidente reportado.",
  },
  {
    title: "Registro de interacciones",
    description:
      "Información sobre la navegación y las acciones dentro de la plataforma.",
  },
  {
    title: "Información del dispositivo",
    description:
      "Tipo de dispositivo, navegador y sistema operativo utilizado para acceder al portal.",
  },
];

const dataPurposes = [
  "Procesar y gestionar los reportes de incidencias recibidas.",
  "Coordinar acciones y seguimiento con instituciones competentes.",
  "Contactar a los usuarios en caso de requerir información adicional.",
  "Mejorar la plataforma y la experiencia del usuario.",
  "Generar estadísticas anónimas para análisis internos y mejoras del servicio.",
];

const securityCards = [
  {
    title: "Almacenamiento seguro",
    description:
      "Los datos se almacenan en servidores protegidos y con acceso restringido.",
    icon: DatabaseIcon,
  },
  {
    title: "Control de accesos",
    description:
      "Solo personal autorizado puede acceder a la información necesaria para la gestión.",
    icon: KeyIcon,
  },
  {
    title: "Revisión constante",
    description:
      "Monitoreamos nuestras políticas y procesos para prevenir accesos no autorizados.",
    icon: RefreshIcon,
  },
  {
    title: "Copias de seguridad",
    description:
      "Realizamos respaldos periódicos para proteger la integridad de la información.",
    icon: ArchiveIcon,
  },
];

const userRights = [
  {
    title: "Acceso",
    description: "Derecho a conocer los datos personales que poseemos.",
    icon: EyeIcon,
  },
  {
    title: "Rectificación",
    description: "Derecho a corregir datos personales inexactos.",
    icon: PencilIcon,
  },
  {
    title: "Cancelación",
    description: "Derecho a solicitar la eliminación de sus datos.",
    icon: XCircleIcon,
  },
  {
    title: "Portabilidad",
    description: "Derecho a transferir datos a otro servicio.",
    icon: ShuffleIcon,
  },
  {
    title: "Oposición",
    description: "Derecho a oponerse al procesamiento de sus datos.",
    icon: HandIcon,
  },
  {
    title: "Limitación",
    description: "Derecho a restringir el uso de sus datos.",
    icon: MinusCircleIcon,
  },
];

const cookieTypes = [
  {
    title: "Cookies esenciales:",
    description:
      "Necesarias para el funcionamiento básico de la plataforma.",
  },
  {
    title: "Cookies analíticas:",
    description:
      "Nos ayudan a entender cómo interactúan los usuarios con nuestra plataforma.",
  },
  {
    title: "Cookies funcionales:",
    description: "Permiten recordar sus preferencias y opciones.",
  },
  {
    title: "Cookies de terceros:",
    description:
      "Colocadas por servicios externos que utilizamos, como Google Analytics.",
  },
];

function IconContainer({ children }: { children: ReactNode }) {
  return (
    <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-muted text-primary">
      {children}
    </span>
  );
}

function DatabaseIcon() {
  return (
    <svg
      aria-hidden="true"
      className="h-5 w-5"
      fill="none"
      viewBox="0 0 24 24"
    >
      <ellipse cx="12" cy="5" rx="7" ry="3" stroke="currentColor" strokeWidth="1.6" />
      <path
        d="M5 5v6c0 1.7 3.1 3 7 3s7-1.3 7-3V5"
        stroke="currentColor"
        strokeWidth="1.6"
      />
      <path
        d="M5 11v6c0 1.7 3.1 3 7 3s7-1.3 7-3v-6"
        stroke="currentColor"
        strokeWidth="1.6"
      />
    </svg>
  );
}

function KeyIcon() {
  return (
    <svg
      aria-hidden="true"
      className="h-5 w-5"
      fill="none"
      viewBox="0 0 24 24"
    >
      <circle cx="8" cy="15" r="4" stroke="currentColor" strokeWidth="1.6" />
      <path
        d="M12 15h9m-4 0v-3m-3 3v-2"
        stroke="currentColor"
        strokeLinecap="round"
        strokeWidth="1.6"
      />
    </svg>
  );
}

function RefreshIcon() {
  return (
    <svg
      aria-hidden="true"
      className="h-5 w-5"
      fill="none"
      viewBox="0 0 24 24"
    >
      <path
        d="M20 12a8 8 0 1 1-2.3-5.7"
        stroke="currentColor"
        strokeLinecap="round"
        strokeWidth="1.6"
      />
      <path
        d="M20 4v5h-5"
        stroke="currentColor"
        strokeLinecap="round"
        strokeWidth="1.6"
      />
    </svg>
  );
}

function ArchiveIcon() {
  return (
    <svg
      aria-hidden="true"
      className="h-5 w-5"
      fill="none"
      viewBox="0 0 24 24"
    >
      <rect
        x="4"
        y="4"
        width="16"
        height="4"
        rx="1"
        stroke="currentColor"
        strokeWidth="1.6"
      />
      <rect
        x="4"
        y="8"
        width="16"
        height="12"
        rx="2"
        stroke="currentColor"
        strokeWidth="1.6"
      />
      <path
        d="M10 12h4"
        stroke="currentColor"
        strokeLinecap="round"
        strokeWidth="1.6"
      />
    </svg>
  );
}

function EyeIcon() {
  return (
    <svg
      aria-hidden="true"
      className="h-5 w-5"
      fill="none"
      viewBox="0 0 24 24"
    >
      <path
        d="M2 12s4-6 10-6 10 6 10 6-4 6-10 6-10-6-10-6z"
        stroke="currentColor"
        strokeWidth="1.6"
      />
      <circle cx="12" cy="12" r="3" stroke="currentColor" strokeWidth="1.6" />
    </svg>
  );
}

function PencilIcon() {
  return (
    <svg
      aria-hidden="true"
      className="h-5 w-5"
      fill="none"
      viewBox="0 0 24 24"
    >
      <path
        d="M4 20l4.5-1 9-9-3.5-3.5-9 9L4 20z"
        stroke="currentColor"
        strokeWidth="1.6"
      />
      <path
        d="M14 6l3.5 3.5"
        stroke="currentColor"
        strokeLinecap="round"
        strokeWidth="1.6"
      />
    </svg>
  );
}

function XCircleIcon() {
  return (
    <svg
      aria-hidden="true"
      className="h-5 w-5"
      fill="none"
      viewBox="0 0 24 24"
    >
      <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.6" />
      <path
        d="M9 9l6 6m0-6l-6 6"
        stroke="currentColor"
        strokeLinecap="round"
        strokeWidth="1.6"
      />
    </svg>
  );
}

function ShuffleIcon() {
  return (
    <svg
      aria-hidden="true"
      className="h-5 w-5"
      fill="none"
      viewBox="0 0 24 24"
    >
      <path
        d="M3 7h4l10 10h4"
        stroke="currentColor"
        strokeLinecap="round"
        strokeWidth="1.6"
      />
      <path
        d="M3 17h4l4-4"
        stroke="currentColor"
        strokeLinecap="round"
        strokeWidth="1.6"
      />
      <path
        d="M17 7h4v4"
        stroke="currentColor"
        strokeLinecap="round"
        strokeWidth="1.6"
      />
    </svg>
  );
}

function HandIcon() {
  return (
    <svg
      aria-hidden="true"
      className="h-5 w-5"
      fill="none"
      viewBox="0 0 24 24"
    >
      <path
        d="M7 11V6a1 1 0 0 1 2 0v5"
        stroke="currentColor"
        strokeLinecap="round"
        strokeWidth="1.6"
      />
      <path
        d="M11 11V5a1 1 0 0 1 2 0v6"
        stroke="currentColor"
        strokeLinecap="round"
        strokeWidth="1.6"
      />
      <path
        d="M15 11V7a1 1 0 0 1 2 0v8"
        stroke="currentColor"
        strokeLinecap="round"
        strokeWidth="1.6"
      />
      <path
        d="M7 11v4a4 4 0 0 0 4 4h3a4 4 0 0 0 4-4V13"
        stroke="currentColor"
        strokeLinecap="round"
        strokeWidth="1.6"
      />
    </svg>
  );
}

function MinusCircleIcon() {
  return (
    <svg
      aria-hidden="true"
      className="h-5 w-5"
      fill="none"
      viewBox="0 0 24 24"
    >
      <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.6" />
      <path
        d="M8 12h8"
        stroke="currentColor"
        strokeLinecap="round"
        strokeWidth="1.6"
      />
    </svg>
  );
}

export default function PrivacyPage() {
  return (
    <div className="bg-background text-foreground">
      <SiteHeader />

      <main className="mx-auto flex max-w-5xl flex-col gap-12 px-6 pb-24 pt-10">
        <nav className="flex items-center gap-2 text-xs text-muted-foreground">
          <a
            className="transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:ring-offset-background"
            href="/"
          >
            Inicio
          </a>
          <span>/</span>
          <span className="text-primary">Privacidad</span>
        </nav>

        <section className="space-y-3">
          <h1 className="text-3xl font-semibold text-primary">
            Política de Privacidad y Términos de Uso
          </h1>
          <p className="text-sm text-muted-foreground">
            Última actualización: 16 de enero del 2026
          </p>
        </section>

        <section className="space-y-4">
          <h2 className="text-xl font-semibold text-primary">
            1. Información que recopilamos
          </h2>
          <p className="text-sm text-muted-foreground">
            En Portal ALFA recopilamos y protegemos la información que los
            usuarios nos brindan al reportar incidencias y utilizar nuestros
            servicios. La información puede incluir:
          </p>
          <div className="grid gap-4 md:grid-cols-2">
            {privacyHighlights.map((item) => (
              <div key={item.title} className="flex gap-3">
                <span className="mt-2 size-2 shrink-0 rounded-full bg-primary" />
                <div>
                  <p className="text-sm font-semibold text-primary">
                    {item.title}
                  </p>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {item.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="space-y-4">
          <h2 className="text-xl font-semibold text-primary">
            2. Finalidad de la recopilación de datos
          </h2>
          <p className="text-sm text-muted-foreground">
            Los datos recopilados se utilizan para:
          </p>
          <ul className="space-y-2 text-sm text-muted-foreground">
            {dataPurposes.map((purpose) => (
              <li key={purpose} className="flex items-start gap-2">
                <span className="mt-2 size-2 shrink-0 rounded-full bg-primary" />
                <span>{purpose}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className="space-y-4">
          <h2 className="text-xl font-semibold text-primary">
            3. Seguridad de los datos
          </h2>
          <p className="text-sm text-muted-foreground">
            Implementamos medidas técnicas y organizativas para proteger los
            datos personales contra accesos no autorizados, alteraciones,
            divulgación o destrucción.
          </p>
          <div className="grid gap-4 md:grid-cols-2">
            {securityCards.map((card) => (
              <div
                key={card.title}
                className="rounded-lg border border-border bg-card p-4"
              >
                <div className="flex items-start gap-3">
                  <IconContainer>
                    <card.icon />
                  </IconContainer>
                  <div>
                    <p className="text-sm font-semibold text-primary">
                      {card.title}
                    </p>
                    <p className="mt-2 text-sm text-muted-foreground">
                      {card.description}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="space-y-4">
          <h2 className="text-xl font-semibold text-primary">
            4. Sus derechos
          </h2>
          <p className="text-sm text-muted-foreground">
            Como usuario de Portal ALFA, tiene los siguientes derechos sobre sus
            datos personales:
          </p>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {userRights.map((right) => (
              <div
                key={right.title}
                className="rounded-lg border border-border bg-card px-4 py-5 text-center"
              >
                <div className="mx-auto flex size-9 items-center justify-center rounded-full bg-muted text-primary">
                  <right.icon />
                </div>
                <p className="mt-3 text-sm font-semibold text-secondary-foreground">
                  {right.title}
                </p>
                <p className="mt-2 text-sm text-secondary-foreground">
                  {right.description}
                </p>
              </div>
            ))}
          </div>
          <p className="text-sm text-muted-foreground">
            Para ejercer cualquiera de estos derechos, puede ponerse en contacto
            con nosotros a través del correo electrónico{" "}
            <a
              className="font-semibold text-muted-foreground"
              href="mailto:privacidad@portalalfa.org"
            >
              privacidad@portalalfa.org
            </a>
            {" "}o mediante el formulario de contacto disponible en nuestra
            plataforma.
          </p>
        </section>

        <section className="space-y-4">
          <h2 className="text-xl font-semibold text-primary">
            5. Cookies y tecnologías similares
          </h2>
          <p className="text-sm text-muted-foreground">
            Utilizamos cookies y tecnologías similares para mejorar su
            experiencia en nuestra plataforma, analizar el tráfico y
            personalizar el contenido. Puede gestionar sus preferencias de
            cookies a través de la configuración de su navegador.
          </p>
          <div className="rounded-lg border border-border bg-card p-6">
            <p className="text-sm font-semibold text-secondary-foreground">
              Tipos de cookies que utilizamos:
            </p>
            <div className="mt-4 space-y-4">
              {cookieTypes.map((cookie) => (
                <div key={cookie.title}>
                  <p className="text-sm font-semibold text-muted-foreground">
                    {cookie.title}
                  </p>
                  <p className="mt-1 text-sm text-foreground">
                    {cookie.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="space-y-4">
          <h2 className="text-xl font-semibold text-primary">
            6. Cambios en la política de privacidad
          </h2>
          <p className="text-sm text-muted-foreground">
            Podemos actualizar nuestra política de privacidad periódicamente para
            reflejar cambios en nuestras prácticas de información o por otros
            motivos operativos, legales o regulatorios. Le notificaremos
            cualquier cambio significativo mediante un aviso visible en nuestra
            plataforma o por correo electrónico.
          </p>
          <p className="text-sm text-muted-foreground">
            Es su responsabilidad revisar periódicamente nuestra política de
            privacidad para estar informado sobre cómo protegemos su
            información.
          </p>
        </section>

        <section className="space-y-6">
          <div>
            <h2 className="text-xl font-semibold text-primary">7. Contacto</h2>
            <p className="mt-2 text-sm text-muted-foreground">
              Si tiene preguntas, comentarios o inquietudes sobre nuestra
              política de privacidad o sobre cómo manejamos sus datos
              personales, no dude en ponerse en contacto con nuestro Delegado de
              Protección de Datos:
            </p>
          </div>

          <div className="rounded-lg border border-border bg-card p-6">
            <div className="flex flex-col gap-4 md:flex-row md:items-center">
              <div className="flex h-28 w-28 items-center justify-center rounded-full bg-muted text-lg font-semibold text-primary">
                MS
              </div>
              <div className="space-y-1 text-sm">
                <p className="font-semibold text-secondary-foreground">
                  María Sánchez
                </p>
                <p className="text-muted-foreground">
                  Delegada de Protección de Datos
                </p>
                <p className="text-muted-foreground">dpo@portalalfa.org</p>
                <p className="text-muted-foreground">+34 91 234 56 78</p>
              </div>
            </div>
          </div>

          <div className="space-y-4 text-center">
            <p className="text-base font-semibold text-primary">
              ¿Ha detectado algún problema con nuestra política de privacidad o
              quiere reportar una incidencia?
            </p>
            <a
              className="inline-flex rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:ring-offset-background"
              href="/reportar"
            >
              Reportar Incidencia
            </a>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
