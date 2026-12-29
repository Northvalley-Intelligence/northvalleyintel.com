import Image from "next/image";
import Link from "next/link";

import { LatestPostPill } from "@/components/latest-post-pill";
import { siteConfig } from "@/lib/site";

const navigation = [
  { href: "/#capabilities", label: "Capabilities" },
  { href: "/#services", label: "Local businesses" },
  { href: "/government", label: "Government" },
  { href: "/#client-work", label: "Client work" },
  { href: "/how-we-work", label: "How we work" },
  // Service areas are linked from the footer; this row is already full.
  { href: "/about", label: "About" },
  { href: "/#contact", label: "Contact" },
];

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-50 [@media(max-height:499.98px)]:static border-b border-north-line/80 bg-north-paper/92 px-5 py-4 backdrop-blur md:px-10 lg:px-18">
      <div className="mx-auto flex max-w-7xl flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <Link
          className="flex items-center gap-3 text-base font-bold text-north-ink"
          href="/"
          aria-label="Northvalley Intelligence home"
        >
          <Image
            src="/northvalley-logo.png"
            alt=""
            width={40}
            height={40}
            priority
            className="rounded-md"
          />
          <span className="flex flex-col leading-tight">
            <span>Northvalley Intelligence</span>
            <span className="text-xs font-semibold text-north-muted">
              {siteConfig.tagline}
            </span>
          </span>
        </Link>
        <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
          <nav className="flex flex-wrap gap-x-6 gap-y-2 text-sm font-bold text-north-muted">
            {navigation.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="hover:text-north-ink"
              >
                {item.label}
              </Link>
            ))}
          </nav>
          <LatestPostPill />
        </div>
      </div>
    </header>
  );
}
