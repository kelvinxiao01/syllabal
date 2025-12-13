"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Card, CardTitle, CardBody } from "@/components/ui/card";
import { SectionLabel } from "@/components/ui/section-label";
import { staggerContainer, fadeInUp } from "@/lib/motion";

const actions = [
  {
    title: "Start Session",
    description: "Begin a voice conversation with your AI tutor",
    href: "/session",
    background: "mint" as const,
    icon: MicIcon,
  },
  {
    title: "View Progress",
    description: "Track your learning journey and improvements",
    href: "/progress",
    background: "yellow" as const,
    icon: ChartIcon,
  },
  {
    title: "Settings",
    description: "Customize your learning experience",
    href: "#",
    background: "purple" as const,
    icon: SettingsIcon,
    comingSoon: true,
  },
];

export function QuickActions() {
  return (
    <div className="mt-8">
      <h2 className="mb-4 text-lg font-semibold text-dark">Quick Actions</h2>
      <motion.div
        variants={staggerContainer}
        initial="hidden"
        animate="visible"
        className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
      >
        {actions.map((action) => (
          <motion.div key={action.title} variants={fadeInUp}>
            <Link
              href={action.comingSoon ? "#" : action.href}
              className={action.comingSoon ? "cursor-not-allowed" : ""}
            >
              <Card
                background={action.background}
                hover={!action.comingSoon}
                className="relative h-full"
              >
                {action.comingSoon && (
                  <div className="absolute right-4 top-4">
                    <SectionLabel>Coming Soon</SectionLabel>
                  </div>
                )}
                <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-lg bg-black/10">
                  <action.icon className="h-5 w-5 text-dark" />
                </div>
                <CardTitle className="text-lg">{action.title}</CardTitle>
                <CardBody className="mt-1 text-sm opacity-80">
                  {action.description}
                </CardBody>
              </Card>
            </Link>
          </motion.div>
        ))}
      </motion.div>
    </div>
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

function SettingsIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"
      />
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
      />
    </svg>
  );
}
