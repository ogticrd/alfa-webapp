import SiteFooter from "../components/site-footer";
import SiteHeader from "../components/site-header";
import { getDirectoryCategories, getSiteContent } from "../lib/public-site";

const imgHero = "/assets/figma/asset-d38ed93f-122c-4a54-adbf-d884732b20e6.jpg";
const imgDoctorPets =
  "/assets/figma/asset-6fe64df9-96d1-4a68-bf53-48a9938e90ac.svg";
const imgNotifications =
  "/assets/figma/asset-95ccc13f-e71e-4403-a365-6127c2c3c740.svg";
const imgRescue =
  "/assets/figma/asset-bd978c7e-850e-4a15-b85a-731f121f9636.svg";
const imgPaw = "/assets/figma/asset-dc26018e-7c86-4ccc-abac-95cf0a8735dc.svg";

const stepIllustrations = [imgRescue, imgNotifications, imgDoctorPets];

type HomePayload = {
  heroTitle: string;
  heroDescription: string;
  heroPrimaryLabel: string;
  heroSecondaryLabel: string;
  aboutTitle: string;
  aboutBody: string;
  processTitle: string;
  steps: Array<{ title: string; description: string }>;
  directoryTitle: string;
  directoryDescription: string;
};

export default async function Home() {
  const [content, categories] = await Promise.all([
    getSiteContent<HomePayload>("home"),
    getDirectoryCategories(),
  ]);

  return (
    <div className="bg-background text-foreground">
      <SiteHeader />

      <section className="relative overflow-hidden bg-muted">
        <div className="absolute inset-0">
          <img alt="Rescate animal" className="h-full w-full object-cover" src={imgHero} />
          <div className="absolute inset-0 bg-gradient-to-r from-primary/90 via-primary/70 to-primary/30" />
        </div>

        <div className="relative mx-auto grid max-w-6xl gap-10 px-6 py-20 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
          <div className="max-w-2xl text-primary-foreground">
            <p className="text-sm font-semibold uppercase tracking-[0.28em] text-accent">
              Portal ALFA
            </p>
            <h1 className="mt-5 text-4xl font-semibold leading-tight tracking-tight sm:text-5xl">
              {content.payload.heroTitle}
            </h1>
            <p className="mt-5 max-w-xl text-base leading-7 text-primary-foreground/82">
              {content.payload.heroDescription}
            </p>
            <div className="mt-8 flex flex-wrap gap-4">
              <a
                className="rounded-full bg-primary-foreground px-6 py-3 text-sm font-semibold text-primary transition hover:bg-accent"
                href="/reportar"
              >
                {content.payload.heroPrimaryLabel}
              </a>
              <a
                className="rounded-full border border-primary-foreground/45 px-6 py-3 text-sm font-semibold text-primary-foreground transition hover:bg-primary-foreground/10"
                href="/directorios"
              >
                {content.payload.heroSecondaryLabel}
              </a>
            </div>
          </div>

          <div className="hidden justify-self-end lg:block">
            <div className="rounded-[36px] border border-white/15 bg-white/10 p-8 backdrop-blur">
              <div className="flex items-center gap-4">
                <div className="flex h-16 w-16 items-center justify-center rounded-full bg-white/15">
                  <img alt="Huella" className="h-10 w-10" src={imgPaw} />
                </div>
                <div>
                  <p className="text-sm font-semibold text-primary-foreground">
                    Atención coordinada
                  </p>
                  <p className="mt-1 text-sm text-primary-foreground/75">
                    Casos, evidencia, comunicación y seguimiento público.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <main className="mx-auto max-w-6xl px-6 pb-24 pt-16">
        <section className="grid gap-8 rounded-[34px] border border-border bg-card p-8 shadow-sm lg:grid-cols-[0.8fr_1.2fr]">
          <div className="flex h-20 w-20 items-center justify-center rounded-full bg-primary/10">
            <img alt="Huella decorativa" className="h-12 w-12" src={imgPaw} />
          </div>
          <div>
            <h2 className="text-3xl font-semibold text-primary">{content.payload.aboutTitle}</h2>
            <p className="mt-4 max-w-3xl text-sm leading-7 text-muted-foreground">
              {content.payload.aboutBody}
            </p>
          </div>
        </section>

        <section className="mt-16 rounded-[36px] bg-primary px-8 py-12 text-primary-foreground">
          <div className="max-w-3xl">
            <p className="text-sm font-semibold uppercase tracking-[0.28em] text-accent">
              Flujo operativo
            </p>
            <h2 className="mt-4 text-3xl font-semibold tracking-tight">
              {content.payload.processTitle}
            </h2>
          </div>
          <div className="mt-10 grid gap-6 lg:grid-cols-3">
            {content.payload.steps.map((step, index) => (
              <article
                key={step.title}
                className="flex h-full flex-col rounded-[28px] bg-white p-6 text-primary"
              >
                <span className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-muted text-sm font-semibold">
                  {index + 1}
                </span>
                <h3 className="mt-6 text-xl font-semibold">{step.title}</h3>
                <p className="mt-3 text-sm leading-6 text-primary/75">{step.description}</p>
                <div className="mt-6 flex-1">
                  <img
                    alt={step.title}
                    className="mx-auto max-h-52 w-auto object-contain"
                    src={stepIllustrations[index] ?? imgRescue}
                  />
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="mt-16">
          <div className="max-w-3xl">
            <p className="text-sm font-semibold uppercase tracking-[0.28em] text-muted-foreground">
              Red de apoyo
            </p>
            <h2 className="mt-4 text-3xl font-semibold text-primary">
              {content.payload.directoryTitle}
            </h2>
            <p className="mt-3 text-sm leading-7 text-muted-foreground">
              {content.payload.directoryDescription}
            </p>
          </div>
          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {categories.map((category) => (
              <article
                key={category.slug}
                className="overflow-hidden rounded-[30px] border border-border bg-white shadow-sm"
              >
                <img
                  alt={category.name}
                  className="h-48 w-full object-cover"
                  src={category.image ?? imgHero}
                />
                <div className="p-6">
                  <h3 className="text-xl font-semibold text-primary">{category.name}</h3>
                  <p className="mt-3 text-sm leading-6 text-muted-foreground">
                    {category.description}
                  </p>
                  <div className="mt-5 flex items-center justify-between">
                    <span className="text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">
                      {category.entry_count} fichas
                    </span>
                    <a
                      className="rounded-full bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground transition hover:bg-primary-hover"
                      href={`/directorios/${category.slug}`}
                    >
                      Ver más
                    </a>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
