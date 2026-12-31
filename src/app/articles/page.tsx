import type { Metadata } from "next";

import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { articleGroups } from "@/lib/articles";
import { articlesPage, siteConfig } from "@/lib/site";

export const metadata: Metadata = {
  title: articlesPage.title,
  description: articlesPage.description,
  alternates: { canonical: articlesPage.path },
  openGraph: {
    title: `${articlesPage.title} | Northvalley Intelligence`,
    description: articlesPage.description,
    url: `${siteConfig.url}${articlesPage.path}`,
  },
};

const dateFormat = new Intl.DateTimeFormat("en-US", {
  dateStyle: "long",
  timeZone: "UTC",
});

export default function ArticlesPage() {
  return (
    <>
      <SiteHeader />
      <main id="top">
        <section className="bg-[linear-gradient(130deg,rgba(23,123,112,0.12),transparent_38%)] px-5 py-14 md:px-10 md:py-20 lg:px-18">
          <div className="mx-auto max-w-4xl">
            <h1 className="text-[clamp(2.2rem,5vw,3.8rem)] font-black leading-[1.03] tracking-normal text-north-ink">
              {articlesPage.title}.
            </h1>
            <p className="mt-6 text-lg leading-8 text-[#42505d]">
              {articlesPage.intro}
            </p>
          </div>
        </section>

        <div className="px-5 py-14 md:px-10 md:py-20 lg:px-18">
          <div className="mx-auto grid max-w-4xl gap-12">
            {articleGroups.map((group) => (
              <section key={group.id} aria-labelledby={group.id}>
                <h2
                  id={group.id}
                  className="scroll-mt-28 text-2xl font-extrabold text-north-ink"
                >
                  {group.name}
                </h2>
                <ul className="mt-5 grid gap-4">
                  {group.articles.map((article) => (
                    <li
                      key={article.href}
                      className="rounded-lg border border-north-line bg-white p-6"
                    >
                      <h3>
                        <a
                          className="text-lg font-black text-north-ink hover:text-north-teal"
                          href={article.href}
                        >
                          {article.title}
                        </a>
                      </h3>
                      <time
                        dateTime={article.date}
                        className="mt-1 block text-sm font-semibold text-north-muted"
                      >
                        {dateFormat.format(new Date(article.date))}
                      </time>
                      <p className="mt-2 leading-7 text-north-muted">
                        {article.line}
                      </p>
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </div>
        </div>
      </main>
      <SiteFooter width="max-w-4xl" />
    </>
  );
}
