import SiteFooter from "../../components/site-footer";
import SiteHeader from "../../components/site-header";

const faqs = [
  {
    section: "Sobre reportes de incidencias",
    items: [
      {
        question: "¿Cómo puedo reportar una incidencia de maltrato animal?",
        answer:
          "Conservamos sus datos personales durante el tiempo necesario para cumplir con los fines para los que fueron recopilados, a menos que se requiera o permita un período de retención más largo por ley.",
      },
      {
        question: "¿Qué tipo de incidencias puedo reportar en el portal?",
      },
      {
        question: "¿Es necesario proporcionar evidencias fotográficas?",
      },
      {
        question: "¿Qué sucede después de enviar mi reporte?",
      },
    ],
  },
  {
    section: "Sobre el uso del portal",
    items: [
      {
        question: "¿Cómo puedo consultar los directorios de servicios para animales?",
        answer:
          "Puedes acceder a los directorios desde el menú principal, haciendo clic en \"Directorios\". Allí encontrarás listados de albergues, clínicas veterinarias, refugios y casas de adopción. Cada entidad cuenta con información detallada como dirección, horarios, servicios y datos de contacto.",
      },
      {
        question: "¿Puedo dar seguimiento a las incidencias que he reportado?",
      },
      {
        question: "¿El portal ALFA está disponible como aplicación móvil?",
      },
    ],
  },
  {
    section: "Privacidad y datos personales",
    items: [
      {
        question:
          "¿Cómo se protegen mis datos personales al reportar incidencias?",
      },
      {
        question:
          "¿Mi identidad será revelada al denunciar un caso de maltrato animal?",
      },
      {
        question: "¿Qué uso se da a las fotografías subidas como evidencia?",
      },
    ],
  },
];

export default function FaqPage() {
  return (
    <div className="bg-background text-foreground">
      <SiteHeader />

      <main className="mx-auto flex max-w-6xl flex-col gap-10 px-6 pb-24 pt-10">
        <nav className="flex items-center gap-2 text-xs text-muted-foreground">
          <a
            className="transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:ring-offset-background"
            href="/"
          >
            Inicio
          </a>
          <span>/</span>
          <span className="text-primary">Preguntas frecuentes</span>
        </nav>

        <section className="space-y-3">
          <h1 className="text-3xl font-semibold text-primary">
            Preguntas Frecuentes
          </h1>
          <p className="text-sm text-muted-foreground">
            Encuentra respuestas a las dudas más comunes sobre el Portal ALFA y
            el proceso de reportes de incidencias.
          </p>
        </section>

        <section className="grid gap-8 lg:grid-cols-[1fr_280px]">
          <div className="space-y-10">
            {faqs.map((group) => (
              <div key={group.section} className="space-y-4">
                <h2 className="text-base font-semibold text-primary">
                  {group.section}
                </h2>
                <div className="space-y-4">
                  {group.items.map((item) => (
                    <article
                      key={item.question}
                      className={`rounded-lg border border-border bg-card px-6 py-4 ${
                        item.answer ? "space-y-3" : ""}
                      `}
                    >
                      <h3 className="text-sm font-semibold text-muted-foreground">
                        {item.question}
                      </h3>
                      {item.answer && (
                        <p className="text-sm text-foreground">
                          {item.answer}
                        </p>
                      )}
                    </article>
                  ))}
                </div>
              </div>
            ))}

            <div className="space-y-4 border-t border-border pt-8">
              <h2 className="text-base font-semibold text-primary">
                ¿No encuentras respuesta a tu pregunta?
              </h2>
              <p className="text-sm text-muted-foreground">
                Si no has encontrado respuesta a tu duda, puedes contactarnos
                directamente y te responderemos a la brevedad posible.
              </p>
              <form className="flex flex-col gap-4 rounded-lg border border-border bg-card p-5 md:flex-row md:items-end">
                <label className="flex flex-1 flex-col gap-2 text-sm text-muted-foreground">
                  Tu correo electrónico
                  <input
                    className="h-10 rounded-md border border-border bg-white px-3 text-sm text-primary placeholder:text-muted-foreground"
                    placeholder="Tu correo electrónico"
                    type="email"
                  />
                </label>
                <label className="flex flex-1 flex-col gap-2 text-sm text-muted-foreground">
                  Asunto
                  <input
                    className="h-10 rounded-md border border-border bg-white px-3 text-sm text-primary placeholder:text-muted-foreground"
                    placeholder="Asunto"
                    type="text"
                  />
                </label>
                <button
                  className="h-10 rounded-md bg-secondary px-4 text-sm font-medium text-primary transition-colors hover:bg-secondary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                  type="submit"
                >
                  Enviar consulta
                </button>
              </form>
            </div>
          </div>

          <aside className="h-fit rounded-lg border border-border bg-muted p-6 text-center">
            <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-full bg-primary text-primary-foreground">
              !
            </div>
            <h2 className="mt-4 text-sm font-semibold text-primary">
              ¿Necesitas reportar una incidencia?
            </h2>
            <p className="mt-3 text-sm text-foreground">
              Si has presenciado un caso de maltrato o abandono animal, repórtalo
              de inmediato para que podamos actuar.
            </p>
            <a
              className="mt-4 inline-flex rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:ring-offset-background"
              href="/reportar"
            >
              Reportar incidencia
            </a>
            <p className="mt-3 text-xs text-muted-foreground">
              Tu reporte puede salvar una vida animal
            </p>
          </aside>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
