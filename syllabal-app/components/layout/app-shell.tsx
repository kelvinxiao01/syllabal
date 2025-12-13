import { NavBar } from "./nav-bar";

interface AppShellProps {
  children: React.ReactNode;
}

export function AppShell({ children }: AppShellProps) {
  return (
    <div className="min-h-screen bg-off-white">
      <NavBar />
      <main>{children}</main>
    </div>
  );
}
