const imgRectangle1 = "https://www.figma.com/api/mcp/asset/d38ed93f-122c-4a54-adbf-d884732b20e6";
const imgRectangle6 = "https://www.figma.com/api/mcp/asset/67f533eb-7cb4-4193-946c-ccb5c5e48e0a";
const imgRectangle7 = "https://www.figma.com/api/mcp/asset/b3939346-403e-49fa-bf83-89aea13c7ef8";
const imgRectangle8 = "https://www.figma.com/api/mcp/asset/7b129b36-6c36-4bab-82f1-c2153e57d778";
const imgCopiaDeDisenoSinTitulo21 =
  "https://www.figma.com/api/mcp/asset/57c5c815-cfbf-462a-ab44-87cc742ccee0";
const imgDoctorPets =
  "https://www.figma.com/api/mcp/asset/6fe64df9-96d1-4a68-bf53-48a9938e90ac";
const imgNotificationsRed =
  "https://www.figma.com/api/mcp/asset/95ccc13f-e71e-4403-a365-6127c2c3c740";
const imgManWithDogRescue =
  "https://www.figma.com/api/mcp/asset/bd978c7e-850e-4a15-b85a-731f121f9636";
const imgGroup = "https://www.figma.com/api/mcp/asset/409ef869-dbe8-4ab7-b6de-febfebf308b7";
const imgFacebook = "https://www.figma.com/api/mcp/asset/c6d9ea51-64f1-4fbc-961b-93f9fde59231";
const imgTwitter = "https://www.figma.com/api/mcp/asset/d568fa32-00de-482e-a426-8474748ba04e";
const imgInstagram =
  "https://www.figma.com/api/mcp/asset/4edb6167-b6ba-4d86-ac8f-ff8df13db1bf";
const imgPawLarge =
  "https://www.figma.com/api/mcp/asset/dc26018e-7c86-4ccc-abac-95cf0a8735dc";
const imgPath2 = "https://www.figma.com/api/mcp/asset/ab074ebd-74d5-4fdb-810f-e623e5ddc693";
const imgPath1 = "https://www.figma.com/api/mcp/asset/65ccd682-df9c-44d0-b1b5-35b4d807c533";
const imgEllipse3 =
  "https://www.figma.com/api/mcp/asset/87d57a58-c97d-45cd-8cb4-41c221a0c614";
const imgPawSmallLeft =
  "https://www.figma.com/api/mcp/asset/00447307-eb53-423b-9fad-7b2ec1728f06";
const imgPawSmallRight =
  "https://www.figma.com/api/mcp/asset/2c0ef2f0-508a-42ed-beae-78b238309d5f";
const imgArrowLeft = "https://www.figma.com/api/mcp/asset/e69afd14-4efe-44f7-80ee-6095f1703a85";
const imgArrowRight = "https://www.figma.com/api/mcp/asset/30323212-55de-4226-a17c-97d6d704d8ae";

const directoryCards = [
  {
    title: "Albergues y refugios",
    image: imgRectangle6,
    items: [
      "Protección y bienestar animal",
      "Apoyo con adopción y rescate",
      "Seguimiento post-adopción",
    ],
  },
  {
    title: "Clínicas veterinarias",
    image: imgRectangle7,
    items: [
      "Atención de emergencias",
      "Tratamientos especializados",
      "Vacunación y rehabilitación",
    ],
  },
  {
    title: "Albergues y refugios",
    image: imgRectangle8,
    items: [
      "Protección y bienestar animal",
      "Apoyo con adopción",
      "Seguimiento post-adopción",
    ],
  },
];

const steps = [
  {
    title: "Reporta la incidencia",
    description:
      "Completa el formulario con información sobre el tipo de incidencia, ubicación y evidencia fotográfica si es posible.",
    image: imgManWithDogRescue,
  },
  {
    title: "Activamos la red de apoyo",
    description:
      "Tu reporte es analizado y enviado a las instituciones adecuadas según el tipo de incidencia y ubicación.",
    image: imgNotificationsRed,
  },
  {
    title: "Seguimiento del caso",
    description:
      "Recibe todas las actualizaciones sobre el progreso de la atención y el estado del animal reportado.",
    image: imgDoctorPets,
  },
];

export default function Home() {
  return (
    <div className="bg-background text-foreground">
      <header className="border-b border-border/40 bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="relative h-7 w-7">
              <img alt="Portal ALFA" className="h-full w-full" src={imgGroup} />
            </div>
            <span className="text-lg font-semibold text-primary">Portal ALFA</span>
          </div>
          <nav className="hidden items-center gap-8 text-sm font-medium text-muted-foreground md:flex">
            <a className="text-primary" href="#inicio">
              Inicio
            </a>
            <a href="#directorios">Directorios</a>
            <a href="#faq">Preguntas frecuentes</a>
            <a href="#privacidad">Privacidad</a>
          </nav>
          <a
            className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground"
            href="#reportar"
          >
            Reportar incidencia
          </a>
        </div>
      </header>

      <section
        id="inicio"
        className="relative overflow-hidden bg-muted"
      >
        <div className="absolute inset-0">
          <img
            alt="Perro en rescate"
            className="h-full w-full object-cover"
            src={imgRectangle1}
          />
          <div className="absolute inset-0 bg-black/40" />
        </div>
        <div className="relative mx-auto flex max-w-6xl flex-col gap-10 px-6 py-20 lg:flex-row lg:items-center">
          <div className="max-w-xl text-primary-foreground">
            <p className="text-sm font-medium uppercase tracking-[0.2em] text-accent">
              Portal ALFA
            </p>
            <h1 className="mt-4 text-3xl font-bold leading-tight tracking-tight sm:text-4xl">
              Reporta una incidencia y activa la atención
            </h1>
            <p className="mt-4 text-base text-primary-foreground/80">
              Portal ALFA conecta a ciudadanos con instituciones para reportar
              casos de maltrato animal y activar una red de apoyo inmediata. Tu
              reporte puede salvar una vida.
            </p>
            <div className="mt-6 flex flex-wrap gap-4">
              <a
                className="rounded-md bg-primary-foreground px-5 py-2 text-sm font-medium text-primary"
                href="#reportar"
              >
                Reportar incidencia
              </a>
              <a
                className="rounded-md border border-primary-foreground/50 px-5 py-2 text-sm font-medium text-primary-foreground"
                href="#directorios"
              >
                Directorios
              </a>
            </div>
          </div>
          <div className="hidden lg:block">
            <div className="relative h-[280px] w-[280px]">
              <img alt="Huella" className="h-full w-full" src={imgPawLarge} />
            </div>
          </div>
        </div>
      </section>

      <section className="relative bg-muted py-16">
        <div className="absolute left-0 top-0 hidden h-36 w-36 -translate-x-10 -translate-y-10 rotate-12 lg:block">
          <img alt="Decoración" className="h-full w-full" src={imgPath1} />
        </div>
        <div className="absolute right-0 top-10 hidden h-40 w-40 translate-x-10 rotate-12 lg:block">
          <img alt="Decoración" className="h-full w-full" src={imgPath2} />
        </div>
        <div className="mx-auto flex max-w-6xl flex-col gap-10 px-6 lg:flex-row lg:items-center">
          <div className="flex h-28 w-28 items-center justify-center rounded-full bg-primary/10">
            <img alt="Huella" className="h-20 w-20" src={imgPawLarge} />
          </div>
          <div className="max-w-3xl">
            <h2 className="text-2xl font-semibold text-primary">¿Qué es ALFA?</h2>
            <p className="mt-4 text-base text-primary/80">
              ALFA es una plataforma digital que permite reportar incidencias de
              maltrato animal y coordinar la atención inmediata mediante una red
              de instituciones y ciudadanos comprometidos. Conectamos a quienes
              reportan con las autoridades competentes, veterinarios, albergues
              y organizaciones protectoras para garantizar una respuesta
              efectiva y oportuna.
            </p>
          </div>
        </div>
      </section>

      <section className="relative bg-muted pb-20">
        <div className="mx-auto max-w-6xl px-6">
          <div className="rounded-xl bg-primary px-6 py-12 text-center text-primary-foreground">
            <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">
              ¿Cómo funciona?
            </h2>
            <div className="mt-10 grid gap-6 md:grid-cols-3">
              {steps.map((step, index) => (
                <div
                  key={step.title}
                  className="flex h-full flex-col items-center rounded-lg border border-border bg-white px-6 py-8 text-primary"
                >
                  <div className="relative flex h-12 w-12 items-center justify-center">
                    <img alt="Paso" className="h-full w-full" src={imgEllipse3} />
                    <span className="absolute text-lg font-semibold text-muted-foreground">
                      {index + 1}
                    </span>
                  </div>
                  <h3 className="mt-6 text-lg font-semibold text-primary">
                    {step.title}
                  </h3>
                  <p className="mt-3 text-sm text-primary/80">
                    {step.description}
                  </p>
                  <div className="mt-6 h-52 w-full">
                    <img
                      alt={step.title}
                      className="mx-auto max-h-full w-auto object-contain"
                      src={step.image}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div className="absolute bottom-16 right-12 hidden h-32 w-32 lg:block">
            <img
              alt="Gato"
              className="h-full w-full object-contain"
              src={imgCopiaDeDisenoSinTitulo21}
            />
          </div>
        </div>
      </section>

      <section id="directorios" className="bg-background py-20">
        <div className="mx-auto max-w-6xl px-6">
          <div className="text-center">
            <h2 className="text-2xl font-semibold text-primary">
              ¿Con quiénes trabajamos?
            </h2>
            <p className="mt-2 text-sm text-muted-foreground">
              Trabajamos en colaboración con una amplia red de organizaciones
              comprometidas con el bienestar animal.
            </p>
          </div>
          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {directoryCards.map((card) => (
              <article
                key={card.title + card.image}
                className="overflow-hidden rounded-lg border border-border bg-white shadow-sm"
              >
                <div className="h-40 w-full">
                  <img
                    alt={card.title}
                    className="h-full w-full object-cover"
                    src={card.image}
                  />
                </div>
                <div className="space-y-4 px-5 py-6">
                  <h3 className="text-lg font-semibold text-primary">
                    {card.title}
                  </h3>
                  <ul className="space-y-2 text-sm text-muted-foreground">
                    {card.items.map((item) => (
                      <li key={item} className="flex items-center gap-2">
                        <span className="h-2 w-2 rounded-full bg-primary" />
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              </article>
            ))}
          </div>
          <div className="mt-10 text-center">
            <a
              className="inline-flex rounded-md border border-border bg-muted px-4 py-2 text-sm font-medium text-primary"
              href="#directorios"
            >
              Ver directorio completo
            </a>
          </div>
        </div>
      </section>

      <section className="relative bg-background pb-24">
        <div className="absolute left-6 top-10 hidden h-20 w-20 rotate-[-15deg] lg:block">
          <img alt="Decoración" className="h-full w-full" src={imgPawSmallLeft} />
        </div>
        <div className="absolute right-6 top-10 hidden h-20 w-20 rotate-[15deg] lg:block">
          <img
            alt="Decoración"
            className="h-full w-full"
            src={imgPawSmallRight}
          />
        </div>
        <div className="mx-auto max-w-6xl px-6">
          <h2 className="text-center text-xl font-semibold text-primary">
            Instituciones involucradas
          </h2>
          <div className="mt-8 flex items-center justify-center gap-4">
            <button
              aria-label="Anterior"
              className="flex h-8 w-8 items-center justify-center rounded-full border border-border bg-white text-primary/60"
            >
              <img alt="Anterior" className="h-4 w-4" src={imgArrowLeft} />
            </button>
            <div className="flex gap-3 overflow-x-auto px-2">
              {[1, 2, 3, 4, 5].map((item) => (
                <div
                  key={item}
                  className="flex h-20 w-20 items-center justify-center rounded-lg border border-border bg-white text-lg font-semibold text-primary"
                >
                  {item}
                </div>
              ))}
            </div>
            <button
              aria-label="Siguiente"
              className="flex h-8 w-8 items-center justify-center rounded-full border border-border bg-white text-primary"
            >
              <img alt="Siguiente" className="h-4 w-4" src={imgArrowRight} />
            </button>
          </div>
        </div>
      </section>

      <section id="reportar" className="bg-primary py-16 text-primary-foreground">
        <div className="mx-auto flex max-w-6xl flex-col items-center gap-6 px-6 text-center">
          <h2 className="text-2xl font-semibold">
            ¿Has presenciado un caso de maltrato animal?
          </h2>
          <p className="max-w-2xl text-sm text-primary-foreground/80">
            Tu reporte ayuda a movilizar la atención de autoridades, refugios y
            clínicas veterinarias. Actúa ahora.
          </p>
          <a
            className="rounded-md bg-primary-foreground px-5 py-2 text-sm font-medium text-primary"
            href="#reportar"
          >
            Reportar una incidencia
          </a>
        </div>
      </section>

      <footer className="bg-muted py-14" id="faq">
        <div className="mx-auto grid max-w-6xl gap-10 px-6 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <img alt="Portal ALFA" className="h-7 w-7" src={imgGroup} />
              <span className="text-lg font-semibold text-primary">
                Portal ALFA
              </span>
            </div>
            <p className="text-xs text-muted-foreground">
              Plataforma digital para reportar incidencias y coordinar apoyo
              mediante una red de instituciones y ciudadanos comprometidos con
              el bienestar animal.
            </p>
            <div className="flex items-center gap-3">
              <a className="h-6 w-6" href="#">
                <img alt="Facebook" className="h-full w-full" src={imgFacebook} />
              </a>
              <a className="h-6 w-6" href="#">
                <img alt="Twitter" className="h-full w-full" src={imgTwitter} />
              </a>
              <a className="h-6 w-6" href="#">
                <img alt="Instagram" className="h-full w-full" src={imgInstagram} />
              </a>
            </div>
          </div>
          <div className="space-y-3 text-xs text-muted-foreground">
            <p className="text-sm font-semibold text-sidebar-foreground">
              Enlaces principales
            </p>
            <p>Inicio</p>
            <p>Reportar incidencia</p>
            <p>Directorios</p>
            <p>Preguntas frecuentes</p>
          </div>
          <div className="space-y-3 text-xs text-muted-foreground">
            <p className="text-sm font-semibold text-sidebar-foreground">
              Directorios
            </p>
            <p>Albergues</p>
            <p>Clínicas veterinarias</p>
            <p>Refugios y casas de adopción</p>
          </div>
          <div className="space-y-3 text-xs text-muted-foreground">
            <p className="text-sm font-semibold text-sidebar-foreground" id="privacidad">
              Legal
            </p>
            <p>Política de privacidad</p>
            <p>Términos y condiciones</p>
            <p className="pt-4 text-sm font-semibold text-sidebar-foreground">
              Contacto
            </p>
            <p>contacto@portalalfa.org</p>
            <p>+34 91 123 45 67</p>
          </div>
        </div>
        <div className="mx-auto mt-10 flex max-w-6xl flex-col gap-2 px-6 text-xs text-muted-foreground md:flex-row md:items-center md:justify-between">
          <p>© 2023 Portal ALFA. Todos los derechos reservados.</p>
          <p>Desarrollado por Fundación LASO</p>
        </div>
      </footer>
    </div>
  );
}
