"use client";

import { motion } from "framer-motion";
import { MetricsCard } from "./metrics-card";
import { SectionLabel } from "@/components/ui/section-label";
import { Card, CardTitle, CardBody } from "@/components/ui/card";
import { staggerContainer } from "@/lib/motion";

// Mock data for demonstration
const mockMetrics = {
  totalSessions: 3,
  totalTime: "45 min",
  uniqueWords: 120,
  avgConfidence: "72%",
  totalTurns: 74,
  vocabularyDiversity: "0.68",
};

export function ProgressDashboard() {
  return (
    <div className="space-y-8">
      {/* Demo data notice */}
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-dark">Your Progress</h1>
        <SectionLabel>Demo Data</SectionLabel>
      </div>

      {/* Backend required notice */}
      <Card background="yellow" className="border-yellow-600">
        <CardTitle className="text-lg normal-case">
          Full Analytics Coming Soon
        </CardTitle>
        <CardBody>
          <p className="text-dark/80">
            Progress tracking requires backend integration. The metrics below are
            demonstration data. Once connected to Supabase, you&apos;ll see your real
            conversation metrics here.
          </p>
        </CardBody>
      </Card>

      {/* Metrics grid */}
      <motion.div
        variants={staggerContainer}
        initial="hidden"
        animate="visible"
        className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
      >
        <MetricsCard
          title="Total Sessions"
          value={mockMetrics.totalSessions.toString()}
          subtitle="conversations completed"
          background="mint"
          icon={<SessionIcon className="h-5 w-5 text-dark" />}
        />
        <MetricsCard
          title="Speaking Time"
          value={mockMetrics.totalTime}
          subtitle="total practice time"
          background="peach"
          icon={<ClockIcon className="h-5 w-5 text-dark" />}
        />
        <MetricsCard
          title="Vocabulary"
          value={mockMetrics.uniqueWords.toString()}
          subtitle="unique words used"
          background="purple"
          icon={<BookIcon className="h-5 w-5 text-dark" />}
        />
        <MetricsCard
          title="Confidence"
          value={mockMetrics.avgConfidence}
          subtitle="average score"
          background="yellow"
          icon={<StarIcon className="h-5 w-5 text-dark" />}
        />
        <MetricsCard
          title="Total Turns"
          value={mockMetrics.totalTurns.toString()}
          subtitle="conversation exchanges"
          background="white"
          icon={<ChatIcon className="h-5 w-5 text-dark" />}
        />
        <MetricsCard
          title="Diversity"
          value={mockMetrics.vocabularyDiversity}
          subtitle="vocabulary diversity ratio"
          background="mint"
          icon={<ChartIcon className="h-5 w-5 text-dark" />}
        />
      </motion.div>
    </div>
  );
}

function SessionIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z"
      />
    </svg>
  );
}

function ClockIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
      />
    </svg>
  );
}

function BookIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"
      />
    </svg>
  );
}

function StarIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z"
      />
    </svg>
  );
}

function ChatIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
      />
    </svg>
  );
}

function ChartIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
      />
    </svg>
  );
}
