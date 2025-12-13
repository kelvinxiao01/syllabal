# syllabal-app

## Project

Next.js frontend for Syllabal, an AI-powered language learning application with real-time voice conversations.

## Overview

This application provides an authenticated interface for practicing language skills through voice conversations with an AI agent. Key features:

- **Authentication**: Protected routes with sign-in flow
- **Voice Sessions**: Real-time voice conversations via LiveKit with language and scenario selection
- **Progress Tracking**: Dashboard displaying conversation metrics and learning progress

The app connects to `syllabal-be`, a Python backend running LiveKit Agents that handles speech-to-text, LLM processing, and text-to-speech.

## Tech Stack

| Technology | Version | Purpose |
|------------|---------|---------|
| Next.js | 16.0.10 | React framework with App Router |
| React | 19.2.1 | UI library |
| TypeScript | ^5 | Type safety |
| Tailwind CSS | ^4 | Utility-first styling |
| Framer Motion | ^12.23.26 | Animations |
| LiveKit | ^2.x | Real-time voice/video (components-react, client, server-sdk) |
| Supabase | ^2.87.1 | Database for metrics |

## Project Structure

```
syllabal-app/
├── app/
│   ├── (protected)/              # Auth-protected route group
│   │   ├── layout.tsx           # AuthProvider wrapper
│   │   ├── page.tsx             # Home dashboard
│   │   ├── session/
│   │   │   ├── page.tsx         # Voice session interface
│   │   │   └── stats/page.tsx   # Post-session statistics
│   │   └── progress/page.tsx    # Progress dashboard
│   ├── sign-in/page.tsx         # Public sign-in page
│   ├── api/
│   │   ├── connection-details/route.ts  # LiveKit token generation (POST)
│   │   └── metrics/
│   │       ├── route.ts                 # Latest metrics (GET)
│   │       └── aggregate/route.ts       # Aggregated metrics (GET)
│   ├── layout.tsx               # Root layout with fonts/metadata
│   └── globals.css              # Global styles, CSS variables
├── components/
│   ├── auth/
│   │   ├── auth-provider.tsx    # AuthContext with useSyncExternalStore
│   │   └── sign-in-form.tsx     # Sign-in form component
│   ├── layout/
│   │   ├── app-shell.tsx        # Page wrapper with navbar
│   │   ├── nav-bar.tsx          # Navigation bar
│   │   └── user-menu.tsx        # User dropdown with logout
│   ├── session/
│   │   ├── session-provider.tsx # Multi-step session state machine
│   │   ├── session-view.tsx     # Active call UI with LiveKit hooks
│   │   ├── language-selection.tsx
│   │   ├── scenario-selection.tsx
│   │   ├── welcome-view.tsx     # Pre-call screen
│   │   └── state-indicator.tsx  # Agent state display
│   ├── home/                    # Dashboard components
│   ├── progress/                # Metrics display components
│   └── ui/                      # Reusable primitives (button, card, input)
├── lib/
│   ├── auth.ts                  # Auth utilities (localStorage-based)
│   ├── supabase.ts              # Supabase client initialization
│   ├── constants.ts             # Brand config, colors, languages, scenarios
│   ├── motion.ts                # Framer Motion animation presets
│   └── utils.ts                 # cn() utility for class merging
├── tracking/                    # Architecture decisions and design docs
└── public/                      # Static assets (logos, favicons)
```

## Backend Integration

### Architecture

```
syllabal-app (Next.js)                    syllabal-be (Python)
       │                                        │
       │  1. POST /api/connection-details       │
       │  (generates LiveKit token)             │
       │                                        │
       │  2. Connect to LiveKit Cloud           │
       │  ────────────────────────────────>   LiveKit Cloud
       │                                        │
       │  3. Agent auto-joins room              │
       │  <────────────────────────────────     │
       │                                        │
       │  4. Bidirectional audio stream         │
       │  <═══════════════════════════════>     │
```

The backend (`syllabal-be`) does not expose HTTP APIs. All communication happens via WebRTC through LiveKit Cloud. The backend agent automatically joins rooms when participants connect.

### Token Generation

The app generates LiveKit tokens server-side via `POST /api/connection-details`:

```typescript
// Request
{ language: "spanish" | "french", scenario: "restaurant" | "family" | "travel" }

// Response
{
  serverUrl: string;        // LiveKit WebSocket URL
  roomName: string;         // Unique room identifier
  participantToken: string; // JWT token (15-minute TTL)
  participantName: string;  // "user"
}
```

See: `app/api/connection-details/route.ts`

### Running Both Services Locally

1. **Start the backend agent** (in `syllabal-be/`):
   ```bash
   uv run agents/agent.py dev
   ```

2. **Start the frontend** (in `syllabal-app/`):
   ```bash
   npm run dev
   ```

3. Open http://localhost:3001, sign in, and start a session.

Both services must use the same LiveKit credentials to connect to the same LiveKit Cloud project.

## External Dependencies

| Service | Purpose | Integration Location |
|---------|---------|---------------------|
| LiveKit Cloud | WebRTC infrastructure | `app/api/connection-details/route.ts`, `components/session/` |
| Supabase | Metrics storage | `lib/supabase.ts`, `app/api/metrics/` |

The backend additionally uses Deepgram (STT), DigitalOcean GenAI (LLM), and Cartesia (TTS). See `tracking/backend-summary.md` for details.

## Configuration

### Environment Variables

Create a `.env.local` file based on `.env.local.example`:

| Variable | Required | Server-Only | Purpose | Consumed In |
|----------|----------|-------------|---------|-------------|
| `LIVEKIT_URL` | Yes | Yes | LiveKit WebSocket URL | `app/api/connection-details/route.ts` |
| `LIVEKIT_API_KEY` | Yes | Yes | LiveKit API key | `app/api/connection-details/route.ts` |
| `LIVEKIT_API_SECRET` | Yes | Yes | LiveKit API secret | `app/api/connection-details/route.ts` |
| `SUPABASE_URL` | Yes | Yes | Supabase project URL | `lib/supabase.ts` |
| `SUPABASE_SK` | Yes | Yes | Supabase service key | `lib/supabase.ts` |
| `NEXT_PUBLIC_LIVEKIT_URL` | No | No | Client-accessible LiveKit URL | Client components |
| `NEXT_PUBLIC_APP_URL` | No | No | Application base URL | Client components |

**Security**: Server-only variables (`LIVEKIT_API_SECRET`, `SUPABASE_SK`) must never be exposed to the client. They are only accessed in API routes and server components.

Example `.env.local`:

```bash
LIVEKIT_URL=wss://your-project.livekit.cloud
LIVEKIT_API_KEY=your_api_key
LIVEKIT_API_SECRET=your_api_secret
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_SK=your_supabase_service_key
```

## Getting Started

### Prerequisites

- Node.js 18+ (Next.js 16 requirement)
- npm
- Access to LiveKit Cloud and Supabase credentials

### Install and Run

```bash
npm install
npm run dev
```

The app runs on http://localhost:3001 (port 3001, not default 3000).

### Authentication

Current implementation uses hardcoded hackathon credentials defined in `lib/constants.ts`. Sign in with those credentials to access protected routes.

## Scripts

| Script | Command | Description |
|--------|---------|-------------|
| dev | `npm run dev` | Start development server on port 3001 |
| build | `npm run build` | Create production build |
| start | `npm start` | Start production server |
| lint | `npm run lint` | Run ESLint |

## Development Workflow

### Adding a New Protected Route

1. Create page in `app/(protected)/your-route/page.tsx`
2. The route is automatically protected by the `AuthProvider` in `app/(protected)/layout.tsx`
3. Wrap with `AppShell` component for consistent layout

### Adding Session Features

1. Update `SessionProvider` state machine in `components/session/session-provider.tsx`
2. Create new view component in `components/session/`
3. Add step handling in provider's render logic

### Adding UI Components

1. Create component in `components/ui/`
2. Use CVA for variants (see `components/ui/button.tsx`)
3. Use `cn()` from `lib/utils.ts` for conditional classes

### Adding API Routes

1. Create route in `app/api/your-route/route.ts`
2. Set `export const revalidate = 0` for dynamic responses
3. Add `Cache-Control: no-store` header if needed
4. Keep secrets server-side only

## Architecture Notes

### Routing and Rendering

- **Next.js App Router** with server and client components
- **Route Groups**: `(protected)` group wraps authenticated routes with `AuthProvider`
- **Pages**: Server components by default; use `"use client"` directive for interactive components

### Data Fetching

- **Server API Routes**: Token generation and metrics queries run server-side
- `POST /api/connection-details` generates LiveKit tokens with language/scenario attributes
- `GET /api/metrics` and `GET /api/metrics/aggregate` query Supabase
- **Client Components**: Fetch from API routes via `fetch()`

### State Management

- **AuthProvider** (`components/auth/auth-provider.tsx`): Uses `useSyncExternalStore` for localStorage sync with proper SSR hydration handling
- **SessionProvider** (`components/session/session-provider.tsx`): Local state machine managing session flow (language → scenario → welcome → session → stats)
- **LiveKit Hooks**: `useVoiceAssistant()`, `useRoomInfo()`, `useTracks()` for real-time voice agent state

### Styling

- **Tailwind CSS 4** via PostCSS (`postcss.config.mjs`)
- **CSS Variables** in `app/globals.css`:
  - `--color-coral: #E07B67` (primary)
  - `--color-yellow: #FBDD8B`
  - `--color-mint: #D4EDDA`
  - `--color-purple: #E8D5F0`
  - `--color-peach: #FDEBD0`
- **CVA** for component variants (`components/ui/button.tsx`)
- **cn()** utility combines clsx + tailwind-merge

### Real-time Voice Integration

- **LiveKit Components**: `LiveKitRoom`, `RoomAudioRenderer` from `@livekit/components-react`
- **Agent State**: Exposed via `useVoiceAssistant()` hook (disconnected, connecting, listening, thinking, speaking)
- **Video Tracks**: Agent avatar video handled via `useTracks()` in `components/session/session-view.tsx`

## Troubleshooting

### LiveKit Connection Fails

- Verify `LIVEKIT_URL`, `LIVEKIT_API_KEY`, `LIVEKIT_API_SECRET` are set correctly
- Ensure backend agent is running: `uv run agents/agent.py dev`
- Check browser console for specific error messages

### Auth Redirect Loop

- Clear localStorage keys `syllabal_auth` and `syllabal_username`
- Verify credentials match those in `lib/constants.ts`

### Supabase Queries Fail

- Verify `SUPABASE_URL` and `SUPABASE_SK` are set
- Ensure `syllabal_user_metrics` table exists in your Supabase project
- Check server logs for error details

### Hydration Mismatch

- The `AuthProvider` uses `useSyncExternalStore` to prevent hydration mismatches
- If issues occur, check that server and client render the same initial state

### Port Conflict

- This app runs on port 3001 by default (see `package.json` dev script)
- If port 3001 is in use, modify the `--port` flag in `package.json`

## Tracking and Design History

The `tracking/` directory contains architecture decision records and implementation documentation:

| File | Description |
|------|-------------|
| `backend-summary.md` | Comprehensive reference for syllabal-be: architecture, voice pipeline, data model, API surface, environment variables, and frontend integration patterns |
| `app-ui.md` | Frontend implementation tracking: authentication design, LiveKit integration, component architecture, routing, and verification status |
| `writing-guide.md` | Documentation standards for tracking files |

When making significant changes, consult existing tracking docs to understand prior decisions and update or create new tracking docs following the format in `writing-guide.md`.

## Contributing

### Code Style

- ESLint configured with `eslint-config-next/core-web-vitals` and TypeScript rules
- Run `npm run lint` before committing

### Testing

- No test suite currently configured
- Manual QA scenarios documented in `tracking/app-ui.md`

### Pull Requests

- Ensure build passes: `npm run build`
- Ensure lint passes: `npm run lint`
- Update relevant tracking document in `tracking/` for significant changes

### Security Notes

- Never commit `.env` or `.env.local` files with real credentials
- Keep `LIVEKIT_API_SECRET` and `SUPABASE_SK` server-side only
- The current auth system uses hardcoded credentials for hackathon purposes; production deployment requires proper authentication

## License

Unknown. Check with project maintainers.
