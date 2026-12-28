import type { Metadata } from "next";
import {
  AppWindow,
  BrainCircuit,
  Cable,
  Cpu,
  CalendarCheck,
  ClipboardList,
  ExternalLink,
  MapPinned,
  MousePointerClick,
  Phone,
  Quote,
  SearchCheck,
  ShieldCheck,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";

import { ContactEmailLink } from "@/components/contact-email";
import { EngagementChatMockup } from "@/components/engagement-chat-mockup";
import { HomePicture } from "@/components/home-picture";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { ButtonLink } from "@/components/ui/button";
import { medinaCleanCaseStudy } from "@/lib/case-studies";
import { chatgptBookingDemo } from "@/lib/chatgpt-booking-demo";
import {
  aeoAnswers,
  agentConnect,
  capabilities,
  capabilitiesIntro,
  companyFacts,
  clientTestimonials,
  clientWork,
  clientWorkGroups,
  dataScienceWork,
  featuredOffering,
  featuredService,
  governmentPage,
  homePicture,
  howWeWork,
  industries,
  moreClientWork,
  services,
  siteConfig,
} from "@/lib/site";

// Homepage-specific title/description override, so the exact query terms
// "software consultant" and "AI consultant" land in the homepage <title> and
// meta description.
export const metadata: Metadata = {
  title: {
    absolute:
      "Northvalley Intelligence | Custom Software Consultant & AI Consultant — Marietta, GA",
  },
  description:
    "Northvalley Intelligence is a software consultant and AI consultant in Marietta, Georgia. We build custom software for local businesses and for government: web and mobile applications, custom integrations, agentic applications, and data science and machine learning. Local work is focused on Cobb, Paulding, and Douglas counties.",
};

const capabilityIcons = {
  app: AppWindow,
  integration: Cable,
  search: SearchCheck,
  agent: BrainCircuit,
  model: Cpu,
} as const;

const jsonLd = {
  "@context": "https://schema.org",
  "@type": ["ProfessionalService", "LocalBusiness"],
  "@id": `${siteConfig.url}/#organization`,
  name: siteConfig.name,
  legalName: siteConfig.legalName,
  url: siteConfig.url,
  email: siteConfig.email,
  telephone: siteConfig.telephone,
  foundingDate: "2026-06",
  logo: `${siteConfig.url}/northvalley-logo.png`,
  image: `${siteConfig.url}${homePicture.src}`,
  // The Google Business Profile. sameAs plus hasMap is the machine-readable
  // half of the site-to-listing connection the 2026-09-07 evaluation reported
  // as missing; the visible footer link is the other half.
  sameAs: [
    "https://feroshjacob.github.io/posts/",
    siteConfig.mapsUrl,
    siteConfig.linkedinUrl,
    siteConfig.clutchUrl,
    siteConfig.facebookUrl,
  ],
  hasMap: siteConfig.mapsUrl,
  areaServed: siteConfig.serviceArea.map((area) => ({
    "@type": area.includes("County") ? "AdministrativeArea" : "City",
    name: area,
  })),
  address: {
    "@type": "PostalAddress",
    addressLocality: "Marietta",
    addressRegion: "GA",
    addressCountry: "US",
  },
  knowsAbout: [
    "Custom software development",
    "Web application development",
    "Mobile app development (iOS and Android)",
    "Systems integration",
    "Agentic applications",
    "Data science and machine learning",
    "Entity resolution and data engineering",
    "Search relevance",
    "LLM fine-tuning",
    "Website growth assessments",
    "Workflow automation",
    "Operational AI",
    "Custom software for local businesses",
    "Software for government buyers",
  ],
  description: siteConfig.description,
  serviceType: [
    "Software development (web and mobile, custom integrations)",
    "Agentic applications",
    "Data science and machine learning",
    "Local business: custom software for intake, scheduling and records",
    "Local business: agent-native service surface",
    "Local business: Website Growth Assessment",
    "Local business: Google Ads management",
  ],
  review: clientTestimonials.map((testimonial) => ({
    "@type": "Review",
    author: {
      "@type": "Person",
      name: testimonial.client,
    },
    itemReviewed: {
      "@type": "Organization",
      name: siteConfig.name,
    },
    reviewBody: testimonial.quote,
  })),
  hasOfferCatalog: {
    "@type": "OfferCatalog",
    name: "Client work examples",
    itemListElement: [
      {
        "@type": "Offer",
        itemOffered: {
          "@type": "Service",
          name: "Medina Clean operations case study",
          url: `${siteConfig.url}${medinaCleanCaseStudy.href}`,
        },
      },
      {
        "@type": "Offer",
        itemOffered: {
          "@type": "Service",
          name: "Local website growth teaser report",
          url: `${siteConfig.url}/website-assessment`,
        },
      },
    ],
  },
};

const governmentFacts = governmentPage.companyData.filter((row) =>
  [
    "Unique Entity ID (UEI)",
    "CAGE code",
    "SAM.gov registration",
    "NAICS (primary)",
  ].includes(row.label),
);

const faqJsonLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: aeoAnswers.map((item) => ({
    "@type": "Question",
    name: item.question,
    acceptedAnswer: {
      "@type": "Answer",
      text: item.answer,
    },
  })),
};

function ClientWorkCard({ client }: { client: (typeof clientWork)[number] }) {
  return (
    <article className="border-t border-north-line pt-7">
      <a
        className="group block"
        href={client.url}
        rel="noreferrer"
        target="_blank"
      >
        <div className="overflow-hidden rounded-lg border border-north-line bg-white shadow-[0_22px_55px_rgba(20,32,42,0.10)]">
          <div className="flex h-10 items-center gap-2 border-b border-north-line bg-[#f4f7f6] px-4">
            <span className="h-2.5 w-2.5 rounded-full bg-[#d8614c]" />
            <span className="h-2.5 w-2.5 rounded-full bg-[#e6c26e]" />
            <span className="h-2.5 w-2.5 rounded-full bg-north-green" />
            <span className="ml-3 truncate text-xs font-bold text-north-muted">
              {client.url.replace(/^https?:\/\//, "")}
            </span>
          </div>
          {client.image ? (
            <Image
              src={client.image}
              alt={client.alt}
              width={1440}
              height={1000}
              className="aspect-[16/10] w-full object-cover object-top transition duration-500 group-hover:scale-[1.015]"
            />
          ) : (
            <div className="flex aspect-[16/10] w-full items-center justify-center bg-[#eef3f3] px-6 text-center text-2xl font-extrabold text-north-ink">
              {client.name}
            </div>
          )}
        </div>
      </a>

      <div className="mt-6 grid gap-4 md:grid-cols-[1fr_auto] md:items-start">
        <div>
          <p className="text-xs font-black uppercase text-north-amber">
            {client.focus}
          </p>
          <h3 className="mt-2 text-2xl font-extrabold">{client.name}</h3>
          <p className="mt-1 text-sm font-bold text-north-teal">
            {client.client}
          </p>
        </div>
        <div className="flex flex-col gap-2 md:items-end">
          <a
            className="inline-flex items-center gap-2 text-sm font-bold text-north-ink hover:text-north-teal"
            href={client.url}
            rel="noreferrer"
            target="_blank"
          >
            Visit site
            <ExternalLink aria-hidden="true" size={15} strokeWidth={2.4} />
          </a>
          {"caseStudyHref" in client && client.caseStudyHref ? (
            <Link
              className="inline-flex items-center gap-2 text-sm font-bold text-north-teal hover:text-north-ink"
              href={client.caseStudyHref}
            >
              Read the case study
            </Link>
          ) : null}
        </div>
      </div>
      <p className="mt-4 text-base leading-7 text-north-muted">
        {client.outcome}
      </p>
      <ul className="mt-5 flex flex-wrap gap-2">
        {client.signals.map((signal) => (
          <li
            key={signal}
            className="rounded-md bg-white px-3 py-2 text-sm font-semibold text-[#384653] shadow-sm"
          >
            {signal}
          </li>
        ))}
      </ul>
    </article>
  );
}

export default function Home() {
  return (
    <>
      <SiteHeader />
      <main id="top">
        <section
          id="top-hero"
          className="border-b border-north-line px-5 py-10 md:px-10 md:py-14 lg:px-18"
        >
          <div className="mx-auto grid max-w-7xl gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
            <div>
              <p className="mb-3 text-sm font-extrabold uppercase text-north-teal">
                Custom software · Marietta, Georgia
              </p>
              <h1 className="text-[clamp(2.25rem,3.4vw,3rem)] font-black leading-[1.03] tracking-normal text-north-ink">
                Custom software for local businesses and government.
              </h1>
              <p className="mt-5 text-lg leading-8 text-[#42505d]">
                We build web and mobile applications, custom integrations,
                agentic applications, and data science and machine learning,
                made to work with the systems you already run. Local businesses
                in Cobb, Paulding and Douglas counties and government buyers
                anywhere in the United States work with the founder directly.
              </p>
              <p className="mt-4 text-lg font-extrabold leading-8 text-north-ink">
                {howWeWork.one} {howWeWork.promise}
              </p>
              <div className="mt-7 flex flex-col gap-3 sm:flex-row">
                <ButtonLink href="#workflow-chat">
                  Tell us what you need
                </ButtonLink>
                <ButtonLink href={howWeWork.path} variant="secondary">
                  See how we work
                </ButtonLink>
              </div>
            </div>
            <HomePicture />
          </div>
        </section>

        <section
          id="workflow-chat"
          className="scroll-mt-52 bg-[linear-gradient(180deg,#f8faf9,white)] px-5 py-16 md:scroll-mt-40 md:px-10 md:py-20 lg:scroll-mt-24 lg:px-18"
        >
          <div className="mx-auto grid max-w-7xl gap-10 lg:grid-cols-[0.82fr_1.18fr] lg:items-center">
            <div className="max-w-3xl">
              <h2 className="text-[clamp(2rem,4vw,3.4rem)] font-black leading-tight tracking-normal">
                Tell us what you need.
              </h2>
              <p className="mt-5 text-lg leading-8 text-north-muted">
                An AI assistant answers. The founder follows up.
              </p>
            </div>
            <EngagementChatMockup />
          </div>
        </section>

        <section
          id="capabilities"
          className="bg-white px-5 py-16 md:px-10 md:py-20 lg:px-18"
        >
          <div className="mx-auto max-w-7xl">
            <div className="max-w-3xl">
              <p className="mb-4 text-sm font-extrabold uppercase text-north-teal">
                {capabilitiesIntro.eyebrow}
              </p>
              <h2 className="text-[clamp(2rem,4vw,3.4rem)] font-black leading-tight tracking-normal">
                {capabilitiesIntro.title}
              </h2>
              <p className="mt-5 text-lg leading-8 text-north-muted">
                {capabilitiesIntro.lead}
              </p>
            </div>

            <div className="mt-10 grid gap-8">
              {capabilities.map((row) => (
                <div
                  key={row.label}
                  className="grid gap-4 lg:grid-cols-[11rem_1fr] lg:gap-6"
                >
                  <h3 className="rounded-md bg-north-ink px-4 py-3 text-sm font-extrabold uppercase text-white lg:flex lg:items-start lg:self-start lg:py-5">
                    {row.label}
                  </h3>
                  <div
                    className={`grid gap-5 md:grid-cols-2 ${row.tiles.length > 2 ? "xl:grid-cols-3" : ""}`}
                  >
                    {row.tiles.map((tile) => {
                      const Icon =
                        capabilityIcons[
                          tile.icon as keyof typeof capabilityIcons
                        ];
                      return (
                        <article
                          key={tile.title}
                          className="flex flex-col rounded-lg border border-north-line bg-white p-6"
                        >
                          <div className="flex items-center gap-3">
                            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-north-ink text-white">
                              <Icon aria-hidden="true" size={21} />
                            </span>
                            <h4 className="text-xl font-black leading-tight text-north-ink">
                              {tile.title}
                            </h4>
                          </div>
                          <p className="mt-4 leading-7 text-north-muted">
                            {tile.description}
                          </p>
                          <div className="mt-5 border-t border-north-line pt-4">
                            <p className="text-xs font-black uppercase text-north-amber-dark">
                              Proof
                            </p>
                            {"proofHref" in tile && tile.proofHref ? (
                              <a
                                href={tile.proofHref}
                                className="mt-2 block text-sm leading-6 text-[#42505d] underline decoration-north-teal/60 underline-offset-4 hover:text-north-teal hover:decoration-north-teal"
                              >
                                {tile.proof}
                              </a>
                            ) : (
                              <p className="mt-2 text-sm leading-6 text-[#42505d]">
                                {tile.proof}
                              </p>
                            )}
                            {"reading" in tile && tile.reading ? (
                              <p className="mt-3 text-sm leading-6 text-[#42505d]">
                                <span className="text-xs font-black uppercase text-north-amber-dark">
                                  Related reading
                                </span>{" "}
                                <a
                                  href={tile.reading.href}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="underline decoration-north-teal/60 underline-offset-4 hover:text-north-teal"
                                >
                                  {tile.reading.title}
                                </a>
                              </p>
                            ) : null}
                          </div>
                        </article>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>

            <dl className="mt-10 grid grid-cols-2 gap-px overflow-hidden rounded-lg border border-north-line bg-north-line lg:grid-cols-4">
              {companyFacts.map((fact) => {
                const contact = fact as {
                  email?: string;
                  wide?: boolean;
                };
                return (
                  <div
                    key={fact.label}
                    className={`min-w-0 bg-[#f8faf9] p-4 md:p-5 ${contact.wide ? "col-span-2 lg:col-span-1" : ""}`}
                  >
                    <dt className="text-xs font-black uppercase text-north-amber-dark">
                      {fact.label}
                    </dt>
                    <dd className="mt-1 text-sm font-semibold leading-6 text-north-ink">
                      <span className="block">{fact.value}</span>
                      {contact.email ? (
                        <>
                          <ContactEmailLink
                            address={contact.email}
                            className="block whitespace-nowrap hover:underline"
                          />
                          <span className="block text-xs font-bold text-north-muted">
                            (direct)
                          </span>
                        </>
                      ) : null}
                    </dd>
                  </div>
                );
              })}
            </dl>
            <p className="mt-4 text-sm font-bold text-north-muted">
              <Link
                className="text-north-teal underline underline-offset-4 hover:text-north-ink"
                href="/government"
              >
                For government buyers
              </Link>
              {" · "}
              <Link
                className="text-north-teal underline underline-offset-4 hover:text-north-ink"
                href="/about#mission"
              >
                Our mission, vision and values
              </Link>
            </p>
          </div>
        </section>

        <section
          id="services"
          className="scroll-mt-52 md:scroll-mt-40 lg:scroll-mt-24 bg-[#f8faf9] px-5 py-20 md:px-10 md:py-28 lg:px-18"
        >
          <div className="mx-auto max-w-7xl">
            <div className="max-w-3xl">
              <p className="mb-4 text-sm font-extrabold uppercase text-north-teal">
                For local businesses
              </p>
              <h2 className="text-[clamp(2rem,4vw,3.4rem)] font-black leading-tight tracking-normal">
                Software built around how your business already runs.
              </h2>
              <p className="mt-5 text-lg leading-8 text-north-muted">
                Most local businesses run on a phone, a spreadsheet and a few
                tools that do not talk to each other. We build the piece that is
                missing: the intake, the quote, the schedule, the customer
                record, and the way your customers reach you from an AI
                assistant.
              </p>
              <p className="mt-6 text-xs font-extrabold uppercase text-north-teal">
                Common service businesses we support
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                {industries.map((industry) => (
                  <span
                    key={industry}
                    className="rounded-md bg-[#eef3f3] px-3 py-2 text-sm font-semibold text-[#33414d]"
                  >
                    {industry}
                  </span>
                ))}
              </div>
            </div>

            <div className="mt-12 grid gap-7 md:grid-cols-3">
              {services.map((service, index) => {
                const Icon =
                  [ClipboardList, CalendarCheck, BrainCircuit][index] ??
                  ClipboardList;

                return (
                  <article
                    key={service.title}
                    className="border-t border-north-line pt-6"
                  >
                    <div className="grid h-12 w-12 place-items-center rounded-full bg-north-ink text-white">
                      <Icon aria-hidden="true" size={22} />
                    </div>
                    <span className="mt-4 block text-sm font-black text-north-amber">
                      {service.number}
                    </span>
                    <h3 className="mt-1 text-2xl font-extrabold">
                      {service.title}
                    </h3>
                    <p className="mt-3 text-base leading-7 text-north-muted">
                      {service.description}
                    </p>
                  </article>
                );
              })}
            </div>
            <ButtonLink className="mt-10 w-full sm:w-auto" href="/intake">
              Tell us what you need
            </ButtonLink>
          </div>
        </section>

        <section
          id="government-buyers"
          className="border-y border-north-line bg-[#eef2f3] px-5 py-16 md:px-10 md:py-20 lg:px-18"
        >
          <div className="mx-auto max-w-7xl">
            <div className="max-w-3xl">
              <p className="mb-4 text-sm font-extrabold uppercase text-north-teal">
                For government buyers
              </p>
              <h2 className="text-[clamp(2rem,4vw,3.4rem)] font-black leading-tight tracking-normal">
                Registered, and ready to work as a prime contractor or a
                subcontractor.
              </h2>
              <p className="mt-5 text-lg leading-8 text-north-muted">
                Custom software, agentic applications, and data science and
                machine learning for federal, state and local buyers.{" "}
                {howWeWork.government}
              </p>
            </div>
            <dl className="mt-8 grid gap-px overflow-hidden rounded-lg border border-north-line bg-north-line sm:grid-cols-2 lg:grid-cols-4">
              {governmentFacts.map((fact) => (
                <div key={fact.label} className="min-w-0 bg-white p-4 md:p-5">
                  <dt className="text-xs font-black uppercase text-north-amber-dark">
                    {fact.label}
                  </dt>
                  <dd className="mt-1 text-sm font-semibold leading-6 text-north-ink">
                    {fact.value}
                  </dd>
                </div>
              ))}
            </dl>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <ButtonLink href={governmentPage.path}>
                Capabilities and past performance
              </ButtonLink>
              <ButtonLink
                href="/northvalley-capability-statement.pdf"
                variant="secondary"
              >
                Capability statement (PDF)
              </ButtonLink>
            </div>
          </div>
        </section>

        <section
          id="agent-native"
          className="border-y border-north-line bg-north-ink px-5 py-16 text-white md:px-10 md:py-24 lg:px-18"
        >
          <div className="mx-auto max-w-7xl">
            <div className="max-w-3xl">
              <p className="mb-4 text-sm font-extrabold uppercase text-[#77c0b7]">
                Agent-native service delivery
              </p>
              <h2 className="text-[clamp(2rem,4vw,3.4rem)] font-black leading-tight tracking-normal">
                Your customers are already asking an assistant. Answer them
                there.
              </h2>
              <p className="mt-5 text-lg leading-8 text-[#dbe5eb]">
                A customer asks ChatGPT for a house cleaner near Woodstock,
                Georgia. Instead of a list of names, Medina Clean answers for
                itself: whether it covers the address, what it costs, and a
                request that lands with the owner. Rosa confirms every job.
              </p>
            </div>

            <div className="mt-12 grid gap-10 lg:grid-cols-[1.15fr_0.85fr] lg:items-start">
              <div className="overflow-hidden rounded-lg border border-white/12 bg-black shadow-[0_24px_60px_rgba(0,0,0,0.35)]">
                <iframe
                  className="aspect-video w-full"
                  src={chatgptBookingDemo.embedUrl}
                  title="Medina Clean taking a booking request inside ChatGPT"
                  loading="lazy"
                  allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              </div>
              <div className="grid gap-5">
                <p className="text-base leading-7 text-[#dbe5eb]">
                  An unedited {chatgptBookingDemo.durationLabel} recording:
                  service area, a $150 starting estimate from their own pricing
                  rules, a booking request marked pending review, and the same
                  request answered in Spanish.
                </p>
                <ul className="grid gap-3">
                  {featuredService.points.map((point) => (
                    <li
                      key={point.label}
                      className="border-t border-white/12 pt-3 text-sm leading-6 text-[#dbe5eb]"
                    >
                      <strong className="text-white">{point.label}.</strong>{" "}
                      {point.detail}
                    </li>
                  ))}
                </ul>
                <div className="flex flex-col gap-3 sm:flex-row">
                  <ButtonLink
                    href={`/case-studies/${chatgptBookingDemo.slug}`}
                    variant="secondary"
                  >
                    Read the full breakdown
                  </ButtonLink>
                </div>
              </div>
            </div>

            <div className="mt-12 rounded-lg border border-white/12 bg-white/8 p-7 md:p-9">
              <div className="grid gap-8 lg:grid-cols-[1fr_1fr] lg:items-start">
                <div>
                  <h3 className="text-2xl font-extrabold">
                    Try it on Northvalley
                  </h3>
                  <p className="mt-3 text-base leading-7 text-[#dbe5eb]">
                    {agentConnect.summary}
                  </p>
                  <p className="mt-4 break-all rounded-md border border-white/15 bg-black/25 px-4 py-3 font-mono text-sm text-[#9fdcd0]">
                    {agentConnect.endpoint}
                  </p>
                  <p className="mt-3 text-sm leading-6 text-[#aebecb]">
                    {agentConnect.note}
                  </p>
                </div>
                <div className="grid gap-4">
                  {agentConnect.steps.map((step) => (
                    <div
                      key={step.assistant}
                      className="border-t border-white/12 pt-4 first:border-t-0 first:pt-0"
                    >
                      <p className="text-base font-extrabold text-white">
                        {step.assistant}
                      </p>
                      <p className="mt-1 text-sm leading-6 text-[#dbe5eb]">
                        {step.detail}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        <section
          id="client-work"
          className="scroll-mt-52 md:scroll-mt-40 lg:scroll-mt-24 border-y border-north-line bg-[#f8faf9] px-5 py-20 md:px-10 md:py-28 lg:px-18"
        >
          <div className="mx-auto max-w-7xl">
            <div className="grid gap-8 lg:grid-cols-[0.82fr_1.18fr] lg:items-end">
              <div>
                <p className="mb-4 text-sm font-extrabold uppercase text-north-teal">
                  Client Work
                </p>
                <h2 className="text-[clamp(2rem,4vw,3.4rem)] font-black leading-tight tracking-normal">
                  Public proof from real businesses.
                </h2>
              </div>
              <p className="max-w-3xl text-lg leading-8 text-north-muted">
                The first cards are custom software Northvalley built or runs.
                Below them: data science work, and more client work.
              </p>
            </div>

            <div className="mt-14 max-w-4xl">
              <h3 className="text-[clamp(1.5rem,2.6vw,2.2rem)] font-black leading-tight tracking-normal">
                {clientWorkGroups.software.title}
              </h3>
              <p className="mt-4 text-base leading-7 text-north-muted">
                {clientWorkGroups.software.intro}
              </p>
            </div>

            <div className="mt-10 grid gap-9 lg:grid-cols-2">
              {clientWork.map((client) => (
                <ClientWorkCard key={client.name} client={client} />
              ))}
            </div>

            <div className="mt-16 border-t border-north-line pt-10">
              <div className="max-w-4xl">
                <h3 className="text-[clamp(1.5rem,2.6vw,2.2rem)] font-black leading-tight tracking-normal">
                  {clientWorkGroups.dataScience.title}
                </h3>
                <p className="mt-4 text-base leading-7 text-north-muted">
                  {clientWorkGroups.dataScience.intro}
                </p>
              </div>
              <ul className="mt-10 grid gap-6 md:grid-cols-2">
                {dataScienceWork.map((item) => (
                  <li
                    key={item.title}
                    className="rounded-lg border border-north-line bg-white p-6 shadow-sm"
                  >
                    <h4 className="text-xl font-extrabold">{item.title}</h4>
                    <p className="mt-3 text-base leading-7 text-north-muted">
                      {item.description}
                    </p>
                    <a
                      className="mt-4 inline-flex items-center gap-2 text-sm font-bold text-north-teal hover:text-north-ink"
                      href={item.href}
                      {...(item.href.startsWith("http")
                        ? { rel: "noreferrer", target: "_blank" }
                        : {})}
                    >
                      {item.cta}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-16 border-t border-north-line pt-10">
              <h3 className="text-[clamp(1.5rem,2.6vw,2.2rem)] font-black leading-tight tracking-normal">
                {clientWorkGroups.more.title}
              </h3>
              <ul className="mt-6 grid gap-x-10 md:grid-cols-2">
                {moreClientWork.map((client) => (
                  <li
                    key={client.name}
                    className="border-b border-north-line py-3 text-base leading-7 text-north-muted"
                  >
                    <a
                      className="font-extrabold text-north-ink underline decoration-north-teal/60 underline-offset-4 hover:text-north-teal"
                      href={client.url}
                      rel="noreferrer"
                      target="_blank"
                    >
                      {client.name}
                    </a>{" "}
                    — {client.focus}
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-16 grid gap-8 border-t border-north-line pt-10 lg:grid-cols-[0.72fr_1.28fr] lg:items-start">
              <div>
                <p className="mb-4 text-sm font-extrabold uppercase text-north-teal">
                  What Clients Say
                </p>
                <h3 className="text-[clamp(1.8rem,3vw,2.7rem)] font-black leading-tight tracking-normal">
                  The work should feel useful to the owner first.
                </h3>
              </div>
              <div className="grid gap-6">
                {clientTestimonials.map((testimonial) => (
                  <figure
                    key={testimonial.client}
                    className="grid gap-6 rounded-lg border border-north-line bg-white p-5 shadow-[0_20px_50px_rgba(20,32,42,0.10)] md:grid-cols-[0.92fr_1.08fr] md:items-center"
                  >
                    <div>
                      <Quote
                        aria-hidden="true"
                        className="text-north-teal"
                        size={30}
                      />
                      <blockquote className="mt-4 text-2xl font-extrabold leading-tight text-north-ink">
                        {testimonial.quote}
                      </blockquote>
                      <figcaption className="mt-4 text-sm font-bold text-north-muted">
                        {testimonial.client}, {testimonial.company}
                      </figcaption>
                    </div>
                    {"image" in testimonial && testimonial.image ? (
                      <Image
                        src={testimonial.image}
                        alt={testimonial.alt}
                        width={1300}
                        height={698}
                        className="w-full rounded-md border border-north-line object-cover md:justify-self-center"
                        style={
                          "displayWidth" in testimonial
                            ? { maxWidth: testimonial.displayWidth }
                            : undefined
                        }
                      />
                    ) : null}
                  </figure>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section
          id="how-we-work"
          className="scroll-mt-52 bg-[#eef2f3] px-5 py-20 md:scroll-mt-40 md:px-10 md:py-28 lg:scroll-mt-24 lg:px-18"
        >
          <div className="mx-auto max-w-7xl">
            <div className="max-w-3xl">
              <p className="mb-4 text-sm font-extrabold uppercase text-north-teal">
                {howWeWork.title}
              </p>
              <h2 className="text-[clamp(2rem,4vw,3.4rem)] font-black leading-tight tracking-normal">
                {howWeWork.one}
              </h2>
              <p className="mt-5 text-lg leading-8 text-north-muted">
                {howWeWork.m40}
              </p>
            </div>
            <ol className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {howWeWork.steps.map((step, index) => (
                <li
                  key={step.title}
                  className="flex items-center gap-3 rounded-lg border border-north-line bg-white p-5"
                >
                  <span
                    aria-hidden="true"
                    className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-north-ink text-sm font-black text-white"
                  >
                    {index + 1}
                  </span>
                  <span className="text-base font-extrabold leading-6 text-north-ink">
                    {step.title}
                  </span>
                </li>
              ))}
            </ol>
            <ButtonLink className="mt-8 w-full sm:w-auto" href={howWeWork.path}>
              See how a project runs
            </ButtonLink>
          </div>
        </section>

        <section
          id="local-ai-answers"
          className="bg-white px-5 py-20 md:px-10 md:py-28 lg:px-18"
        >
          <div className="mx-auto grid max-w-7xl gap-12 lg:grid-cols-[0.82fr_1.18fr] lg:items-start">
            <div>
              <p className="mb-4 text-sm font-extrabold uppercase text-north-teal">
                Plain Answers
              </p>
              <h2 className="text-[clamp(2rem,4vw,3.4rem)] font-black leading-tight tracking-normal">
                Useful facts for owners, search engines, and AI assistants.
              </h2>
              <p className="mt-5 text-lg leading-8 text-north-muted">
                We write the site so people and answer engines can understand
                who we help, where we work, and what kind of problems we solve.
                That is part of the work we help local businesses do too.
              </p>
            </div>
            <div className="grid gap-6">
              {aeoAnswers.map((item) => (
                <article
                  key={item.question}
                  className="border-b border-north-line pb-6 last:border-b-0 last:pb-0"
                >
                  <h3 className="text-xl font-extrabold text-north-ink">
                    {item.question}
                  </h3>
                  <p className="mt-3 text-base leading-7 text-north-muted">
                    {item.answer}
                  </p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <div>
          <section
            aria-labelledby="also-from-northvalley"
            className="border-t border-north-line bg-[#f8faf9] px-5 pt-16 pb-14 md:px-10 md:pt-20 lg:px-18"
          >
            <div className="mx-auto max-w-7xl">
              <h2
                id="also-from-northvalley"
                className="text-[clamp(1.8rem,3vw,2.7rem)] font-black leading-tight tracking-normal"
              >
                Also from Northvalley.
              </h2>
              <div
                id="website-assessment"
                className="mt-8 scroll-mt-52 rounded-lg border border-north-line bg-white p-7 md:scroll-mt-40 md:p-9 lg:scroll-mt-28"
              >
                <div className="grid gap-8 lg:grid-cols-[1.15fr_0.85fr] lg:items-start">
                  <div>
                    <p className="text-xs font-black uppercase text-north-amber-dark">
                      For local businesses
                    </p>
                    <h3 className="mt-2 text-3xl font-extrabold">
                      {featuredOffering.title}
                    </h3>
                    <p className="mt-4 text-base leading-7 text-north-muted">
                      {featuredOffering.summary}
                    </p>
                    <p className="mt-4 text-base leading-7 text-north-muted">
                      {featuredOffering.productNote} {featuredOffering.note}
                    </p>
                    <div className="mt-7">
                      <ButtonLink href={featuredOffering.href}>
                        {featuredOffering.cta}
                      </ButtonLink>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>

          <section
            id="advertising"
            className="bg-white px-5 py-20 md:px-10 md:py-28 lg:px-18"
          >
            <div className="mx-auto max-w-7xl">
              <div className="max-w-3xl">
                <p className="mb-4 text-sm font-extrabold uppercase text-north-teal">
                  Advertising
                </p>
                <h2 className="text-[clamp(2rem,4vw,3.4rem)] font-black leading-tight tracking-normal">
                  We plan and run Google Ads for the local businesses we manage.
                </h2>
                <p className="mt-5 text-lg leading-8 text-north-muted">
                  For the local businesses and non-profits Northvalley manages,
                  we plan, launch, run, and report on Google Ads campaigns
                  &mdash; Search and Performance Max &mdash; all under
                  Northvalley&apos;s own Google Ads manager account. It is a
                  service we deliver for our clients, built on our own internal
                  tooling.
                </p>
              </div>

              <div className="mt-12 grid gap-7 md:grid-cols-3">
                {[
                  {
                    label: "Campaign management",
                    detail:
                      "We build, run, and report on Google Ads Search and Performance Max campaigns for the client accounts linked under our Google Ads manager account.",
                    icon: MousePointerClick,
                  },
                  {
                    label: "Keyword-demand research",
                    detail:
                      "We use Google Keyword Planner data — search volume, competition, and top-of-page bid ranges — for specific local geographies such as Cobb and Douglas counties, GA, to plan campaigns and advise clients on where real demand is.",
                    icon: SearchCheck,
                  },
                  {
                    label: "Responsible data use",
                    detail:
                      "This runs on Northvalley's own internal tooling built on the Google Ads API. The data is used only to run and advise on the accounts we manage — never resold or redistributed.",
                    icon: ShieldCheck,
                  },
                ].map((item) => {
                  const Icon = item.icon;

                  return (
                    <article
                      key={item.label}
                      className="border-t border-north-line pt-5"
                    >
                      <div className="grid h-12 w-12 place-items-center rounded-full bg-[#eef3f3] text-north-teal">
                        <Icon aria-hidden="true" size={22} />
                      </div>
                      <h3 className="mt-4 text-xl font-extrabold">
                        {item.label}
                      </h3>
                      <p className="mt-3 text-base leading-7 text-north-muted">
                        {item.detail}
                      </p>
                    </article>
                  );
                })}
              </div>
            </div>
          </section>
        </div>

        <section
          id="contact"
          className="border-t border-north-line bg-white px-5 py-14 md:px-10 lg:px-18"
        >
          <div className="mx-auto flex max-w-7xl flex-col justify-between gap-8 lg:flex-row lg:items-center">
            <div className="max-w-3xl">
              <p className="mb-4 flex items-center gap-2 text-sm font-extrabold uppercase text-north-teal">
                <MapPinned aria-hidden="true" size={17} />
                {/*
                  A crawlable link into the service-area pages. The evaluation
                  found no location or service-area candidate links anywhere on
                  the site, despite service-area language in the copy.
                */}
                <Link className="hover:text-north-ink" href="/service-areas">
                  {siteConfig.location} — see service areas
                </Link>
              </p>
              <h2 className="text-[clamp(2rem,4vw,3.2rem)] font-black leading-tight tracking-normal">
                Tell us what you need.
              </h2>
              <p className="mt-3 text-lg leading-8 text-north-muted">
                A person answers.
              </p>
              <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-2 text-lg font-bold">
                {/*
                  Click-to-call. The number is the one on the Google Business
                  Profile, so the site and the listing match.
                */}
                <a
                  className="inline-flex items-center gap-2 text-north-ink hover:text-north-teal"
                  href={siteConfig.phoneHref}
                >
                  <Phone aria-hidden="true" size={19} strokeWidth={2.4} />
                  {siteConfig.phone}
                </a>
                <span>
                  <ContactEmailLink className="text-north-teal hover:text-north-ink" />{" "}
                  <span className="text-sm font-bold text-north-muted">
                    (general)
                  </span>
                </span>
              </div>
            </div>
            {/*
              The primary contact path is the intake form, not a mailto. A
              mailto CTA was being rewritten by Cloudflare Email Obfuscation
              into a /cdn-cgi/l/email-protection URL that 404s.
            */}
            <ButtonLink className="w-full sm:w-auto" href="/intake">
              Start the conversation
            </ButtonLink>
          </div>
        </section>
      </main>

      <SiteFooter />

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />
    </>
  );
}
