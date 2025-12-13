"use client";

import { SectionWrapper } from "@/components/ui/SectionWrapper";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { FAQAccordion } from "@/components/ui/FAQAccordion";
import { FAQ as FAQ_CONTENT } from "@/lib/constants";
import { cn } from "@/lib/utils";

export function FAQ() {
  return (
    <SectionWrapper id="faq" background="off-white" animate={false}>
      <div className="flex flex-col items-center gap-6 text-center">
        <SectionLabel>{FAQ_CONTENT.label}</SectionLabel>

        <h2
          className={cn(
            "max-w-3xl text-3xl font-bold uppercase tracking-tight text-black",
            "md:text-4xl lg:text-5xl",
            "font-[var(--font-epilogue)]"
          )}
        >
          {FAQ_CONTENT.heading}
        </h2>

        <p
          className={cn(
            "max-w-2xl text-lg text-zinc-600",
            "font-[var(--font-epilogue)]"
          )}
        >
          {FAQ_CONTENT.subheading}
        </p>

        <div className="mt-8 w-full max-w-3xl">
          <FAQAccordion items={FAQ_CONTENT.questions} />
        </div>
      </div>
    </SectionWrapper>
  );
}
