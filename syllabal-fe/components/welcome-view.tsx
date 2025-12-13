'use client';

import { Button } from '@/components/ui/button';

interface WelcomeViewProps {
  startButtonText: string;
  onStartCall: () => void;
  connecting?: boolean;
}

export function WelcomeView({
  startButtonText,
  onStartCall,
  connecting = false,
}: WelcomeViewProps) {
  return (
    <div className="flex h-full w-full flex-col items-center justify-center gap-6 bg-zinc-50 dark:bg-black">
      <div className="flex flex-col items-center gap-4 text-center">
        <h1 className="text-5xl font-bold text-zinc-900 dark:text-zinc-50">
          Syllabal
        </h1>
        <p className="max-w-md text-lg leading-8 text-zinc-600 dark:text-zinc-400">
          Your AI voice companion powered by LiveKit and Anam
        </p>
      </div>
      <Button
        variant="primary"
        size="lg"
        onClick={onStartCall}
        disabled={connecting}
        className="min-w-64"
      >
        {connecting ? 'Connecting...' : startButtonText}
      </Button>
    </div>
  );
}
