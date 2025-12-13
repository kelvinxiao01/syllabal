"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { MetricsCard } from "@/components/progress/metrics-card";
import { Card, CardTitle, CardBody } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { staggerContainer } from "@/lib/motion";
import type { SessionMetrics } from "@/lib/types/metrics";

function formatDuration(seconds: number): string {
  if (!seconds || seconds <= 0) return "0s";
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return mins > 0 ? `${mins}m ${secs}s` : `${secs}s`;
}

function formatPercent(value: number): string {
  if (!value && value !== 0) return "0%";
  return `${Math.round(value * 100)}%`;
}

function formatResponseTime(seconds: number): string {
  if (!seconds || seconds <= 0) return "0s";
  return `${seconds.toFixed(1)}s`;
}

const MAX_RETRIES = 10;
const RETRY_DELAY_MS = 1000;

export function SessionStats() {
  const router = useRouter();
  const [metrics, setMetrics] = useState<SessionMetrics | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [retryCount, setRetryCount] = useState(0);
  // Capture the time when user navigates to this page (session just ended)
  const [sessionEndTime] = useState(() => new Date().toISOString());

  const fetchMetrics = useCallback(async (currentRetry: number) => {
    try {
      const response = await fetch("/api/metrics");

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Failed to fetch metrics");
      }

      const data: SessionMetrics = await response.json();

      // Check if this data is from AFTER the session ended (fresh data)
      if (data.created_at && new Date(data.created_at) > new Date(sessionEndTime)) {
        // Fresh data - show it!
        setMetrics(data);
        setLoading(false);
      } else if (currentRetry < MAX_RETRIES) {
        // Data is stale (from previous session), retry after delay
        setTimeout(() => {
          setRetryCount(currentRetry + 1);
        }, RETRY_DELAY_MS);
      } else {
        // Timed out waiting for fresh data
        setError("Timed out waiting for session data. The backend may still be processing.");
        setLoading(false);
      }
    } catch (err) {
      console.error("Error fetching metrics:", err);
      setError(err instanceof Error ? err.message : "Failed to load session data");
      setLoading(false);
    }
  }, [sessionEndTime]);

  useEffect(() => {
    fetchMetrics(retryCount);
  }, [retryCount, fetchMetrics]);

  const handleNewSession = () => {
    router.push("/session");
  };

  const handleGoHome = () => {
    router.push("/");
  };

  if (loading) {
    return (
      <div className="flex min-h-screen flex-col bg-off-white p-4">
        <div className="mx-auto w-full max-w-4xl space-y-8 py-8">
          <div className="text-center space-y-2">
            <h1 className="text-2xl font-bold text-dark">Analyzing Your Session...</h1>
            <p className="text-dark/60">Please wait while we process your conversation</p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {[...Array(6)].map((_, i) => (
              <Card key={i} background="white" className="h-24 animate-pulse">
                <div className="h-full bg-zinc-200/50 rounded-lg" />
              </Card>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-off-white p-4">
        <Card background="peach" className="w-full max-w-md border-2 border-red-400">
          <CardTitle className="text-lg text-red-600">Error Loading Results</CardTitle>
          <CardBody>
            <p className="mb-4 text-dark/80">{error}</p>
            <div className="flex gap-3">
              <Button variant="primary" onClick={() => { setRetryCount(0); setError(null); setLoading(true); }}>
                Retry
              </Button>
              <Button variant="secondary" onClick={handleGoHome}>
                Go Home
              </Button>
            </div>
          </CardBody>
        </Card>
      </div>
    );
  }

  if (!metrics) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-off-white p-4">
        <Card background="yellow" className="w-full max-w-md">
          <CardTitle className="text-lg">No Session Data</CardTitle>
          <CardBody>
            <p className="mb-4 text-dark/80">
              No session data available. Start a new session to see your results.
            </p>
            <Button variant="primary" onClick={handleNewSession}>
              Start Session
            </Button>
          </CardBody>
        </Card>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-off-white p-4">
      <div className="mx-auto w-full max-w-4xl space-y-8 py-8">
        {/* Header */}
        <div className="text-center space-y-2">
          <h1 className="text-3xl font-bold text-dark">Session Complete!</h1>
          <p className="text-lg text-dark/70">Great practice session. Here are your results:</p>
        </div>

        {/* Metrics Grid */}
        <motion.div
          variants={staggerContainer}
          initial="hidden"
          animate="visible"
          className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
        >
          <MetricsCard
            title="Session Duration"
            value={formatDuration(metrics.total_conversation_time)}
            subtitle="total conversation time"
            background="mint"
            icon={<ClockIcon className="h-5 w-5 text-dark" />}
          />
          <MetricsCard
            title="Speaking Time"
            value={formatDuration(metrics.user_speaking_time)}
            subtitle="time you spent speaking"
            background="peach"
            icon={<MicIcon className="h-5 w-5 text-dark" />}
          />
          <MetricsCard
            title="Response Time"
            value={formatResponseTime(metrics.average_response_time)}
            subtitle="average response speed"
            background="purple"
            icon={<SpeedIcon className="h-5 w-5 text-dark" />}
          />
          <MetricsCard
            title="Total Turns"
            value={metrics.total_turns.toString()}
            subtitle={`${metrics.user_turns} yours, ${metrics.agent_turns} tutor`}
            background="yellow"
            icon={<ChatIcon className="h-5 w-5 text-dark" />}
          />
          <MetricsCard
            title="Vocabulary"
            value={metrics.unique_words.toString()}
            subtitle={`unique words (${formatPercent(metrics.vocabulary_diversity)} diversity)`}
            background="white"
            icon={<BookIcon className="h-5 w-5 text-dark" />}
          />
          <MetricsCard
            title="Confidence"
            value={formatPercent(metrics.transcript_confidence)}
            subtitle="speech recognition accuracy"
            background="mint"
            icon={<StarIcon className="h-5 w-5 text-dark" />}
          />
          <MetricsCard
            title="Grammar Accuracy"
            value={formatPercent(1 - (metrics.grammar_error_rate || 0))}
            subtitle="grammatical correctness"
            background="purple"
            icon={<GrammarIcon className="h-5 w-5 text-dark" />}
          />
          <MetricsCard
            title="Proper Answers"
            value={metrics.proper_answer_count.toString()}
            subtitle="substantive responses"
            background="yellow"
            icon={<CheckIcon className="h-5 w-5 text-dark" />}
          />
          <MetricsCard
            title="Follow-up Questions"
            value={metrics.follow_up_count.toString()}
            subtitle="questions you asked"
            background="peach"
            icon={<QuestionIcon className="h-5 w-5 text-dark" />}
          />
        </motion.div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center pt-4">
          <Button variant="primary" size="lg" onClick={handleNewSession}>
            Start New Session
          </Button>
          <Button variant="secondary" size="lg" onClick={handleGoHome}>
            Go Home
          </Button>
        </div>
      </div>
    </div>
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

function MicIcon({ className }: { className?: string }) {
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

function SpeedIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M13 10V3L4 14h7v7l9-11h-7z"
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

function GrammarIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
      />
    </svg>
  );
}

function CheckIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
      />
    </svg>
  );
}

function QuestionIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
      />
    </svg>
  );
}
