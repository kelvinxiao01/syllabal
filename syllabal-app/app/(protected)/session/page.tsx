import { SessionProvider } from "@/components/session/session-provider";

export const metadata = {
  title: "Session - Syllabal",
  description: "Practice a voice conversation with your AI language companion",
};

export default function SessionPage() {
  return <SessionProvider />;
}
