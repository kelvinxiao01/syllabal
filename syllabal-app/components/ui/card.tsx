"use client";

import * as React from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { cardHover } from "@/lib/motion";

type CardBackground = "white" | "yellow" | "mint" | "purple" | "peach" | "coral";

const backgroundColors: Record<CardBackground, string> = {
  white: "bg-white",
  yellow: "bg-yellow",
  mint: "bg-mint",
  purple: "bg-purple",
  peach: "bg-peach",
  coral: "bg-coral",
};

interface CardProps {
  background?: CardBackground;
  hover?: boolean;
  children: React.ReactNode;
  className?: string;
}

const Card = React.forwardRef<HTMLDivElement, CardProps>(
  ({ className, background = "white", hover = false, children }, ref) => {
    const bgClass = backgroundColors[background];

    if (hover) {
      return (
        <motion.div
          ref={ref}
          className={cn(
            "rounded-xl border-2 border-black p-6",
            bgClass,
            className
          )}
          whileHover={cardHover}
        >
          {children}
        </motion.div>
      );
    }

    return (
      <div
        ref={ref}
        className={cn(
          "rounded-xl border-2 border-black p-6",
          bgClass,
          className
        )}
      >
        {children}
      </div>
    );
  }
);
Card.displayName = "Card";

const CardHeader = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div ref={ref} className={cn("mb-4", className)} {...props} />
));
CardHeader.displayName = "CardHeader";

const CardTitle = React.forwardRef<
  HTMLHeadingElement,
  React.HTMLAttributes<HTMLHeadingElement>
>(({ className, ...props }, ref) => (
  <h3
    ref={ref}
    className={cn(
      "text-xl font-bold uppercase tracking-tight text-dark",
      className
    )}
    {...props}
  />
));
CardTitle.displayName = "CardTitle";

const CardBody = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div ref={ref} className={cn("text-dark/80", className)} {...props} />
));
CardBody.displayName = "CardBody";

const CardVisual = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn(
      "mt-4 overflow-hidden rounded-lg border-2 border-black",
      className
    )}
    {...props}
  />
));
CardVisual.displayName = "CardVisual";

export { Card, CardHeader, CardTitle, CardBody, CardVisual };
