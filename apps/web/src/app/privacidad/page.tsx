import SiteFooter from "../../components/site-footer";
import SiteHeader from "../../components/site-header";
import { getSiteContent } from "../../lib/public-site";

type PrivacyPayload = {
  intro: string;
  highlights: Array<{ title: string; description: string }>;
  purposes: string[];
  securityCards: Array<{ title: string; description: string }>;
  rights: Array<{ title: string; description: string }>;
  cookieTypes: Array<{ title: string; description: string }>;
};

export default async function PrivacyPage() {
  const content = await getSiteContent<PrivacyPayload>("privacy");

  return (
    <div className="bg-background text-foreground">
      <SiteHeader />

      <main className="mx-auto max-w-6xl px-6 pb-24 pt-10">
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

        <section className="mt-6 rounded-[34px] border border-border bg-card p-8 shadow-sm">
          <p className="text-sm font-semibold uppercase tracking-[0.28em] text-muted-foreground">
            Privacidad y uso de datos
          </p>
          <h1 className="mt-4 text-4xl font-semibold text-primary">
            Política de Privacidad y Términos de Uso
          </h1>
          <p className="mt-5 max-w-4xl text-sm leading-7 text-muted-foreground">
            {content.payload.intro}
          </p>
        </section>

        <section className="mt-10 grid gap-6 lg:grid-cols-3">
          {content.payload.highlights.map((item) => (
            <article
              key={item.title}
              className="rounded-[28px] border border-border bg-white p-6 shadow-sm"
            >
              <h2 className="text-lg font-semibold text-primary">{item.title}</h2>
              <p className="mt-3 text-sm leading-6 text-muted-foreground">
                {item.description}
              </p>
            </article>
          ))}
        </section>

        <section className="mt-10 grid gap-6 lg:grid-cols-[1fr_1fr]">
          <article className="rounded-[30px] border border-border bg-card p-6 shadow-sm">
            <h2 className="text-xl font-semibold text-primary">Finalidades del tratamiento</h2>
            <ul className="mt-5 space-y-3">
              {content.payload.purposes.map((purpose) => (
                <li
                  key={purpose}
                  className="rounded-2xl bg-muted px-4 py-3 text-sm leading-6 text-muted-foreground"
                >
                  {purpose}
                </li>
              ))}
            </ul>
          </article>

          <article className="rounded-[30px] border border-border bg-card p-6 shadow-sm">
            <h2 className="text-xl font-semibold text-primary">Seguridad y resguardo</h2>
            <div className="mt-5 grid gap-4">
              {content.payload.securityCards.map((card) => (
                <div
                  key={card.title}
                  className="rounded-2xl border border-border bg-white px-4 py-4"
                >
                  <p className="text-sm font-semibold text-primary">{card.title}</p>
                  <p className="mt-2 text-sm leading-6 text-muted-foreground">
                    {card.description}
                  </p>
                </div>
              ))}
            </div>
          </article>
        </section>

        <section className="mt-10 grid gap-6 lg:grid-cols-[1fr_1fr]">
          <article className="rounded-[30px] border border-border bg-card p-6 shadow-sm">
            <h2 className="text-xl font-semibold text-primary">Derechos del usuario</h2>
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              {content.payload.rights.map((right) => (
                <div
                  key={right.title}
                  className="rounded-2xl border border-border bg-white px-4 py-4"
                >
                  <p className="text-sm font-semibold text-primary">{right.title}</p>
                  <p className="mt-2 text-sm leading-6 text-muted-foreground">
                    {right.description}
                  </p>
                </div>
              ))}
            </div>
          </article>

          <article className="rounded-[30px] border border-border bg-card p-6 shadow-sm">
            <h2 className="text-xl font-semibold text-primary">Uso de cookies</h2>
            <div className="mt-5 grid gap-4">
              {content.payload.cookieTypes.map((item) => (
                <div
                  key={item.title}
                  className="rounded-2xl border border-border bg-white px-4 py-4"
                >
                  <p className="text-sm font-semibold text-primary">{item.title}</p>
                  <p className="mt-2 text-sm leading-6 text-muted-foreground">
                    {item.description}
                  </p>
                </div>
              ))}
            </div>
          </article>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
