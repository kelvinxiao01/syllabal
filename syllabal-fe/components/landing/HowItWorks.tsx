"use client";

import Image from "next/image";
import { motion } from "framer-motion";
import { SectionWrapper } from "@/components/ui/SectionWrapper";
import { HOW_IT_WORKS } from "@/lib/constants";
import {
  slideInFromRight,
  slideInFromLeft,
  fadeInUp,
  viewportOnce,
} from "@/lib/motion";
import { cn } from "@/lib/utils";

const stepImages = [
  "/examples/onboarding.png",
  "/examples/adapt-practice.png",
  "/examples/visualize-learning.png",
];

export function HowItWorks() {
  return (
    <SectionWrapper id="how-it-works" background="white" animate={false}>
      <div className="flex flex-col gap-16 lg:gap-24">
        {HOW_IT_WORKS.steps.map((step, index) => {
          const isTextLeft = step.layout === "text-left";
          const slideVariant = isTextLeft ? slideInFromRight : slideInFromLeft;

          return (
            <div
              key={step.id}
              className={cn(
                "grid items-center gap-8 lg:grid-cols-2 lg:gap-12",
                !isTextLeft && "lg:[direction:rtl]"
              )}
            >
              {/* Text Content */}
              <motion.div
                initial="hidden"
                whileInView="visible"
                viewport={viewportOnce}
                variants={fadeInUp}
                className={cn("flex flex-col gap-4", !isTextLeft && "lg:[direction:ltr]")}
              >
                <span className="text-sm font-semibold uppercase tracking-wider text-coral font-[var(--font-lexend-mega)]">
                  STEP {step.order}
                </span>
                <h3
                  className={cn(
                    "text-2xl font-bold uppercase tracking-tight text-black",
                    "md:text-3xl lg:text-4xl",
                    "font-[var(--font-epilogue)]"
                  )}
                >
                  {step.heading}
                </h3>
                <p
                  className={cn(
                    "text-lg text-zinc-600",
                    "font-[var(--font-epilogue)]"
                  )}
                >
                  {step.body}
                </p>
              </motion.div>

              {/* Visual */}
              <motion.div
                initial="hidden"
                whileInView="visible"
                viewport={viewportOnce}
                variants={slideVariant}
                className={cn(!isTextLeft && "lg:[direction:ltr]")}
              >
                <div className="w-full overflow-hidden rounded-xl">
                  <Image
                    src={stepImages[index]}
                    alt={step.heading}
                    width={600}
                    height={450}
                    className="w-full h-auto"
                  />
                </div>
              </motion.div>
            </div>
          );
        })}
      </div>
    </SectionWrapper>
  );
}
