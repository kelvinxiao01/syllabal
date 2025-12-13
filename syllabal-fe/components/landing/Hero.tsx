"use client";

import Image from "next/image";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { HERO, BRAND } from "@/lib/constants";
import { heroSlideIn, viewportHero } from "@/lib/motion";
import { trackEvent, EVENTS } from "@/lib/analytics";
import { cn } from "@/lib/utils";

export function Hero() {
  const handlePrimaryClick = () => {
    trackEvent(EVENTS.HERO_START_FOR_FREE_CLICKED);
  };

  const handleSecondaryClick = () => {
    trackEvent(EVENTS.HERO_COMPARE_PLANS_CLICKED);
  };

  return (
    <section className="w-full bg-off-white py-12 md:py-16 lg:py-20">
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
        <div className="grid items-center gap-8 lg:grid-cols-2 lg:gap-12">
          {/* Left Column - Content */}
          <div className="flex flex-col items-start gap-6">
            <SectionLabel>{HERO.badge}</SectionLabel>

            <h1
              className={cn(
                "text-4xl font-extrabold uppercase leading-tight tracking-tight text-black",
                "md:text-5xl lg:text-6xl",
                "font-[var(--font-epilogue)]"
              )}
            >
              {HERO.heading.before}
              <span className="text-coral">{HERO.heading.highlight}</span>
              {HERO.heading.after}
            </h1>

            <p
              className={cn(
                "text-lg text-zinc-600",
                "md:text-xl",
                "font-[var(--font-epilogue)]"
              )}
            >
              {HERO.subheading}
            </p>

            <div className="flex flex-col gap-4 sm:flex-row">
              <Button
                variant="coral"
                size="xl"
                asChild
                onClick={handlePrimaryClick}
              >
                <a href={BRAND.appUrl}>{HERO.primaryCta}</a>
              </Button>
              <Button
                variant="outline"
                size="xl"
                asChild
                onClick={handleSecondaryClick}
              >
                <a href="#pricing">{HERO.secondaryCta}</a>
              </Button>
            </div>
          </div>

          {/* Right Column - Hero Mockup */}
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={viewportHero}
            variants={heroSlideIn}
            className="relative"
          >
            <div
              className={cn(
                "w-full rounded-xl border-2 border-black overflow-hidden",
                "shadow-lg bg-white"
              )}
            >
              <Image
                src="/dashboard.svg"
                alt="Syllabal Dashboard - AI language learning companion interface"
                width={600}
                height={450}
                priority
                className="w-full h-auto"
              />
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
