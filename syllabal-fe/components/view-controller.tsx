'use client';

import type { AppConfig } from '@/app-config';
import { WelcomeView } from '@/components/welcome-view';
import { SessionView } from '@/components/session-view';

interface ViewControllerProps {
  appConfig: AppConfig;
  onConnect?: () => void;
  onDisconnect?: () => void;
  connecting?: boolean;
}

export function ViewController({
  appConfig,
  onConnect,
  onDisconnect,
  connecting = false,
}: ViewControllerProps) {
  // Show welcome view if we have onConnect (not yet in a room)
  if (onConnect) {
    return (
      <WelcomeView
        startButtonText={appConfig.startButtonText}
        onStartCall={onConnect}
        connecting={connecting}
      />
    );
  }

  // Show session view when in a room (onConnect not provided)
  return (
    <SessionView
      appConfig={appConfig}
      onDisconnect={onDisconnect}
    />
  );
}
