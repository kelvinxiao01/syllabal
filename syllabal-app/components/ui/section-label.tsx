import * as React from "react";
import { cn } from "@/lib/utils";

interface SectionLabelProps extends React.HTMLAttributes<HTMLSpanElement> {
  children: React.ReactNode;
}

const SectionLabel = React.forwardRef<HTMLSpanElement, SectionLabelProps>(
  ({ className, children, ...props }, ref) => {
    return (
      <span
        ref={ref}
        className={cn(
          "inline-flex items-center rounded-md border-2 border-black bg-peach px-3 py-1",
          "font-lexend-mega text-xs font-bold uppercase tracking-wide text-dark",
          "shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]",
          className
        )}
        {...props}
      >
        {children}
      </span>
    );
  }
);
SectionLabel.displayName = "SectionLabel";

export { SectionLabel };
