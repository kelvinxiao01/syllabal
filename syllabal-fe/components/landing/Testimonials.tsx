"use client";

import { motion } from "framer-motion";
import { SectionWrapper } from "@/components/ui/SectionWrapper";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { Card } from "@/components/ui/Card";
import { StarRating } from "@/components/ui/StarRating";
import { TESTIMONIALS } from "@/lib/constants";
import { staggerContainer, fadeInUp, viewportOnce } from "@/lib/motion";
import { cn } from "@/lib/utils";

type CardBackground = "yellow" | "mint" | "peach";

const backgroundMap: Record<string, CardBackground> = {
  yellow: "yellow",
  mint: "mint",
  peach: "peach",
};

export function Testimonials() {
  return (
    <SectionWrapper id="testimonials" background="off-white" animate={false}>
      <div className="flex flex-col items-center gap-6 text-center">
        <SectionLabel>{TESTIMONIALS.label}</SectionLabel>

        <h2
          className={cn(
            "max-w-3xl text-3xl font-bold uppercase tracking-tight text-black",
            "md:text-4xl lg:text-5xl",
            "font-[var(--font-epilogue)]"
          )}
        >
          {TESTIMONIALS.heading}
        </h2>

        <p
          className={cn(
            "max-w-2xl text-lg text-zinc-600",
            "font-[var(--font-epilogue)]"
          )}
        >
          {TESTIMONIALS.subheading}
        </p>

        <motion.div
          className="mt-8 grid w-full gap-6 md:grid-cols-2 lg:grid-cols-3"
          initial="hidden"
          whileInView="visible"
          viewport={viewportOnce}
          variants={staggerContainer}
        >
          {TESTIMONIALS.cards.map((testimonial) => (
            <motion.div key={testimonial.id} variants={fadeInUp}>
              <Card
                background={backgroundMap[testimonial.background] || "yellow"}
                className="h-full text-left"
              >
                <StarRating
                  count={testimonial.stars as 1 | 2 | 3 | 4 | 5}
                  className="mb-4"
                />
                <blockquote
                  className={cn(
                    "mb-4 text-base italic text-zinc-700",
                    "font-[var(--font-epilogue)]"
                  )}
                >
                  &ldquo;{testimonial.quote}&rdquo;
                </blockquote>
                <p
                  className={cn(
                    "text-sm font-semibold text-black",
                    "font-[var(--font-epilogue)]"
                  )}
                >
                  — {testimonial.name}
                </p>
              </Card>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </SectionWrapper>
  );
}
