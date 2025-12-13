import { WelcomeCard } from "@/components/home/welcome-card";
import { QuickActions } from "@/components/home/quick-actions";
import { RecentSessions } from "@/components/home/recent-sessions";
import { AppShell } from "@/components/layout/app-shell";

export default function HomePage() {
  return (
    <AppShell>
      <div className="mx-auto max-w-4xl px-4 py-8">
        <WelcomeCard />
        <QuickActions />
        <RecentSessions />
      </div>
    </AppShell>
  );
}
