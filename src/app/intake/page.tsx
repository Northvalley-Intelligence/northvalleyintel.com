import type { Metadata } from "next";
import { ArrowLeft, Clock3, FileCheck2, HelpCircle } from "lucide-react";
import Link from "next/link";

import { ClientIntakeForm } from "@/components/client-intake-form";
import { ContactEmailLink } from "@/components/contact-email";
import { SiteHeader } from "@/components/site-header";
import { siteConfig } from "@/lib/site";

export const metadata: Metadata = {
  title: "Tell us what you need",
  description:
    "A short project form: tell Northvalley Intelligence what you need built, or what is not working today.",
  openGraph: {
    title: "Tell us what you need | Northvalley Intelligence",
    description:
      "A short project form: tell Northvalley Intelligence what you need built, or what is not working today.",
    url: `${siteConfig.url}/intake`,
  },
  alternates: {
    canonical: "/intake",
  },
  robots: {
    index: false,
    follow: false,
  },
};

const checklist = [
  { icon: Clock3, title: "About 3 minutes" },
  { icon: FileCheck2, title: "The founder reads it" },
  { icon: HelpCircle, title: "Not sure? Send what you know" },
];

export default function IntakePage() {
  return (
    <>
      <SiteHeader />
      <main className="bg-[#f8faf9]">
        <section className="px-5 py-6 md:px-10 md:py-8 lg:px-18">
          <div className="mx-auto grid max-w-7xl grid-cols-[minmax(0,1fr)] gap-8 lg:grid-cols-[1fr_0.36fr] lg:items-start">
            <div className="rounded-lg border border-north-line bg-[#f7f6f0] p-5 shadow-[0_24px_70px_rgba(20,32,42,0.08)] md:p-8">
              <Link
                className="inline-flex items-center gap-2 text-sm font-extrabold text-north-teal hover:text-north-ink"
                href="/"
              >
                <ArrowLeft aria-hidden="true" size={17} />
                Northvalley Intelligence
              </Link>
              <p className="mt-6 text-sm font-extrabold uppercase text-north-teal">
                Project intake
              </p>
              <h1 className="mt-2 max-w-3xl text-[clamp(1.8rem,4vw,3rem)] font-black leading-tight tracking-normal text-north-ink">
                Tell us what you need.
              </h1>
              <p className="mt-3 max-w-3xl text-base leading-7 text-north-muted">
                A few lines are enough. The founder reads them before we talk.
              </p>
              <div className="mt-7">
                <ClientIntakeForm />
              </div>
            </div>

            <aside className="grid gap-5 lg:sticky lg:top-28">
              <div className="grid gap-3">
                {checklist.map((item) => {
                  const Icon = item.icon;

                  return (
                    <div
                      className="flex items-center gap-3 rounded-md border border-north-line bg-[#f8faf9] p-4"
                      key={item.title}
                    >
                      <div className="grid h-10 w-10 shrink-0 place-items-center rounded-md bg-north-ink text-white">
                        <Icon aria-hidden="true" size={19} />
                      </div>
                      <p className="font-extrabold text-north-ink">
                        {item.title}
                      </p>
                    </div>
                  );
                })}
              </div>

              <div className="rounded-md border border-north-line bg-north-ink p-5 text-white">
                <p className="text-sm font-extrabold uppercase text-[#8ee0d4]">
                  Rather talk?
                </p>
                <a
                  className="mt-4 inline-flex min-h-11 items-center justify-center rounded-md bg-white px-4 text-sm font-extrabold text-north-ink hover:bg-[#edf7f5]"
                  href={siteConfig.phoneHref}
                >
                  Call {siteConfig.phone}
                </a>
                <ContactEmailLink className="mt-3 flex text-sm font-extrabold text-[#8ee0d4] hover:text-white" />
              </div>
            </aside>
          </div>
        </section>
      </main>
    </>
  );
}
