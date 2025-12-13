"use client";

import { motion } from "framer-motion";
import { Card, CardTitle, CardBody } from "@/components/ui/card";
import { SectionLabel } from "@/components/ui/section-label";
import { fadeInUp } from "@/lib/motion";

// Mock data for demonstration
const mockSessions = [
  {
    id: "1",
    date: "Dec 12, 2024",
    duration: "15 min",
    language: "Spanish",
    turns: 24,
  },
  {
    id: "2",
    date: "Dec 11, 2024",
    duration: "20 min",
    language: "Spanish",
    turns: 32,
  },
  {
    id: "3",
    date: "Dec 10, 2024",
    duration: "10 min",
    language: "Spanish",
    turns: 18,
  },
];

export function RecentSessions() {
  const hasSession = mockSessions.length > 0;

  return (
    <motion.div
      variants={fadeInUp}
      initial="hidden"
      animate="visible"
      className="mt-8"
    >
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-lg font-semibold text-dark">Recent Sessions</h2>
        <SectionLabel>Demo Data</SectionLabel>
      </div>

      {hasSession ? (
        <div className="space-y-3">
          {mockSessions.map((session) => (
            <Card
              key={session.id}
              background="white"
              className="flex items-center justify-between p-4"
            >
              <div>
                <p className="font-medium text-dark">{session.language}</p>
                <p className="text-sm text-zinc-500">{session.date}</p>
              </div>
              <div className="text-right">
                <p className="font-medium text-dark">{session.duration}</p>
                <p className="text-sm text-zinc-500">{session.turns} turns</p>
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
