"use client";

import { useCallback, useState } from "react";
import { Button } from "@/components/ui/button";

interface SessionControlsProps {
  onDisconnect: () => void;
}

export function SessionControls({ onDisconnect }: SessionControlsProps) {
  const [isMuted, setIsMuted] = useState(false);

  const handleMuteToggle = useCallback(() => {
    setIsMuted((prev) => !prev);
    // Note: Actual mute implementation would use LiveKit's useLocalParticipant hook
  }, []);

  return (
    <div className="flex items-center justify-center gap-4">
      <Button
        variant="outline"
        size="lg"
        onClick={handleMuteToggle}
        className="min-w-32 bg-zinc-800 text-white hover:bg-zinc-700"
        aria-label={isMuted ? "Unmute microphone" : "Mute microphone"}
      >
        {isMuted ? (
          <span className="flex items-center gap-2">
            <MicOffIcon className="h-5 w-5" />
            Unmute
          </span>
        ) : (
          <span className="flex items-center gap-2">
            <MicIcon className="h-5 w-5" />
            Mute
          </span>
        )}
      </Button>

      <Button
        variant="destructive"
        size="lg"
        onClick={onDisconnect}
        className="min-w-48"
      >
        End Session
      </Button>
    </div>
  );
}

function MicIcon({ className }: { className?: string }) {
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

function MicOffIcon({ className }: { className?: string }) {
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
        d="M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z"
      />
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M17 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2"
      />
    </svg>
  );
}
