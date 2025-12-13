"use client";

import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Card, CardTitle, CardBody } from "@/components/ui/card";
import { fadeInUp, staggerContainer } from "@/lib/motion";
import { BRAND, LANGUAGES, SCENARIOS, type Language, type Scenario } from "@/lib/constants";

interface WelcomeViewProps {
  selectedLanguage: Language;
  selectedScenario: Scenario;
  onConnect: () => void;
  onBack: () => void;
  connecting: boolean;
}

export function WelcomeView({
  selectedLanguage,
  selectedScenario,
  onConnect,
  onBack,
  connecting,
}: WelcomeViewProps) {
  const language = LANGUAGES.find((l) => l.id === selectedLanguage);
  const scenario = SCENARIOS.find((s) => s.id === selectedScenario);

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-off-white p-4">
      <motion.div
        variants={staggerContainer}
        initial="hidden"
        animate="visible"
        className="w-full max-w-md"
      >
        {/* Back button */}
        <motion.div variants={fadeInUp} className="mb-6">
          <Button
            variant="ghost"
            onClick={onBack}
            className="gap-2 text-zinc-600 hover:text-dark"
          >
            <ArrowLeftIcon className="h-4 w-4" />
            Back to Scenarios
          </Button>
        </motion.div>

        <motion.div variants={fadeInUp}>
          <Card background="white" className="text-center shadow-lg">
            <div className="mb-6">
              <div className="mx-auto mb-4 flex h-20 w-20 items-center justify-center rounded-full bg-coral">
                <MicrophoneIcon className="h-10 w-10 text-white" />
              </div>
              <CardTitle className="text-2xl normal-case">
                Ready to Practice?
              </CardTitle>
              <p className="mt-2 text-sm text-zinc-500">
                {scenario?.icon} {scenario?.name} in {language?.flag} {language?.name}
              </p>
            </div>
            <CardBody>
              <p className="mb-6 text-zinc-600">
                Start a voice conversation with your AI language companion. Just speak naturally and practice real conversations.
              </p>
              <Button
                variant="coral"
                size="xl"
                onClick={onConnect}
                disabled={connecting}
                className="w-full"
              >
                {connecting ? (
                  <span className="flex items-center justify-center gap-2">
                    <LoadingSpinner />
                    Connecting...
                  </span>
                ) : (
                  "Start Session"
                )}
              </Button>
            </CardBody>
          </Card>
        </motion.div>

        <motion.p
          variants={fadeInUp}
          className="mt-6 text-center text-sm text-zinc-500"
        >
          Powered by {BRAND.name} AI
        </motion.p>
      </motion.div>
    </div>
  );
}

function MicrophoneIcon({ className }: { className?: string }) {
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
        d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z"
      />
    </svg>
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

function LoadingSpinner() {
  return (
    <div className="h-5 w-5 animate-spin rounded-full border-2 border-white border-t-transparent" />
  );
}
