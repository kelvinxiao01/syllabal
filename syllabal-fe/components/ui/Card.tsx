"use client";

import { cn } from "@/lib/utils";
import { motion, type HTMLMotionProps } from "framer-motion";
import { cardHover } from "@/lib/motion";

type BackgroundColor = "white" | "yellow" | "mint" | "purple" | "peach";

interface CardProps extends Omit<HTMLMotionProps<"div">, "children"> {
  children: React.ReactNode;
  background?: BackgroundColor;
  hover?: boolean;
  className?: string;
}

const backgroundClasses: Record<BackgroundColor, string> = {
  white: "bg-white",
  yellow: "bg-yellow",
  mint: "bg-mint",
  purple: "bg-purple",
  peach: "bg-peach",
};

export function Card({
  children,
  background = "white",
  hover = true,
  className,
  ...props
}: CardProps) {
  return (
    <motion.div
      className={cn(
        "rounded-xl border-2 border-black p-6",
        backgroundClasses[background],
        className
      )}
      whileHover={hover ? cardHover : undefined}
      {...props}
    >
      {children}
    </motion.div>
  );
}

// Card subcomponents for flexible composition
Card.Header = function CardHeader({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return <div className={cn("mb-3", className)}>{children}</div>;
};

Card.Title = function CardTitle({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <h3
      className={cn(
        "text-lg font-bold uppercase tracking-tight text-black",
        "font-[var(--font-epilogue)]",
        className
      )}
    >
      {children}
    </h3>
  );
};

Card.Body = function CardBody({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <p
      className={cn(
        "text-base text-zinc-700",
        "font-[var(--font-epilogue)]",
        className
      )}
    >
      {children}
    </p>
  );
};

Card.Visual = function CardVisual({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return <div className={cn("mt-4", className)}>{children}</div>;
};
