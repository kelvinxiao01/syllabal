"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Card, CardTitle, CardBody } from "@/components/ui/card";
import { fadeInUp } from "@/lib/motion";

interface Session {
  language: string;
  created_at: string;
  total_conversation_time: number;
  total_turns: number;
}

function formatDate(dateString: string): string {
  const date = new Date(dateString);
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function formatDuration(seconds: number): string {
  const minutes = Math.round(seconds / 60);
  if (minutes < 1) return "< 1 min";
  return `${minutes} min`;
}

function capitalizeLanguage(language: string): string {
  return language.charAt(0).toUpperCase() + language.slice(1);
}

export function RecentSessions() {
  const [sessions, setSessions] = useState<Session[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchSessions() {
      try {
        const response = await fetch("/api/recent-sessions");
        if (!response.ok) {
          throw new Error("Failed to fetch sessions");
        }
        const data = await response.json();
        setSessions(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Unknown error");
      } finally {
        setLoading(false);
      }
    }

    fetchSessions();
  }, []);

  const hasSessions = sessions.length > 0;

  return (
    <motion.div
      variants={fadeInUp}
      initial="hidden"
      animate="visible"
      className="mt-8"
    >
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-lg font-semibold text-dark">Recent Sessions</h2>
      </div>

      {loading ? (
        <Card background="white" className="text-center p-6">
          <p className="text-zinc-500">Loading sessions...</p>
        </Card>
      ) : error ? (
        <Card background="white" className="text-center p-6">
          <p className="text-red-500">Error: {error}</p>
        </Card>
      ) : hasSessions ? (
        <div className="space-y-3">
          {sessions.map((session, index) => (
            <Card
              key={`${session.created_at}-${index}`}
              background="white"
              className="flex items-center justify-between p-4"
            >
              <div>
                <p className="font-medium text-dark">
                  {capitalizeLanguage(session.language)}
                </p>
                <p className="text-sm text-zinc-500">
                  {formatDate(session.created_at)}
                </p>
              </div>
              <div className="text-right">
                <p className="font-medium text-dark">
                  {formatDuration(session.total_conversation_time)}
                </p>
                <p className="text-sm text-zinc-500">
                  {session.total_turns} turns
                </p>
              </div>
            </Card>
          ))}
        </div>
      ) : (
        <Card background="white" className="text-center">
          <CardTitle className="text-lg normal-case">No Sessions Yet</CardTitle>
          <CardBody className="text-zinc-500">
            Start your first conversation to see your history here.
          </CardBody>
        </Card>
      )}
    </motion.div>
  );
}
