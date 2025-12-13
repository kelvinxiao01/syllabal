"use client";

import { motion } from "framer-motion";
import { SectionWrapper } from "@/components/ui/SectionWrapper";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/button";
import { PRICING, BRAND } from "@/lib/constants";
import { staggerContainer, fadeInUp, viewportOnce } from "@/lib/motion";
import { trackEvent, EVENTS } from "@/lib/analytics";
import { cn } from "@/lib/utils";

type CardBackground = "yellow" | "mint" | "peach";

const backgroundMap: Record<string, CardBackground> = {
  yellow: "yellow",
  mint: "mint",
  peach: "peach",
};

function StarIcon({ className }: { className?: string }) {
  return (
    <svg
      className={cn("h-4 w-4 flex-shrink-0", className)}
      fill="currentColor"
      viewBox="0 0 20 20"
      aria-hidden="true"
    >
      <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
    </svg>
  );
}

export function Pricing() {
  const handlePlanClick = (tier: string) => {
    trackEvent(EVENTS.PRICING_PLAN_SELECTED, { tier });
  };

  return (
    <SectionWrapper id="pricing" background="white" animate={false}>
      <div className="flex flex-col items-center gap-6 text-center">
        <SectionLabel>{PRICING.label}</SectionLabel>

        <h2
          className={cn(
            "max-w-3xl text-3xl font-bold uppercase tracking-tight text-black",
            "md:text-4xl lg:text-5xl",
            "font-[var(--font-epilogue)]"
          )}
        >
          {PRICING.heading}
        </h2>

        <p
          className={cn(
            "max-w-2xl text-lg text-zinc-600",
            "font-[var(--font-epilogue)]"
          )}
        >
          {PRICING.subheading}
        </p>

        <motion.div
          className="mt-8 grid w-full items-stretch gap-6 md:grid-cols-2 lg:grid-cols-3"
          initial="hidden"
          whileInView="visible"
          viewport={viewportOnce}
          variants={staggerContainer}
        >
          {PRICING.plans.map((plan) => {
            const isRecommended = "recommended" in plan && plan.recommended;
            const recommendedLabel =
              "recommendedLabel" in plan ? plan.recommendedLabel : "";

            return (
              <motion.div
                key={plan.id}
                variants={fadeInUp}
                className={cn(
                  "relative",
                  isRecommended && "lg:-my-4 lg:scale-105 z-10"
                )}
              >
                {/* Recommended Badge */}
                {isRecommended && (
                  <div className="absolute -top-3 left-1/2 z-20 -translate-x-1/2">
                    <span
                      className={cn(
                        "inline-block rounded-full bg-coral px-4 py-1.5",
                        "text-xs font-bold uppercase tracking-wide text-white",
                        "shadow-md border-2 border-black",
                        "font-[var(--font-epilogue)]"
                      )}
                    >
                      {recommendedLabel}
                    </span>
                  </div>
                )}

                <Card
                  background={backgroundMap[plan.background] || "yellow"}
                  className={cn(
                    "flex h-full flex-col text-left",
                    isRecommended &&
                      "ring-4 ring-coral ring-offset-2 shadow-xl"
                  )}
                >
                  {/* Plan Header */}
                  <div className={cn("mb-4", isRecommended && "pt-2")}>
                    <h3
                      className={cn(
                        "text-xl font-bold uppercase tracking-tight text-black",
                        "font-[var(--font-epilogue)]"
                      )}
                    >
                      {plan.tier}
                    </h3>
                    <p
                      className={cn(
                        "mt-1 text-sm text-zinc-600",
                        "font-[var(--font-epilogue)]"
                      )}
                    >
                      {plan.description}
                    </p>
                  </div>

                  {/* Price */}
                  <div className="mb-6">
                    <span
                      className={cn(
                        "text-4xl font-bold text-black",
                        "font-[var(--font-epilogue)]"
                      )}
                    >
                      {plan.price}
                    </span>
                    <span
                      className={cn(
                        "text-sm font-medium text-zinc-600",
                        "font-[var(--font-epilogue)]"
                      )}
                    >
                      {plan.frequency}
                    </span>
                  </div>

                  {/* Includes */}
                  <div className="mb-6 flex-1">
                    <p
                      className={cn(
                        "mb-3 text-xs font-semibold uppercase tracking-wider text-black",
                        "font-[var(--font-epilogue)]"
                      )}
                    >
                      INCLUDES:
                    </p>
                    <ul className="flex flex-col gap-2">
                      {plan.includes.map((item, index) => (
                        <li
                          key={index}
                          className="flex items-start gap-2 text-sm text-zinc-700 font-[var(--font-epilogue)]"
                        >
                          <StarIcon className="mt-0.5 text-coral" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* CTA */}
                  <Button
                    variant="coral"
                    size="lg"
                    className="w-full"
                    asChild
                    onClick={() => handlePlanClick(plan.tier)}
                  >
                    <a href={BRAND.appUrl}>
                      {isRecommended ? "Get started" : "Start for free"}
                    </a>
                  </Button>
                </Card>
              </motion.div>
            );
          })}
        </motion.div>
      </div>
    </SectionWrapper>
  );
}
