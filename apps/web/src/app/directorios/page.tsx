import SiteFooter from "../../components/site-footer";
import SiteHeader from "../../components/site-header";
import { getDirectoryCategories, getSiteContent } from "../../lib/public-site";

type DirectoriesPayload = {
  intro: string;
  recommendationTitle: string;
  recommendationDescription: string;
};

export default async function DirectoriosPage() {
  const [content, categories] = await Promise.all([
    getSiteContent<DirectoriesPayload>("directories"),
    getDirectoryCategories(),
  ]);

  return (
    <div className="bg-background text-foreground">
      <SiteHeader />
      <main className="mx-auto max-w-6xl px-6 pb-20 pt-12">
        <section className="rounded-[34px] border border-border bg-card p-8 text-center shadow-sm">
          <p className="text-sm font-semibold uppercase tracking-[0.28em] text-muted-foreground">
            Directorio operativo
          </p>
          <h1 className="mt-4 text-4xl font-semibold text-primary">Directorios</h1>
          <p className="mx-auto mt-4 max-w-3xl text-sm leading-7 text-muted-foreground">
            {content.payload.intro}
          </p>
        </section>

        <section className="mt-10 grid gap-6 md:grid-cols-3">
          {categories.map((category) => (
            <article
              key={category.slug}
              className="flex h-full flex-col overflow-hidden rounded-[30px] border border-border bg-white shadow-sm"
            >
              <img
                alt={category.name}
                className="h-48 w-full object-cover"
                src={category.image ?? "/assets/figma/asset-e3e39dbb-7190-4331-8040-e5efe51881c6.png"}
              />
              <div className="flex flex-1 flex-col p-6">
                <h2 className="text-xl font-semibold text-primary">{category.name}</h2>
                <p className="mt-3 text-sm leading-6 text-muted-foreground">
                  {category.description}
                </p>
                <div className="mt-6 flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">
                    {category.entry_count} instituciones
                  </span>
                  <a
                    className="rounded-full bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground transition hover:bg-primary-hover"
                    href={`/directorios/${category.slug}`}
                  >
                    Ver directorio
                  </a>
                </div>
              </div>
            </article>
          ))}
        </section>

        <section className="mt-16 rounded-[34px] border border-border bg-card p-8 text-center shadow-sm">
          <h2 className="text-2xl font-semibold text-primary">
            {content.payload.recommendationTitle}
          </h2>
          <p className="mx-auto mt-3 max-w-2xl text-sm leading-7 text-muted-foreground">
            {content.payload.recommendationDescription}
          </p>
          <a
            className="mt-6 inline-flex rounded-full bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground transition hover:bg-primary-hover"
            href="/reportar"
          >
            Recomendar institución
          </a>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
