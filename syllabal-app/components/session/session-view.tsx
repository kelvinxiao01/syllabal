"use client";

import { useEffect, useRef, useMemo, useCallback } from "react";
import {
  useVoiceAssistant,
  useRoomInfo,
  useTracks,
} from "@livekit/components-react";
import { Track } from "livekit-client";
import { StateIndicator } from "./state-indicator";
import { SessionControls } from "./session-controls";
import type { AssistantState } from "@/lib/constants";

interface SessionViewProps {
  onDisconnect: () => void;
}

export function SessionView({ onDisconnect }: SessionViewProps) {
  const { state } = useVoiceAssistant();
  const { name: roomName } = useRoomInfo();
  const videoRef = useRef<HTMLVideoElement>(null);

  // Get agent's video track (for avatar)
  const tracks = useTracks([Track.Source.Camera], {
    onlySubscribed: true,
  });

  // Memoize the agent video track to prevent unnecessary re-renders
  const agentVideoTrack = useMemo(
    () => tracks.find((trackRef) => trackRef.participant.isAgent),
    [tracks]
  );

  // Extract the actual track for the useEffect dependency
  const videoTrack = agentVideoTrack?.publication?.track;

  // Attach video track to video element (only when track changes)
  useEffect(() => {
    if (videoRef.current && videoTrack) {
      videoTrack.attach(videoRef.current);
    }
    return () => {
      if (videoTrack) {
        videoTrack.detach();
      }
    };
  }, [videoTrack]);

  // Memoize disconnect handler
  const handleDisconnect = useCallback(() => {
    onDisconnect();
  }, [onDisconnect]);

  // Cast state to our typed AssistantState (with fallback)
  const assistantState: AssistantState =
    (state as AssistantState) || "disconnected";

  return (
    <div className="relative flex h-screen w-full flex-col items-center justify-center bg-zinc-950">
      {/* Video/Avatar Display */}
      <div className="relative flex h-full w-full items-center justify-center">
        {agentVideoTrack ? (
          <video
            ref={videoRef}
            autoPlay
            playsInline
            className="h-full w-full object-contain"
          />
        ) : (
          <AudioOnlyFallback state={assistantState} />
        )}
      </div>

      {/* Status Bar */}
      <div className="absolute left-0 right-0 top-0 flex items-center justify-between bg-black/50 p-4 backdrop-blur-sm">
        <StateIndicator state={assistantState} />
        {roomName && (
          <span className="text-sm text-zinc-400">Room: {roomName}</span>
        )}
      </div>

      {/* Control Bar */}
      <div className="absolute bottom-0 left-0 right-0 flex items-center justify-center bg-black/50 p-6 backdrop-blur-sm">
        <SessionControls onDisconnect={handleDisconnect} />
      </div>
    </div>
  );
}

interface AudioOnlyFallbackProps {
  state: AssistantState;
}

function AudioOnlyFallback({ state }: AudioOnlyFallbackProps) {
  const isActive = ["listening", "thinking", "speaking"].includes(state);

  return (
    <div className="flex flex-col items-center gap-6">
      <div
        className={`flex h-32 w-32 items-center justify-center rounded-full ${
          isActive ? "bg-coral" : "bg-zinc-700"
        } transition-colors duration-300`}
      >
        <svg
          className="h-16 w-16 text-white"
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
      </div>
      <p className="text-lg text-zinc-400">Audio only mode</p>
      {state === "speaking" && (
        <div className="flex gap-1">
          <span className="h-2 w-2 animate-bounce rounded-full bg-green-500" style={{ animationDelay: "0ms" }} />
          <span className="h-2 w-2 animate-bounce rounded-full bg-green-500" style={{ animationDelay: "150ms" }} />
          <span className="h-2 w-2 animate-bounce rounded-full bg-green-500" style={{ animationDelay: "300ms" }} />
        </div>
      )}
    </div>
  );
}
