"use client";

import { useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { NAV_LINKS, BRAND } from "@/lib/constants";
import { modalOverlay, modalContent } from "@/lib/motion";
import { trackEvent, EVENTS } from "@/lib/analytics";
import { cn } from "@/lib/utils";

function CloseIcon({ className }: { className?: string }) {
  return (
    <svg
      className={cn("h-6 w-6", className)}
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth={2}
      aria-hidden="true"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M6 18L18 6M6 6l12 12"
      />
    </svg>
  );
}

interface MobileNavModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function MobileNavModal({ isOpen, onClose }: MobileNavModalProps) {
  const modalRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  // Focus trap and keyboard handling
  useEffect(() => {
    if (!isOpen) return;

    // Focus close button when modal opens
    closeButtonRef.current?.focus();

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      }

      // Focus trap
      if (e.key === "Tab" && modalRef.current) {
        const focusableElements = modalRef.current.querySelectorAll<HTMLElement>(
          'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
        );
        const firstElement = focusableElements[0];
        const lastElement = focusableElements[focusableElements.length - 1];

        if (e.shiftKey && document.activeElement === firstElement) {
          e.preventDefault();
          lastElement?.focus();
        } else if (!e.shiftKey && document.activeElement === lastElement) {
          e.preventDefault();
          firstElement?.focus();
        }
      }
    };

    // Prevent body scroll when modal is open
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = "";
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, onClose]);

  const handleNavClick = (sectionId: string) => {
    trackEvent(EVENTS.NAV_ANCHOR_CLICKED, { section_id: sectionId });
    onClose();
  };

  const handleBackdropClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          id="mobile-menu"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation menu"
          ref={modalRef}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 lg:hidden"
          initial="hidden"
          animate="visible"
          exit="exit"
          variants={modalOverlay}
          onClick={handleBackdropClick}
        >
          {/* Backdrop */}
          <div
            className="absolute inset-0 bg-black/50 backdrop-blur-sm"
            aria-hidden="true"
          />

          {/* Close button in top right */}
          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            className={cn(
              "absolute right-4 top-4 z-10 flex h-10 w-10 items-center justify-center rounded-lg bg-white",
              "border-2 border-black transition-colors hover:bg-zinc-100",
              "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-coral"
            )}
            aria-label="Close menu"
          >
            <CloseIcon />
          </button>

          {/* Modal Card */}
          <motion.div
            variants={modalContent}
            className={cn(
              "relative w-full max-w-[400px] rounded-xl border-2 border-black bg-white p-6",
              "shadow-xl"
            )}
          >
            <nav className="flex flex-col items-center gap-6">
              {NAV_LINKS.map((link) => (
                <a
                  key={link.id}
                  href={link.href}
                  onClick={() => handleNavClick(link.id)}
                  className={cn(
                    "text-lg font-medium text-black transition-colors hover:text-coral",
                    "font-[var(--font-epilogue)]"
                  )}
                >
                  {link.label}
                </a>
              ))}

              <Button
                variant="coral"
                size="xl"
                className="mt-2 w-full"
                asChild
              >
                <a href={BRAND.appUrl}>Start for free</a>
              </Button>
            </nav>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
