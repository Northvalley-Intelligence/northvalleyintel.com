import type { Metadata } from "next";

import { HowWeWorkPicture } from "@/components/how-we-work-picture";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { ButtonLink } from "@/components/ui/button";
import { howWeWork, siteConfig } from "@/lib/site";

const pageUrl = `${siteConfig.url}${howWeWork.path}`;

export const metadata: Metadata = {
  title: howWeWork.title,
  description: howWeWork.m40,
  alternates: { canonical: howWeWork.path },
  openGraph: {
    title: `${howWeWork.title} | Northvalley Intelligence`,
    description: howWeWork.m40,
    url: pageUrl,
  },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "WebPage",
  "@id": `${pageUrl}#page`,
  url: pageUrl,
  name: howWeWork.title,
  description: howWeWork.m40,
  about: { "@id": `${siteConfig.url}/#organization` },
  mainEntity: {
    "@type": "ItemList",
    numberOfItems: howWeWork.steps.length,
    itemListElement: howWeWork.steps.map((step, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: step.title,
      description: step.detail,
    })),
  },
};

export default function HowWeWorkPage() {
  return (
    <>
      <SiteHeader />
      <main id="top">
        <section className="bg-[linear-gradient(130deg,rgba(23,123,112,0.12),transparent_38%)] px-5 py-14 md:px-10 md:py-20 lg:px-18">
          <div className="mx-auto max-w-4xl">
            <h1 className="text-[clamp(2.2rem,5vw,4rem)] font-black leading-[1.02] tracking-normal text-north-ink">
              {howWeWork.title}
            </h1>
            <p className="mt-6 text-2xl font-extrabold leading-9 text-north-ink">
              {howWeWork.one}
            </p>
            <p className="mt-5 text-lg leading-8 text-[#42505d]">
              {howWeWork.m100}
            </p>
            <div className="mt-10">
              <HowWeWorkPicture />
            </div>
          </div>
        </section>

        <section className="px-5 py-14 md:px-10 md:py-20 lg:px-18">
          <div className="mx-auto max-w-4xl">
            <ol className="grid gap-4">
              {howWeWork.steps.map((step, index) => (
                <li
                  key={step.title}
                  className="flex items-start gap-4 rounded-lg border border-north-line bg-white p-5 md:p-6"
                >
                  <span
                    aria-hidden="true"
                    className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-north-ink text-sm font-black text-white"
                  >
                    {index + 1}
                  </span>
                  <div>
                    <h2 className="text-xl font-extrabold leading-8 text-north-ink">
                      {step.title}
                    </h2>
                    <p className="mt-2 text-base leading-7 text-north-muted">
                      {step.detail}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
            <ButtonLink className="mt-8 w-full sm:w-auto" href="/intake">
              Start the conversation
            </ButtonLink>
          </div>
        </section>
      </main>
      <SiteFooter width="max-w-4xl" />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
    </>
  );
}
