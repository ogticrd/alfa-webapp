import SiteFooter from "../../components/site-footer";
import SiteHeader from "../../components/site-header";
import { getSiteContent } from "../../lib/public-site";

type FaqPayload = {
  intro: string;
  groups: Array<{
    section: string;
    items: Array<{
      question: string;
      answer?: string;
    }>;
  }>;
  contactTitle: string;
  contactDescription: string;
};

export default async function FaqPage() {
  const content = await getSiteContent<FaqPayload>("faq");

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

        <section className="space-y-4">
          <p className="text-sm font-semibold uppercase tracking-[0.28em] text-muted-foreground">
            Centro de ayuda
          </p>
          <h1 className="text-4xl font-semibold text-primary">Preguntas frecuentes</h1>
          <p className="max-w-3xl text-sm leading-7 text-muted-foreground">
            {content.payload.intro}
          </p>
        </section>

        <section className="grid gap-8 lg:grid-cols-[1.25fr_0.75fr]">
          <div className="space-y-8">
            {content.payload.groups.map((group) => (
              <section key={group.section} className="space-y-4">
                <h2 className="text-xl font-semibold text-primary">{group.section}</h2>
                <div className="space-y-4">
                  {group.items.map((item) => (
                    <article
                      key={item.question}
                      className="rounded-[28px] border border-border bg-card px-6 py-5 shadow-sm"
                    >
                      <h3 className="text-base font-semibold text-primary">{item.question}</h3>
                      {item.answer ? (
                        <p className="mt-3 text-sm leading-6 text-muted-foreground">
                          {item.answer}
                        </p>
                      ) : null}
                    </article>
                  ))}
                </div>
              </section>
            ))}
          </div>

          <aside className="h-fit rounded-[30px] border border-border bg-card p-6 shadow-sm">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary text-primary-foreground">
              ?
            </div>
            <h2 className="mt-5 text-xl font-semibold text-primary">
              {content.payload.contactTitle}
            </h2>
            <p className="mt-3 text-sm leading-6 text-muted-foreground">
              {content.payload.contactDescription}
            </p>
            <a
              className="mt-6 inline-flex rounded-full bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground transition hover:bg-primary-hover"
              href="/reportar"
            >
              Reportar una incidencia
            </a>
          </aside>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
