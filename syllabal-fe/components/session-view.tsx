'use client';

import { useEffect, useRef, useMemo, useCallback } from 'react';
import {
  useVoiceAssistant,
  useRoomInfo,
  useTracks,
} from '@livekit/components-react';
import { Track } from 'livekit-client';
import type { AppConfig } from '@/app-config';
import { Button } from '@/components/ui/button';

interface SessionViewProps {
  appConfig: AppConfig;
  onDisconnect?: () => void;
}

export function SessionView({ appConfig, onDisconnect }: SessionViewProps) {
  const { state, audioTrack } = useVoiceAssistant();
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

  // Memoize state display to prevent recreation on every render
  const stateDisplay = useMemo(() => {
    switch (state) {
      case 'disconnected':
        return 'Disconnected';
      case 'connecting':
        return 'Connecting to agent...';
      case 'initializing':
        return 'Initializing...';
      case 'listening':
        return 'Listening...';
      case 'thinking':
        return 'Thinking...';
      case 'speaking':
        return 'Speaking...';
      default:
        return 'Connected';
    }
  }, [state]);

  // Memoize disconnect handler
  const handleDisconnect = useCallback(() => {
    onDisconnect?.();
  }, [onDisconnect]);

  return (
    <div className="relative flex h-full w-full flex-col items-center justify-center bg-zinc-950">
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
          <div className="flex flex-col items-center gap-4">
            <div className="flex h-32 w-32 items-center justify-center rounded-full bg-blue-600">
              <svg
                className="h-16 w-16 text-white"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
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
          </div>
        )}
      </div>

      {/* Status Bar */}
      <div className="absolute top-0 left-0 right-0 flex items-center justify-between bg-black/50 p-4 backdrop-blur-sm">
        <div className="flex items-center gap-3">
          <div
            className={`h-3 w-3 rounded-full ${
              state === 'speaking'
                ? 'bg-green-500 animate-pulse'
                : state === 'listening'
                  ? 'bg-blue-500 animate-pulse'
                  : state === 'thinking'
                    ? 'bg-yellow-500 animate-pulse'
                    : 'bg-zinc-500'
            }`}
          />
          <span className="text-sm font-medium text-white">
            {stateDisplay}
          </span>
        </div>
        {roomName && (
          <span className="text-sm text-zinc-400">Room: {roomName}</span>
        )}
      </div>

      {/* Control Bar */}
      <div className="absolute bottom-0 left-0 right-0 flex items-center justify-center bg-black/50 p-6 backdrop-blur-sm">
        <Button
          variant="destructive"
          size="lg"
          onClick={handleDisconnect}
          className="min-w-48"
        >
          End Call
        </Button>
      </div>
    </div>
  );
}
