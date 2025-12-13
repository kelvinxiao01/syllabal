"use client";

import { useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { RoomAudioRenderer, LiveKitRoom } from "@livekit/components-react";
import { LanguageSelection } from "./language-selection";
import { ScenarioSelection } from "./scenario-selection";
import { WelcomeView } from "./welcome-view";
import { SessionView } from "./session-view";
import { type Language, type Scenario } from "@/lib/constants";

interface ConnectionDetails {
  serverUrl: string;
  roomName: string;
  participantToken: string;
  participantName: string;
}

type SessionStep = "language" | "scenario" | "welcome" | "session" | "error";

export function SessionProvider() {
  const router = useRouter();
  const [step, setStep] = useState<SessionStep>("language");
  const [selectedLanguage, setSelectedLanguage] = useState<Language | null>(null);
  const [selectedScenario, setSelectedScenario] = useState<Scenario | null>(null);
  const [connectionDetails, setConnectionDetails] = useState<ConnectionDetails | null>(null);
  const [connecting, setConnecting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Handle language selection
  const handleSelectLanguage = useCallback((language: Language) => {
    setSelectedLanguage(language);
    setStep("scenario");
  }, []);

  // Handle scenario selection
  const handleSelectScenario = useCallback((scenario: Scenario) => {
    setSelectedScenario(scenario);
    setStep("welcome");
  }, []);

  // Handle back navigation
  const handleBack = useCallback(() => {
    switch (step) {
      case "language":
        router.push("/");
        break;
      case "scenario":
        setStep("language");
        break;
      case "welcome":
        setStep("scenario");
        break;
      default:
        break;
    }
  }, [step, router]);

  // Handle connect to LiveKit
  const handleConnect = useCallback(async () => {
    if (!selectedLanguage || !selectedScenario) {
      setError("Language and scenario must be selected");
      return;
    }

    setConnecting(true);
    setError(null);

    try {
      const response = await fetch("/api/connection-details", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          language: selectedLanguage,
          scenario: selectedScenario,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Failed to get connection details");
      }

      const data: ConnectionDetails = await response.json();
      setConnectionDetails(data);
      setStep("session");
    } catch (err) {
      console.error("Error connecting:", err);
      setError(err instanceof Error ? err.message : "Failed to connect");
      setStep("error");
      setConnecting(false);
    }
  }, [selectedLanguage, selectedScenario]);

  // Handle disconnect - reset to language selection
  const handleDisconnect = useCallback(() => {
    setConnectionDetails(null);
    setConnecting(false);
    setSelectedLanguage(null);
    setSelectedScenario(null);
    setStep("language");
  }, []);

  // Handle error retry
  const handleRetry = useCallback(() => {
    setError(null);
    setStep("welcome");
  }, []);

  // Render based on current step
  switch (step) {
    case "language":
      return (
        <LanguageSelection
          onSelect={handleSelectLanguage}
          onBack={handleBack}
        />
      );

    case "scenario":
      if (!selectedLanguage) {
        setStep("language");
        return null;
      }
      return (
        <ScenarioSelection
          selectedLanguage={selectedLanguage}
          onSelect={handleSelectScenario}
          onBack={handleBack}
        />
      );

    case "welcome":
      if (!selectedLanguage || !selectedScenario) {
        setStep("language");
        return null;
      }
      return (
        <WelcomeView
          selectedLanguage={selectedLanguage}
          selectedScenario={selectedScenario}
          onConnect={handleConnect}
          onBack={handleBack}
          connecting={connecting}
        />
      );

    case "error":
      return (
        <div className="flex min-h-screen flex-col items-center justify-center bg-off-white p-4">
          <div className="w-full max-w-md rounded-xl border-2 border-red-500 bg-white p-6 text-center">
            <h2 className="mb-2 text-xl font-bold text-red-600">
              Connection Error
            </h2>
            <p className="mb-4 text-zinc-600">{error}</p>
            <button
              onClick={handleRetry}
              className="rounded-lg bg-coral px-6 py-2 font-semibold text-white hover:bg-coral/90"
            >
              Try Again
            </button>
          </div>
        </div>
      );

    case "session":
      if (!connectionDetails) {
        setStep("language");
        return null;
      }
      return (
        <LiveKitRoom
          serverUrl={connectionDetails.serverUrl}
          token={connectionDetails.participantToken}
          connect={true}
          audio={true}
          video={false}
          onDisconnected={handleDisconnect}
        >
          <SessionView onDisconnect={handleDisconnect} />
          <RoomAudioRenderer />
        </LiveKitRoom>
      );

    default:
      return null;
  }
}
