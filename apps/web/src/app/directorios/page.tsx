import SiteFooter from "../../components/site-footer";
import SiteHeader from "../../components/site-header";
const imgShelter = "/assets/figma/asset-8f0a8435-6a58-426f-a8cb-0461ffa9245c.png";
const imgClinic = "/assets/figma/asset-db597e39-acfb-4e2f-9f0a-3e8a43e1a29d.png";
const imgRefuge = "/assets/figma/asset-e3e39dbb-7190-4331-8040-e5efe51881c6.png";

const directorySections = [
  {
    title: "Albergues",
    description:
      "Espacios temporales donde se brinda refugio, alimentación y cuidados básicos a animales rescatados mientras se busca una solución permanente.",
    image: imgShelter,
    features: ["Refugio temporal", "Cuidados básicos", "Programas de rehabilitación"],
    href: "/directorios/albergues",
  },
  {
    title: "Clínicas Veterinarias",
    description:
      "Centros médicos especializados en la atención de animales donde se ofrecen servicios de diagnóstico, tratamiento y prevención de enfermedades.",
    image: imgClinic,
    features: ["Atención de emergencias", "Servicios médicos especializados", "Programas de esterilización"],
    href: "/directorios/clinicas",
  },
  {
    title: "Refugios y Casas de Adopción",
    description:
      "Organizaciones dedicadas al rescate y rehabilitación de animales con el objetivo de encontrarles un hogar permanente.",
    image: imgRefuge,
    features: ["Adopciones responsables", "Seguimiento post-adopción", "Programas educativos"],
    href: "/directorios/refugios",
  },
];


function CheckItem({ text }: { text: string }) {
  return (
    <li className="flex items-center gap-2 text-sm text-muted-foreground">
      <span className="flex h-4 w-4 items-center justify-center rounded-full bg-success text-white">
        <svg
          aria-hidden="true"
          className="h-3 w-3"
          fill="none"
          viewBox="0 0 24 24"
        >
          <path
            d="M5 12l4 4L19 7"
            stroke="currentColor"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="2"
          />
        </svg>
      </span>
      {text}
    </li>
  );
}

export default function DirectoriosPage() {
  return (
    <div className="bg-background text-foreground">
      <SiteHeader />
      <main className="mx-auto max-w-6xl px-6 pb-20 pt-12">
        <section className="text-center">
          <h1 className="text-3xl font-semibold text-primary">Directorios</h1>
          <p className="mx-auto mt-3 max-w-3xl text-sm text-muted-foreground">
            Encuentra información de contacto y servicios de diferentes
            instituciones que pueden ayudarte con el cuidado y protección de
            animales en situación de vulnerabilidad.
          </p>
        </section>

        <section className="mt-10 grid gap-6 md:grid-cols-3">
          {directorySections.map((section) => (
            <article
              key={section.title}
              className="flex h-full flex-col rounded-lg border border-border bg-white p-6"
            >
              <div className="overflow-hidden rounded-lg">
                <img
                  alt={section.title}
                  className="h-40 w-full object-cover"
                  src={section.image}
                />
              </div>
              <div className="mt-4 flex flex-col gap-3">
                <h2 className="text-lg font-semibold text-primary">
                  {section.title}
                </h2>
                <p className="text-sm text-muted-foreground">
                  {section.description}
                </p>
                <ul className="mt-2 space-y-2">
                  {section.features.map((feature) => (
                    <CheckItem key={feature} text={feature} />
                  ))}
                </ul>
              </div>
              <a
                className="mt-6 rounded-md bg-primary px-4 py-2 text-center text-sm font-medium text-primary-foreground transition-colors hover:bg-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                href={section.href}
              >
                Ver directorio
              </a>
            </article>
          ))}
        </section>

        <section className="mt-16 text-center">
          <h2 className="text-2xl font-semibold text-primary">
            ¿Conoces alguna institución que debería estar en nuestros directorios?
          </h2>
          <p className="mx-auto mt-3 max-w-2xl text-sm text-muted-foreground">
            Ayúdanos a ampliar nuestra red de apoyo para animales en situación de
            vulnerabilidad. Si conoces alguna institución que no aparece en
            nuestros directorios, puedes recomendarla para que sea incluida.
          </p>
          <button className="mt-6 rounded-md bg-muted px-4 py-2 text-sm font-medium text-primary transition-colors hover:bg-secondary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:ring-offset-background">
            Recomendar institución
          </button>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
