import { ProgressDashboard } from "@/components/progress/progress-dashboard";
import { AppShell } from "@/components/layout/app-shell";

export const metadata = {
  title: "Progress - Syllabal",
  description: "Track your language learning progress",
};

export default function ProgressPage() {
  return (
    <AppShell>
      <div className="mx-auto max-w-4xl px-4 py-8">
        <ProgressDashboard />
      </div>
    </AppShell>
  );
}
