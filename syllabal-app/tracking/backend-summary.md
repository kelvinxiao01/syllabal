# Backend Summary (syllabal-be)

```yaml
created: 2025-12-13
updated: 2025-12-13
version: 0.1.0
python: 3.13+
package_manager: uv
```

---

## Repository Map

```
syllabal-be/
├── agents/
│   ├── agent.py              # Primary LiveKit voice agent (Anam avatar)
│   ├── simli_agent.py        # Alternative agent using Simli avatar
│   ├── test_agent.py         # Audio-only agent with metrics tracking
│   └── prompts/
│       ├── __init__.py       # Exports prompt constants
│       └── language_tutor.py # Language tutor system prompts
├── prd/
│   └── initial.xml           # Product requirements document
├── tracking/
│   └── writing-guide.md      # Documentation standards
├── main.py                   # Placeholder entry point (prints "Hello from syllabal-be!")
├── pyproject.toml            # Project configuration and dependencies
├── uv.lock                   # Locked dependency versions
├── .python-version           # Python version pinning (3.13)
├── .gitignore                # Git ignore rules
└── .env                      # Environment variables (not committed)
```

---

## Architecture Overview

### Runtime and Framework

- **Language**: Python 3.13+
- **Package Manager**: `uv` (modern Python package manager)
- **Core Framework**: LiveKit Agents SDK (`livekit-agents~=1.2`)
- **Deployment Model**: Long-running process that connects to LiveKit Cloud

### Key Components

| Component | Technology | Purpose |
|-----------|------------|---------|
| Voice Activity Detection | Silero VAD | Detects when user starts/stops speaking |
| Speech-to-Text | Deepgram Nova-3 | Transcribes user speech to text |
| LLM | DigitalOcean GenAI (Llama 3.3 70B) | Generates conversational responses |
| Text-to-Speech | Cartesia Sonic-3 | Converts agent responses to speech |
| Avatar | Anam AI / Simli | Visual avatar rendering (optional) |
| Noise Cancellation | LiveKit BVC | Background voice cancellation |

### Agent Variants

1. **`agent.py`** - Production agent with Anam avatar
2. **`simli_agent.py`** - Alternative using Simli avatar service
3. **`test_agent.py`** - Audio-only with comprehensive metrics tracking and Supabase persistence

---

## How syllabal-app Integrates

### Integration Architecture

```
syllabal-app (Next.js)                    syllabal-be (Python)
       │                                        │
       │  1. POST /api/connection-details       │
       │  ────────────────────────────────>     │
       │  (generates LiveKit token)             │
       │                                        │
       │  2. Connect to LiveKit Cloud           │
       │  ────────────────────────────────>   LiveKit Cloud
       │                                        │
       │  3. Agent auto-joins room              │
       │  <────────────────────────────────     │
       │                                        │
       │  4. Bidirectional audio/video stream   │
       │  <═══════════════════════════════>     │
```

### Token Generation

The frontend (currently syllabal-fe, to be replicated in syllabal-app) calls a local Next.js API route to generate LiveKit access tokens. The backend agent does NOT expose any HTTP APIs directly.

**Token endpoint** (implemented in syllabal-fe, needed in syllabal-app):

```typescript
// POST /api/connection-details
// Response:
{
  serverUrl: string;      // e.g., "wss://your-project.livekit.cloud"
  roomName: string;       // e.g., "voice_assistant_room_1234"
  participantToken: string; // JWT token for LiveKit
  participantName: string;  // e.g., "user"
}
```

See: [syllabal-fe/app/api/connection-details/route.ts](../../syllabal-fe/app/api/connection-details/route.ts)

### LiveKit Connection Flow

1. **App generates token** using LiveKit server SDK with `LIVEKIT_API_KEY` and `LIVEKIT_API_SECRET`
2. **App connects to room** using `@livekit/components-react` with the token
3. **Backend agent detects new room** via LiveKit webhook/subscription and auto-joins
4. **Voice pipeline activates** automatically when user joins

### Required Frontend Dependencies

```json
{
  "@livekit/components-react": "^2.x",
  "livekit-client": "^2.x",
  "livekit-server-sdk": "^2.x"
}
```

---

## API Surface

### HTTP APIs

**None.** The backend does not expose HTTP endpoints. All communication happens via LiveKit's WebRTC protocol.

### Realtime Protocol (LiveKit)

| Event | Direction | Description |
|-------|-----------|-------------|
| Room join | Frontend → LiveKit | User joins room via LiveKit client |
| Agent join | Agent → LiveKit | Agent auto-joins when room has participants |
| Audio track | Bidirectional | User microphone ↔ Agent TTS output |
| Video track | Agent → Frontend | Avatar video (Anam/Simli) if enabled |
| State changes | Agent → Frontend | Voice assistant state (listening, thinking, speaking) |

### Voice Assistant States

Exposed via `useVoiceAssistant()` hook from `@livekit/components-react`:

- `disconnected`
- `connecting`
- `initializing`
- `listening`
- `thinking`
- `speaking`

---

## Auth and Security Model

### Authentication

**Current state**: No authentication. Anyone with the LiveKit credentials can generate tokens and join rooms.

**Token generation** happens server-side in the Next.js API route:
- Token TTL: 15 minutes
- Grants: `roomJoin`, `canPublish`, `canPublishData`, `canSubscribe`

See: [syllabal-fe/app/api/connection-details/route.ts:61-80](../../syllabal-fe/app/api/connection-details/route.ts#L61-L80)

### Security Boundaries

| Boundary | Protection |
|----------|------------|
| LiveKit credentials | Server-side only (env vars) |
| API keys (Deepgram, Cartesia, etc.) | Backend only (env vars) |
| Room isolation | Random room names per session |
| Token expiry | 15-minute TTL |

### Known Security Gaps

- No user authentication/authorization
- No rate limiting on token generation
- Room names are predictable (random number 0-10000)
- No audit logging

---

## Data Model

### Conversation Metrics (test_agent.py only)

Defined in [syllabal-be/agents/test_agent.py:27-268](agents/test_agent.py#L27-L268)

```python
@dataclass
class ConversationMetrics:
    # Time-based
    session_start_time: float
    session_end_time: float
    user_total_speaking_time: float
    response_times: List[float]

    # Turn counting
    user_turn_count: int
    agent_turn_count: int

    # Transcript data
    user_transcripts: List[Dict]  # {text, confidence}

    # Vocabulary analysis
    all_user_words: List[str]
    unique_user_words: Set[str]
    transcript_confidences: List[float]

    # Conversation quality
    clarification_count: int
    proper_answer_count: int
    follow_up_question_count: int

    # Language
    detected_languages: List[str]
    current_language: str
```

### Supabase Schema

Table: `syllabal_user_metrics`

| Column | Type | Description |
|--------|------|-------------|
| total_conversation_time | float | Session duration in seconds |
| user_speaking_time | float | Time user spent speaking |
| average_response_time | float | Avg time between agent finish and user start |
| user_turns | int | Number of user utterances |
| agent_turns | int | Number of agent responses |
| total_turns | int | Sum of turns |
| vocabulary_diversity | float | unique_words / total_words |
| unique_words | int | Count of distinct words used |
| total_words | int | Total words spoken |
| transcript_confidence | float | Average STT confidence |
| grammar_error_rate | float | Estimated from low-confidence transcripts |
| clarification_count | int | Times user asked for clarification |
| proper_answer_count | int | Substantive (non-filler) responses |
| follow_up_count | int | Questions asked by user |

See: [syllabal-be/agents/test_agent.py:240-266](agents/test_agent.py#L240-L266)

### Supabase Integration

- **URL**: `SUPABASE_URL` env var
- **Key**: `SUPABASE_SK` env var (service key, backend only)
- **Client init**: [syllabal-be/agents/test_agent.py:19-21](agents/test_agent.py#L19-L21)

---

## Core Backend Flows

### 1. Agent Startup Flow

```
1. cli.run_app(server) called
2. prewarm() loads Silero VAD model into proc.userdata["vad"]
3. Agent server connects to LiveKit Cloud
4. Agent waits for room events
```

### 2. Conversation Flow

```
1. User joins LiveKit room (from frontend)
2. @server.rtc_session() handler triggers
3. Agent creates:
   - Agent instance with system prompt
   - AgentSession with STT/LLM/TTS pipeline
   - AvatarSession (if using Anam/Simli)
4. Avatar starts and joins room
5. Session starts with room_io options
6. Voice pipeline runs:
   User speaks → Deepgram STT → LLM generates response → Cartesia TTS → User hears
```

### 3. Metrics Collection Flow (test_agent.py)

```
1. Session events fire during conversation:
   - user_input_transcribed → stores transcript
   - conversation_item_added → counts turns
   - user_state_changed → tracks speaking time
   - agent_state_changed → tracks response timing
2. on("close") event triggers:
   - analyze_transcript() with LLM for quality metrics
   - print_summary() logs to console
   - save_to_supabase() persists metrics
```

### 4. Error Handling

- Errors logged with traceback via Python logging
- No automatic retries
- Agent re-raises exceptions (will crash)
- No dead-letter queue or fallback

---

## Async Jobs and Scheduling

**None.** The backend is a synchronous event-driven system:
- All processing happens in response to LiveKit room events
- No background workers, cron jobs, or task queues
- Metrics analysis runs inline at session close

---

## Third Party Services

| Service | Purpose | API Key Env Var | SDK |
|---------|---------|-----------------|-----|
| LiveKit Cloud | WebRTC infrastructure | `LIVEKIT_API_KEY`, `LIVEKIT_API_SECRET` | `livekit-agents` |
| Deepgram | Speech-to-text | `DEEPGRAM_API_KEY` | `livekit-plugins-deepgram` |
| DigitalOcean GenAI | LLM inference | `DIGITALOCEAN_GENAI_API_KEY` | `livekit-plugins-openai` (OpenAI-compatible) |
| Cartesia | Text-to-speech | `CARTESIA_API_KEY` | `livekit-plugins-cartesia` |
| Anam | Avatar rendering | `ANAM_API_KEY` | `livekit-agents[anam]` |
| Simli | Alternative avatar | `SIMLI_API_KEY` | via livekit-plugins-simli |
| Supabase | Metrics storage | `SUPABASE_URL`, `SUPABASE_SK` | `supabase-py` |
| Google | Alternative LLM (Gemini) | `GOOGLE_API_KEY` | `livekit-plugins-google` |

### Service Configuration

**Deepgram STT**:
- Model: `nova-3`
- Language: `en` (default) or `multi` (for multilingual)

**DigitalOcean LLM**:
- Base URL: `https://inference.do-ai.run/v1`
- Model: `meta-llama/llama-3.3-70b-instruct` (configurable via `DO_MODEL_ID`)
- Temperature: `0.9` (creative) or `0.0` (deterministic for analysis)

**Cartesia TTS**:
- Model: `sonic-3`
- Voice ID: `e8a863c6-22c7-4671-86ca-91cacffc038d` (or `e3827ec5-697a-4b7c-9704-1a23041bbc51`)
- Speed: Configurable via `CARTESIA_TTS_SPEED` (default `1.0`)

**Anam Avatar**:
- Avatar ID: `ANAM_AVATAR_ID` env var
- Avatar Name: `ANAM_AVATAR_NAME` env var (default: "AI Friend")

---

## Configuration and Environment Variables

### Required Environment Variables

| Variable | Used By | Description |
|----------|---------|-------------|
| `LIVEKIT_URL` | All agents | WebSocket URL (e.g., `wss://project.livekit.cloud`) |
| `LIVEKIT_API_KEY` | All agents | LiveKit API key |
| `LIVEKIT_API_SECRET` | All agents | LiveKit API secret |
| `DEEPGRAM_API_KEY` | All agents | Deepgram STT API key |
| `DIGITALOCEAN_GENAI_API_KEY` | agent.py, test_agent.py | DO GenAI API key |
| `CARTESIA_API_KEY` | All agents | Cartesia TTS API key |

### Agent-Specific Environment Variables

**agent.py**:
| Variable | Default | Description |
|----------|---------|-------------|
| `ANAM_API_KEY` | Required | Anam avatar API key |
| `ANAM_AVATAR_ID` | Required | Avatar ID from Anam Lab |
| `ANAM_AVATAR_NAME` | "AI Friend" | Display name for avatar |
| `DO_MODEL_ID` | `meta-llama/llama-3.3-70b-instruct` | LLM model identifier |
| `CARTESIA_TTS_SPEED` | `1.0` | TTS speech speed multiplier |

**simli_agent.py**:
| Variable | Default | Description |
|----------|---------|-------------|
| `SIMLI_API_KEY` | Required | Simli avatar API key |
| `GOOGLE_API_KEY` | Required | Google Gemini API key |

**test_agent.py**:
| Variable | Default | Description |
|----------|---------|-------------|
| `SUPABASE_URL` | Required | Supabase project URL |
| `SUPABASE_SK` | Required | Supabase service key |
| `DO_MODEL_ID` | `meta-llama/llama-3.3-70b-instruct` | LLM model identifier |
| `CARTESIA_TTS_SPEED` | `1.0` | TTS speech speed multiplier |

### Where Environment Variables Are Read

- `dotenv.load_dotenv()` called at module import in each agent file
- `os.getenv()` used throughout agent initialization

---

## Local Development

### Prerequisites

1. Python 3.13+ installed
2. `uv` package manager installed
3. Access to all required API services

### Setup

```bash
cd syllabal-be

# Install dependencies
uv sync

# Create .env file with required variables
cp .env.example .env  # (no example provided - create manually)
```

### Running Agents

```bash
# Primary agent with Anam avatar
uv run agents/agent.py dev

# Alternative with Simli avatar
uv run agents/simli_agent.py dev

# Audio-only test agent with metrics
uv run agents/test_agent.py dev
```

The `dev` argument runs the agent in development mode with hot reload.

### Testing Integration

1. Start the backend agent: `uv run agents/agent.py dev`
2. Start the frontend (syllabal-fe): `npm run dev`
3. Open http://localhost:3000
4. Click "Start conversation"
5. Speak into microphone; agent should respond

---

## Observability and Debugging

### Logging

- **Library**: Python `logging` module
- **Level**: `INFO` by default
- **Format**: Default Python logging format with emoji prefixes

Key log markers:
- `🔥 Prewarm:` - VAD model loading
- `🎬 Agent triggered!` - New participant detected
- `🔑 API Keys status:` - API key availability check
- `✅` - Success
- `❌` - Error
- `📊` - Metrics

### Debug Output

Agent logs room state, participant count, and API key status on every session start.

Example:
```
============================================================
🎬 Agent triggered! New participant detected in room
📍 Room: voice_assistant_room_1234
👥 Current participants: 1
============================================================
🔑 API Keys status: {'ANAM_API_KEY': '✅', 'DEEPGRAM_API_KEY': '✅', ...}
```

### Metrics (test_agent.py only)

At session close, prints comprehensive summary:
```
================================================================================
📊 CONVERSATION METRICS SUMMARY
================================================================================

⏱️  TIME METRICS:
  • Total conversation time: 120.00s
  • User speaking time: 45.00s
  • Average response time: 1.50s
...
```

### No External Observability

- No OpenTelemetry integration
- No external metrics export
- No structured logging
- No distributed tracing

---

## Known Risks, Gaps, and TODOs

### Critical Gaps

1. **No authentication** - Anyone can create rooms and use agent resources
2. **No rate limiting** - Susceptible to abuse
3. **No error recovery** - Agent crashes on exceptions
4. **Hardcoded prompts** - System prompts embedded in code, not configurable

### Missing Features

1. **No session persistence** - Conversation history lost on disconnect
2. **No user identification** - Cannot track returning users
3. **No scenario selection** - Language tutor prompts not exposed to app
4. **No metrics in production agent** - Only test_agent.py has metrics

### Technical Debt

1. `main.py` is a placeholder with no functionality
2. Simli agent hardcodes face_id in code
3. Duplicate code between agent variants
4. No tests

### TODOs from Codebase

- `LANGUAGE_TUTOR_PROMPT` vs `LANGUAGE_TUTOR_PROMPT_2_0` - unclear which is current

---

## Compatibility Notes for syllabal-app

### Integration Approach

syllabal-app should:

1. **Replicate token generation** from syllabal-fe
   - Copy `/api/connection-details/route.ts` to app
   - Use same env vars: `LIVEKIT_URL`, `LIVEKIT_API_KEY`, `LIVEKIT_API_SECRET`

2. **Use LiveKit React components**
   - `@livekit/components-react` for room management
   - `useVoiceAssistant()` for agent state
   - `useTracks()` for avatar video

3. **Handle agent states**
   - Display appropriate UI for: connecting, listening, thinking, speaking
   - Show avatar video when available, fallback to audio-only indicator

### Frontend Component Reference

See syllabal-fe for working implementation:
- [app.tsx](../../syllabal-fe/components/app.tsx) - Room connection logic
- [session-view.tsx](../../syllabal-fe/components/session-view.tsx) - In-call UI
- [view-controller.tsx](../../syllabal-fe/components/view-controller.tsx) - View switching

### Key Integration Patterns

```typescript
// Token generation (server-side)
const at = new AccessToken(API_KEY, API_SECRET, {
  identity: participantIdentity,
  name: participantName,
  ttl: '15m',
});
at.addGrant({ room: roomName, roomJoin: true, canPublish: true, canSubscribe: true });

// Room connection (client-side)
<LiveKitRoom
  serverUrl={serverUrl}
  token={token}
  connect={true}
  audio={true}
  video={false}
>
  <RoomAudioRenderer />
  {/* UI components */}
</LiveKitRoom>
```

### Noise Cancellation Warning

Do NOT enable Krisp noise cancellation on the frontend when BVC is enabled on the backend. Double noise cancellation causes audio artifacts.

### Missing Backend APIs for App Features

The following app features from the PRD have no backend support:

| Feature | Status | Notes |
|---------|--------|-------|
| User authentication | Not implemented | App must implement separately |
| Progress tracking | Partially in test_agent | Metrics exist but not exposed to app |
| Scenario selection | Not implemented | Prompts hardcoded in backend |
| Live feedback display | Not implemented | Transcripts not streamed to frontend |

### Recommended Next Steps

1. **Add authentication** - Implement in app, pass user ID in room metadata
2. **Expose metrics** - Add API to fetch Supabase metrics for dashboard
3. **Scenario API** - Create endpoint to select language/scenario/difficulty
4. **Streaming transcripts** - Send real-time transcripts via LiveKit data channel

---

## Appendix: Key Files and Entry Points

### Entry Points

| File | Command | Description |
|------|---------|-------------|
| `agents/agent.py` | `uv run agents/agent.py dev` | Production agent with Anam |
| `agents/simli_agent.py` | `uv run agents/simli_agent.py dev` | Simli avatar variant |
| `agents/test_agent.py` | `uv run agents/test_agent.py dev` | Audio-only with metrics |

### Key Implementation Files

| File | Purpose |
|------|---------|
| `agents/agent.py:31-140` | Main agent handler |
| `agents/test_agent.py:27-268` | ConversationMetrics dataclass |
| `agents/test_agent.py:360-463` | Event handlers for metrics |
| `agents/prompts/language_tutor.py` | System prompts |
| `pyproject.toml` | Dependencies and project config |

### Dependencies (from pyproject.toml)

```toml
dependencies = [
    "livekit>=1.0.20",
    "livekit-agents[anam]~=1.2",
    "livekit-plugins-cartesia>=1.3.6",
    "livekit-plugins-deepgram>=1.3.6",
    "livekit-plugins-google>=1.3.6",
    "livekit-plugins-noise-cancellation>=0.2.5",
    "livekit-plugins-openai>=1.3.6",
    "livekit-plugins-silero>=1.3.6",
    "python-dotenv>=1.2.1",
    "supabase>=2.25.1",
]
```
