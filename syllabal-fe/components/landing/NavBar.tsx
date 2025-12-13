"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { MobileNavModal } from "./MobileNavModal";
import { NAV_LINKS, BRAND } from "@/lib/constants";
import { trackEvent, EVENTS } from "@/lib/analytics";
import { cn } from "@/lib/utils";

function HamburgerIcon({ className }: { className?: string }) {
  return (
    <svg
      className={cn("h-6 w-6", className)}
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth={2}
      aria-hidden="true"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M4 6h16M4 12h16M4 18h16"
      />
    </svg>
  );
}

function Logo() {
  return (
    <Link href="/" className="flex items-center">
      <Image
        src="/logo.svg"
        alt="Syllabal"
        width={140}
        height={40}
        priority
        className="h-10 w-auto"
      />
    </Link>
  );
}

export function NavBar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleNavClick = (sectionId: string) => {
    trackEvent(EVENTS.NAV_ANCHOR_CLICKED, { section_id: sectionId });
  };

  const openMobileMenu = () => {
    setMobileMenuOpen(true);
    trackEvent(EVENTS.MOBILE_MENU_OPENED);
  };

  const closeMobileMenu = () => {
    setMobileMenuOpen(false);
    trackEvent(EVENTS.MOBILE_MENU_CLOSED);
  };

  return (
    <>
      <header className="sticky top-0 z-50 w-full bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/80">
        <nav className="mx-auto flex h-16 max-w-[1200px] items-center justify-between px-4 sm:px-6 lg:px-8">
          {/* Logo */}
          <Logo />

          {/* Desktop Navigation */}
          <div className="hidden items-center gap-8 lg:flex">
            {NAV_LINKS.map((link) => (
              <a
                key={link.id}
                href={link.href}
                onClick={() => handleNavClick(link.id)}
                className={cn(
                  "text-sm font-medium text-zinc-700 transition-colors hover:text-black",
                  "font-[var(--font-epilogue)]"
                )}
              >
                {link.label}
              </a>
            ))}
            <Button variant="coral" size="lg" asChild>
              <a href={BRAND.appUrl}>Start for free</a>
            </Button>
          </div>

          {/* Mobile Menu Button */}
          <button
            type="button"
            onClick={openMobileMenu}
            className={cn(
              "flex h-10 w-10 items-center justify-center rounded-lg lg:hidden",
              "transition-colors hover:bg-zinc-100",
              "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-coral"
            )}
            aria-label="Open menu"
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-menu"
          >
            <HamburgerIcon />
          </button>
        </nav>
      </header>

      {/* Mobile Navigation Modal */}
      <MobileNavModal isOpen={mobileMenuOpen} onClose={closeMobileMenu} />
    </>
  );
}
