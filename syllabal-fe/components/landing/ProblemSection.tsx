"use client";

import { motion } from "framer-motion";
import { SectionWrapper } from "@/components/ui/SectionWrapper";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { Card } from "@/components/ui/Card";
import { PROBLEM } from "@/lib/constants";
import { staggerContainer, fadeInUp, viewportOnce } from "@/lib/motion";
import { cn } from "@/lib/utils";

function XCircleIcon({ className }: { className?: string }) {
  return (
    <svg
      className={cn("h-8 w-8", className)}
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth={2}
      aria-hidden="true"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z"
      />
    </svg>
  );
}

export function ProblemSection() {
  return (
    <SectionWrapper id="problem" background="white" animate={false}>
      <div className="flex flex-col items-center gap-6 text-center">
        <SectionLabel>{PROBLEM.label}</SectionLabel>

        <h2
          className={cn(
            "max-w-3xl text-3xl font-bold uppercase tracking-tight text-black",
            "md:text-4xl lg:text-5xl",
            "font-[var(--font-epilogue)]"
          )}
        >
          {PROBLEM.heading}
        </h2>

        <p
          className={cn(
            "max-w-2xl text-lg text-zinc-600",
            "font-[var(--font-epilogue)]"
          )}
        >
          {PROBLEM.subheading}
        </p>

        <motion.div
          className="mt-8 grid w-full gap-6 md:grid-cols-2 lg:grid-cols-3"
          initial="hidden"
          whileInView="visible"
          viewport={viewportOnce}
          variants={staggerContainer}
        >
          {PROBLEM.cards.map((card) => (
            <motion.div key={card.id} variants={fadeInUp}>
              <Card background="white" className="h-full">
                <Card.Header>
                  <XCircleIcon className="text-coral" />
                </Card.Header>
                <Card.Title className="mb-3">{card.title}</Card.Title>
                <Card.Body>{card.body}</Card.Body>
              </Card>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </SectionWrapper>
  );
}
