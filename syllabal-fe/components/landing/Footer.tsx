"use client";

import Link from "next/link";
import Image from "next/image";
import { NAV_LINKS, FOOTER } from "@/lib/constants";
import { trackEvent, EVENTS } from "@/lib/analytics";
import { cn } from "@/lib/utils";

function Logo() {
  return (
    <Link href="/" className="flex items-center">
      <Image
        src="/logo.svg"
        alt="Syllabal"
        width={140}
        height={40}
        className="h-10 w-auto"
      />
    </Link>
  );
}

export function Footer() {
  const handleLinkClick = (linkTarget: string) => {
    trackEvent(EVENTS.FOOTER_LINK_CLICKED, { link_target: linkTarget });
  };

  return (
    <footer className="w-full bg-mint py-12">
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col items-center gap-8">
          {/* Logo */}
          <Logo />

          {/* Navigation Links */}
          <nav className="flex flex-wrap items-center justify-center gap-6">
            {NAV_LINKS.map((link) => (
              <a
                key={link.id}
                href={link.href}
                onClick={() => handleLinkClick(link.id)}
                className={cn(
                  "text-sm font-medium text-zinc-700 transition-colors hover:text-black",
                  "font-[var(--font-epilogue)]"
                )}
              >
                {link.label}
              </a>
            ))}
          </nav>

          {/* Copyright */}
          <p
            className={cn(
              "text-sm text-zinc-600",
              "font-[var(--font-epilogue)]"
            )}
          >
            {FOOTER.copyright}
          </p>
        </div>
      </div>
    </footer>
  );
}
