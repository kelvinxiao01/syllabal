"use client";

import { motion } from "framer-motion";
import { Card, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { staggerContainer, fadeInUp, cardHover } from "@/lib/motion";
import { SCENARIOS, LANGUAGES, type Scenario, type Language } from "@/lib/constants";

interface ScenarioSelectionProps {
  selectedLanguage: Language;
  onSelect: (scenario: Scenario) => void;
  onBack: () => void;
}

export function ScenarioSelection({
  selectedLanguage,
  onSelect,
  onBack,
}: ScenarioSelectionProps) {
  const language = LANGUAGES.find((l) => l.id === selectedLanguage);

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-off-white p-4">
      <motion.div
        variants={staggerContainer}
        initial="hidden"
        animate="visible"
        className="w-full max-w-3xl"
      >
        {/* Back button */}
        <motion.div variants={fadeInUp} className="mb-6">
          <Button
            variant="ghost"
            onClick={onBack}
            className="gap-2 text-zinc-600 hover:text-dark"
          >
            <ArrowLeftIcon className="h-4 w-4" />
            Back to Languages
          </Button>
        </motion.div>

        {/* Header */}
        <motion.div variants={fadeInUp} className="mb-8 text-center">
          <h1 className="text-3xl font-bold text-dark">Choose a Scenario</h1>
          <p className="mt-2 text-zinc-600">
            Practice {language?.name} in a real-world situation
          </p>
        </motion.div>

        {/* Scenario cards */}
        <div className="grid gap-4 sm:grid-cols-3">
          {SCENARIOS.map((scenario) => (
            <motion.div key={scenario.id} variants={fadeInUp}>
              <motion.button
                onClick={() => onSelect(scenario.id)}
                className="w-full text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-coral focus-visible:ring-offset-2 rounded-xl"
                whileHover={cardHover}
              >
                <Card
                  background={scenario.background}
                  className="flex h-40 flex-col items-center justify-center cursor-pointer"
                >
                  <span className="text-5xl mb-3" role="img" aria-label={scenario.name}>
                    {scenario.icon}
                  </span>
                  <CardTitle className="text-lg normal-case">
                    {scenario.name}
                  </CardTitle>
                </Card>
              </motion.button>
            </motion.div>
          ))}
        </div>
      </motion.div>
    </div>
  );
}

function ArrowLeftIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      fill="none"
      stroke="currentColor"
      viewBox="0 0 24 24"
      aria-hidden="true"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M10 19l-7-7m0 0l7-7m-7 7h18"
      />
    </svg>
  );
}
