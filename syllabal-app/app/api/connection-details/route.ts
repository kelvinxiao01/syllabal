import { NextResponse } from "next/server";
import {
  AccessToken,
  type AccessTokenOptions,
  type VideoGrant,
} from "livekit-server-sdk";

// Valid language and scenario values
const VALID_LANGUAGES = ["spanish", "french"] as const;
const VALID_SCENARIOS = ["restaurant", "family", "travel"] as const;

type Language = (typeof VALID_LANGUAGES)[number];
type Scenario = (typeof VALID_SCENARIOS)[number];

interface RequestBody {
  language: Language;
  scenario: Scenario;
}

type ConnectionDetails = {
  serverUrl: string;
  roomName: string;
  participantName: string;
  participantToken: string;
};

const API_KEY = process.env.LIVEKIT_API_KEY;
const API_SECRET = process.env.LIVEKIT_API_SECRET;
const LIVEKIT_URL = process.env.LIVEKIT_URL;

export const revalidate = 0;

export async function POST(request: Request) {
  try {
    // Parse and validate request body
    const body: RequestBody = await request.json();

    if (!body.language || !VALID_LANGUAGES.includes(body.language)) {
      return NextResponse.json(
        { error: `Invalid language. Must be one of: ${VALID_LANGUAGES.join(", ")}` },
        { status: 400 }
      );
    }

    if (!body.scenario || !VALID_SCENARIOS.includes(body.scenario)) {
      return NextResponse.json(
        { error: `Invalid scenario. Must be one of: ${VALID_SCENARIOS.join(", ")}` },
        { status: 400 }
      );
    }

    // Validate environment variables
    if (LIVEKIT_URL === undefined) {
      throw new Error("LIVEKIT_URL is not defined");
    }
    if (API_KEY === undefined) {
      throw new Error("LIVEKIT_API_KEY is not defined");
    }
    if (API_SECRET === undefined) {
      throw new Error("LIVEKIT_API_SECRET is not defined");
    }

    // Generate unique identifiers
    const participantName = "user";
    const participantIdentity = `voice_assistant_user_${Math.floor(Math.random() * 10_000)}`;
    const roomName = `voice_assistant_room_${Math.floor(Math.random() * 10_000)}`;

    // Create participant token with session attributes
    const participantToken = await createParticipantToken(
      {
        identity: participantIdentity,
        name: participantName,
        attributes: {
          "session.language": body.language,
          "session.scenario": body.scenario,
        },
      },
      roomName
    );

    const data: ConnectionDetails = {
      serverUrl: LIVEKIT_URL,
      roomName,
      participantToken: participantToken,
      participantName,
    };

    const headers = new Headers({
      "Cache-Control": "no-store",
    });

    return NextResponse.json(data, { headers });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Unknown error" },
      { status: 500 }
    );
  }
}

function createParticipantToken(
  userInfo: AccessTokenOptions,
  roomName: string
): Promise<string> {
  const at = new AccessToken(API_KEY, API_SECRET, {
    ...userInfo,
    ttl: "15m",
  });

  const grant: VideoGrant = {
    room: roomName,
    roomJoin: true,
    canPublish: true,
    canPublishData: true,
    canSubscribe: true,
  };

  at.addGrant(grant);

  return at.toJwt();
}
