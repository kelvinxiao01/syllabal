# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Syllabal is a monorepo containing a voice AI agent application with a Next.js frontend and Python backend:
- **syllabal-fe**: Next.js 16 frontend with LiveKit voice agent UI
- **syllabal-be**: Python backend with LiveKit Agents, Anam avatars, and DigitalOcean LLM

## Development Commands

### Frontend (syllabal-fe)
```bash
cd syllabal-fe
npm install          # Install dependencies
npm run dev          # Start development server (http://localhost:3000)
npm run build        # Build for production
npm start            # Start production server
npm run lint         # Run ESLint
```

### Backend (syllabal-be)
```bash
cd syllabal-be
uv run agents/agent.py dev    # Run the LiveKit voice agent in development mode
```

## Architecture

### Frontend Structure
- **Framework**: Next.js 16 with App Router
- **Styling**: Tailwind CSS 4 with PostCSS
- **LiveKit Integration**: Real-time voice/video communication
- **UI Components**: Custom components using Radix UI and class-variance-authority
- **TypeScript**: Strict mode enabled, path alias `@/*` maps to project root
- **Key Dependencies**:
  - `@livekit/components-react` - LiveKit React components and hooks
  - `livekit-client` - LiveKit JavaScript client SDK
  - `livekit-server-sdk` - Server-side token generation

### Backend Structure
- **Python Version**: Requires Python 3.13+
- **Package Manager**: Uses uv (configured in pyproject.toml)
- **Entry Point**: `agents/agent.py` - LiveKit voice agent
- **Voice Pipeline**:
  - **STT**: Deepgram Nova-3 (Speech-to-Text)
  - **LLM**: DigitalOcean GenAI (meta-llama/llama-3.3-70b-instruct)
  - **TTS**: Cartesia Sonic-3 (Text-to-Speech)
  - **Avatar**: Anam AI avatar rendering
  - **VAD**: Silero Voice Activity Detection
  - **Noise Cancellation**: LiveKit BVC (Background Voice Cancellation)
- **Features**:
  - Preemptive generation for faster responses
  - Interruption handling
  - Background noise cancellation

### Key Configuration Files
- Frontend: `tsconfig.json`, `next.config.ts`, `eslint.config.mjs`, `postcss.config.mjs`, `app-config.ts`
- Backend: `pyproject.toml`, `.python-version`, `.env`

## Repository Structure
```
syllabal/
├── syllabal-fe/              # Next.js frontend
│   ├── app/
│   │   ├── api/
│   │   │   └── connection-details/
│   │   │       └── route.ts  # LiveKit token generation API
│   │   ├── layout.tsx        # Root layout
│   │   ├── page.tsx          # Main page (renders App component)
│   │   └── globals.css       # Global styles
│   ├── components/
│   │   ├── ui/
│   │   │   └── button.tsx    # Reusable button component
│   │   ├── app.tsx           # Main app with LiveKit room
│   │   ├── view-controller.tsx
│   │   ├── welcome-view.tsx  # Pre-call landing page
│   │   └── session-view.tsx  # Active call interface
│   ├── lib/
│   │   └── utils.ts          # Utility functions
│   ├── app-config.ts         # App configuration
│   └── .env                  # LiveKit credentials
└── syllabal-be/              # Python backend
    ├── agents/
    │   └── agent.py          # LiveKit voice agent
    └── .env                  # API keys for services
```

## Environment Variables

### Frontend (.env in syllabal-fe/)
```bash
# LiveKit Server
LIVEKIT_URL=wss://your-project.livekit.cloud
LIVEKIT_API_KEY=your_api_key
LIVEKIT_API_SECRET=your_api_secret
NEXT_PUBLIC_LIVEKIT_URL=wss://your-project.livekit.cloud
```

### Backend (.env in syllabal-be/)
```bash
# LiveKit
LIVEKIT_URL=wss://your-project.livekit.cloud
LIVEKIT_API_KEY=your_api_key
LIVEKIT_API_SECRET=your_api_secret

# Voice Services
DEEPGRAM_API_KEY=your_deepgram_key
CARTESIA_API_KEY=your_cartesia_key

# LLM
DIGITALOCEAN_GENAI_API_KEY=your_do_genai_key
DO_MODEL_ID=meta-llama/llama-3.3-70b-instruct

# Avatar
ANAM_API_KEY=your_anam_key
ANAM_AVATAR_ID=your_avatar_id
ANAM_AVATAR_NAME=AI Friend
```

## How It Works

1. **User visits frontend** → Sees welcome screen
2. **Clicks "Start conversation"** → Frontend calls `/api/connection-details`
3. **API generates token** → Server-side token generation with LiveKit credentials
4. **Frontend joins room** → LiveKit room connection established
5. **Backend agent detects room** → Agent joins the same room automatically
6. **Voice pipeline activates**:
   - User speaks → Deepgram transcribes → DigitalOcean LLM generates response → Cartesia speaks
   - Anam avatar provides visual representation
   - Background noise cancellation cleans audio
   - Preemptive generation reduces latency
7. **Real-time conversation** → Bidirectional audio/video streaming via LiveKit

## Path Aliases
Frontend uses `@/*` to reference files from the project root (configured in tsconfig.json).

## Important Notes

- **Noise Cancellation**: Do NOT enable Krisp on frontend when using BVC on backend
- **Token Generation**: Always happens server-side for security
- **Agent Lifecycle**: Agent automatically joins/leaves rooms based on participant activity
