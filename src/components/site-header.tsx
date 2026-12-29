import Image from "next/image";
import Link from "next/link";

import { HeaderNav } from "@/components/header-nav";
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
    <header className="sticky top-0 z-50 [@media(max-height:499.98px)]:relative border-b border-north-line/80 bg-north-paper/92 px-5 py-2 md:py-4 backdrop-blur md:px-10 lg:px-18">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4">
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
            <span className="hidden text-xs font-semibold text-north-muted md:inline">
              {siteConfig.tagline}
            </span>
          </span>
        </Link>
        <div className="contents md:flex md:flex-wrap md:items-center md:gap-x-6 md:gap-y-2">
          <HeaderNav items={navigation} />
          <div className="hidden md:contents">
            <LatestPostPill />
          </div>
        </div>
      </div>
    </header>
  );
}
