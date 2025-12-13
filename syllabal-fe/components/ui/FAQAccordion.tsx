"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";
import { accordionContent, chevronRotate, TIMING } from "@/lib/motion";
import { trackEvent, EVENTS } from "@/lib/analytics";

interface FAQAccordionItemProps {
  id: string;
  question: string;
  answer: string;
  isOpen: boolean;
  onToggle: () => void;
}

function ChevronIcon({ className }: { className?: string }) {
  return (
    <svg
      className={cn("h-5 w-5", className)}
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth={2}
      aria-hidden="true"
    >
      <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
    </svg>
  );
}

function FAQAccordionItem({
  id,
  question,
  answer,
  isOpen,
  onToggle,
}: FAQAccordionItemProps) {
  const answerId = `faq-answer-${id}`;
  const buttonId = `faq-button-${id}`;

  return (
    <div
      className={cn(
        "rounded-xl border-2 border-black bg-white overflow-hidden",
        "transition-all duration-200",
        "hover:border-coral hover:shadow-lg hover:-translate-y-0.5"
      )}
    >
      <button
        id={buttonId}
        onClick={onToggle}
        aria-expanded={isOpen}
        aria-controls={answerId}
        className={cn(
          "group flex w-full items-center justify-between gap-4 px-6 py-5 text-left cursor-pointer",
          "transition-all duration-200 hover:bg-zinc-50",
          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-coral focus-visible:ring-inset"
        )}
      >
        <span className="text-base font-bold uppercase tracking-tight text-black font-[var(--font-epilogue)]">
          {question}
        </span>
        <motion.span
          className={cn(
            "flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-yellow",
            "transition-all duration-200",
            "group-hover:bg-coral group-hover:shadow-md group-hover:scale-110"
          )}
          variants={chevronRotate}
          animate={isOpen ? "open" : "closed"}
          transition={{ duration: TIMING.fast }}
        >
          <ChevronIcon className="text-black transition-colors duration-200 group-hover:text-white" />
        </motion.span>
      </button>

      <AnimatePresence initial={false}>
        {isOpen && (
          <motion.div
            id={answerId}
            role="region"
            aria-labelledby={buttonId}
            initial="hidden"
            animate="visible"
            exit="hidden"
            variants={accordionContent}
            className="overflow-hidden"
          >
            <div className="px-6 pb-5 text-base text-zinc-700 font-[var(--font-epilogue)]">
              {answer}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

interface FAQAccordionProps {
  items: readonly {
    readonly id: string;
    readonly title: string;
    readonly answer: string;
  }[];
  className?: string;
}

export function FAQAccordion({ items, className }: FAQAccordionProps) {
  const [openItems, setOpenItems] = useState<Set<string>>(new Set());

  const toggleItem = (id: string, title: string) => {
    setOpenItems((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
        trackEvent(EVENTS.FAQ_QUESTION_CLOSED, { question_id: id });
      } else {
        next.add(id);
        trackEvent(EVENTS.FAQ_QUESTION_OPENED, {
          question_id: id,
          question_title: title,
        });
      }
      return next;
    });
  };

  return (
    <div className={cn("flex flex-col gap-4", className)}>
      {items.map((item) => (
        <FAQAccordionItem
          key={item.id}
          id={item.id}
          question={item.title}
          answer={item.answer}
          isOpen={openItems.has(item.id)}
          onToggle={() => toggleItem(item.id, item.title)}
        />
      ))}
    </div>
  );
}
