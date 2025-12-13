"use client";

import { cn } from "@/lib/utils";
import { motion, type Variants } from "framer-motion";
import { fadeInUp, viewportOnce } from "@/lib/motion";

interface SectionWrapperProps {
  id?: string;
  children: React.ReactNode;
  className?: string;
  background?: "white" | "off-white" | "mint" | "yellow" | "purple" | "peach";
  animate?: boolean;
  variants?: Variants;
}

const backgroundClasses = {
  white: "bg-white",
  "off-white": "bg-off-white",
  mint: "bg-mint",
  yellow: "bg-yellow",
  purple: "bg-purple",
  peach: "bg-peach",
} as const;

export function SectionWrapper({
  id,
  children,
  className,
  background = "off-white",
  animate = true,
  variants = fadeInUp,
}: SectionWrapperProps) {
  const Wrapper = animate ? motion.section : "section";
  const props = animate
    ? {
        initial: "hidden",
        whileInView: "visible",
        viewport: viewportOnce,
        variants,
      }
    : {};

  return (
    <Wrapper
      id={id}
      className={cn(
        "w-full py-16 md:py-20 lg:py-24",
        backgroundClasses[background],
        className
      )}
      {...props}
    >
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
        {children}
      </div>
    </Wrapper>
  );
}
