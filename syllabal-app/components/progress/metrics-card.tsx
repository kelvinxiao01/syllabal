"use client";

import { motion } from "framer-motion";
import { Card } from "@/components/ui/card";
import { fadeInUp } from "@/lib/motion";

interface MetricsCardProps {
  title: string;
  value: string;
  subtitle?: string;
  background?: "white" | "yellow" | "mint" | "purple" | "peach";
  icon?: React.ReactNode;
}

export function MetricsCard({
  title,
  value,
  subtitle,
  background = "white",
  icon,
}: MetricsCardProps) {
  return (
    <motion.div variants={fadeInUp}>
      <Card background={background} className="h-full">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-sm font-medium uppercase tracking-wide text-dark/60">
              {title}
            </p>
            <p className="mt-1 text-3xl font-bold text-dark">{value}</p>
            {subtitle && (
              <p className="mt-1 text-sm text-dark/60">{subtitle}</p>
            )}
          </div>
          {icon && (
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-black/10">
              {icon}
            </div>
          )}
        </div>
      </Card>
    </motion.div>
  );
}
