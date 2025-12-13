"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { ASSISTANT_STATES, STATE_COLORS, type AssistantState } from "@/lib/constants";
import { pulseAnimation } from "@/lib/motion";

interface StateIndicatorProps {
  state: AssistantState;
  className?: string;
}

export function StateIndicator({ state, className }: StateIndicatorProps) {
  const stateText = ASSISTANT_STATES[state];
  const colorClass = STATE_COLORS[state];
  const isActive = ["connecting", "initializing", "listening", "thinking", "speaking"].includes(state);

  return (
    <div
      className={cn("flex items-center gap-3", className)}
      role="status"
      aria-live="polite"
    >
      <motion.div
        className={cn("h-3 w-3 rounded-full", colorClass)}
        variants={pulseAnimation}
        animate={isActive ? "pulse" : "idle"}
      />
      <span className="text-sm font-medium text-white">{stateText}</span>
    </div>
  );
}
