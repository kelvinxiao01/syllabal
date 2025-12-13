import { cn } from "@/lib/utils";

interface SectionLabelProps {
  children: React.ReactNode;
  className?: string;
}

export function SectionLabel({ children, className }: SectionLabelProps) {
  return (
    <span
      className={cn(
        "relative inline-flex items-center",
        "bg-peach border-2 border-black",
        "px-5 py-2",
        "text-sm font-bold uppercase tracking-wider text-black leading-none",
        "font-[var(--font-lexend-mega)]",
        // Shadow using box-shadow offset to bottom-right
        "shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]",
        className
      )}
    >
      {children}
    </span>
  );
}
