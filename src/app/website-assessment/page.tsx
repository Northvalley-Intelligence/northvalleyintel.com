import type { Metadata } from "next";
import { FileCheck2, Globe2, MapPinned } from "lucide-react";

import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { WebsiteAssessmentTeaserForm } from "@/components/website-assessment-teaser-form";
import { assessmentAnswers, featuredOffering, siteConfig } from "@/lib/site";

const path = "/website-assessment";
const title = featuredOffering.title;
const description = featuredOffering.summary;

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: path },
  openGraph: {
    title: `${title} | Northvalley Intelligence`,
    description,
    url: `${siteConfig.url}${path}`,
  },
};

const faqJsonLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  "@id": `${siteConfig.url}${path}#faq`,
  mainEntity: assessmentAnswers.map((item) => ({
    "@type": "Question",
    name: item.question,
    acceptedAnswer: {
      "@type": "Answer",
      text: item.answer,
    },
  })),
};

export default function WebsiteAssessmentPage() {
  return (
    <>
      <SiteHeader />
      <main id="top">
        <section className="border-y border-north-line bg-[#f8faf9] px-5 py-20 md:px-10 md:py-28 lg:px-18">
          <div className="mx-auto grid max-w-7xl gap-12 lg:grid-cols-[0.94fr_1.06fr] lg:items-start">
            <div>
              <p className="mb-4 text-sm font-extrabold uppercase text-north-teal">
                {featuredOffering.title}
              </p>
              <h1 className="text-[clamp(2rem,4vw,3.4rem)] font-black leading-tight tracking-normal">
                See whether your website is helping local customers choose you.
              </h1>
              <p className="mt-5 text-lg leading-8 text-north-muted">
                This is not a generic SEO score, security scan, or technical
                website doctor. We look at the public signals that matter when a
                nearby customer is deciding who to call, trust, or ask for a
                quote.
              </p>
              <p className="mt-4 text-base leading-7 text-north-muted">
                The teaser report gives a short read on local visibility, trust,
                AI-answer readiness, and the path from interest to lead. The
                complete paid assessment includes the evidence trail, page-level
                findings, scoring logic, and a prioritized fix plan.
              </p>

              <div className="mt-8 grid gap-5 sm:grid-cols-3">
                {[
                  {
                    label: "Local demand",
                    detail: "Focused on Cobb, Paulding, and Douglas counties.",
                    icon: MapPinned,
                  },
                  {
                    label: "AI discovery",
                    detail:
                      "Checks whether public pages are clear enough for answer engines.",
                    icon: Globe2,
                  },
                  {
                    label: "Lead path",
                    detail:
                      "Looks for trust proof, calls to action, and contact friction.",
                    icon: FileCheck2,
                  },
                ].map((item) => {
                  const Icon = item.icon;

                  return (
                    <article
                      key={item.label}
                      className="border-t border-north-line pt-5"
                    >
                      <Icon
                        aria-hidden="true"
                        className="text-north-teal"
                        size={24}
                      />
                      <h2 className="mt-4 text-lg font-extrabold">
                        {item.label}
                      </h2>
                      <p className="mt-2 text-sm leading-6 text-north-muted">
                        {item.detail}
                      </p>
                    </article>
                  );
                })}
              </div>
            </div>

            <div>
              <WebsiteAssessmentTeaserForm />
              <p className="mt-4 text-sm leading-6 text-north-muted">
                We email the one-page teaser instead of showing the full report
                in the browser. Public website pages only.
              </p>
            </div>
          </div>
        </section>

        <section className="bg-white px-5 py-14 md:px-10 md:py-20 lg:px-18">
          <div className="mx-auto grid max-w-4xl gap-6">
            {assessmentAnswers.map((item) => (
              <article
                key={item.question}
                className="border-b border-north-line pb-6 last:border-b-0 last:pb-0"
              >
                <h2 className="text-xl font-extrabold text-north-ink">
                  {item.question}
                </h2>
                <p className="mt-3 text-base leading-7 text-north-muted">
                  {item.answer}
                </p>
              </article>
            ))}
          </div>
        </section>
      </main>
      <SiteFooter />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />
    </>
  );
}
