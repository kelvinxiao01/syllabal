'use client';

import { useState } from 'react';
import {
  RoomAudioRenderer,
  LiveKitRoom,
} from '@livekit/components-react';
import type { AppConfig } from '@/app-config';
import { ViewController } from '@/components/view-controller';

interface AppProps {
  appConfig: AppConfig;
}

export function App({ appConfig }: AppProps) {
  const [serverUrl, setServerUrl] = useState<string>('');
  const [token, setToken] = useState<string>('');
  const [connecting, setConnecting] = useState(false);

  const handleConnect = async () => {
    setConnecting(true);
    try {
      const response = await fetch('/api/connection-details', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error('Failed to get connection details');
      }

      const data = await response.json();
      setServerUrl(data.serverUrl);
      setToken(data.participantToken);
    } catch (error) {
      console.error('Error connecting:', error);
      setConnecting(false);
    }
  };

  const handleDisconnect = () => {
    setServerUrl('');
    setToken('');
    setConnecting(false);
  };

  return (
    <div className="h-screen w-screen">
      {!serverUrl || !token ? (
        <ViewController
          appConfig={appConfig}
          onConnect={handleConnect}
          connecting={connecting}
        />
      ) : (
        <LiveKitRoom
          serverUrl={serverUrl}
          token={token}
          connect={true}
          audio={true}
          video={false}
          onDisconnected={handleDisconnect}
        >
          <ViewController appConfig={appConfig} onDisconnect={handleDisconnect} />
          <RoomAudioRenderer />
        </LiveKitRoom>
      )}
    </div>
  );
}
