# Syllabal

> Real-time AI voice conversation platform powered by LiveKit, with intelligent avatar rendering and advanced voice processing

[![Next.js](https://img.shields.io/badge/Next.js-16.0-black?logo=next.js)](https://nextjs.org/)
[![Python](https://img.shields.io/badge/Python-3.13+-blue?logo=python)](https://www.python.org/)
[![LiveKit](https://img.shields.io/badge/LiveKit-Agents-orange)](https://livekit.io/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.0-blue?logo=typescript)](https://www.typescriptlang.org/)
[![License](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)

Syllabal is a language app built around one simple idea: you learn fastest by actually talking. Instead of drills, card-matching, and streak-chasing, you hop into short, video-style conversations with an AI companion who looks and feels like a real person. You pick a real-life scenario (talking about family, going on a trip, or dinging out at a restaurant) and the AI listens, answers, and corrects you in the moment, with clear feedback on pronunciation, intonation, and pace. Progress is tracked in terms of minutes spoken, situations mastered, and how your speaking score improves over time, so you always know if you’re getting more conversation-ready.

Syllabal is not a grammar textbook, a flashcard app, or a marketplace for live tutors. It won’t bury you in rules, XP points, or endless multiple-choice questions. Instead, it assumes you’re busy and gives you focused 10-minute sessions you can realistically stick to, mostly on speaking and listening with just enough reading to support that. Think of it as your always-available conversation partner that helps you go from "I’ve done lessons" to "I can actually say this out loud to a real person."

## Table of Contents

- [Features](#features)
- [Architecture](#architecture)
- [Prerequisites](#prerequisites)
- [Getting Started](#getting-started)
  - [Quick Start](#quick-start)
  - [Frontend Setup](#frontend-setup)
  - [Backend Setup](#backend-setup)
- [Configuration](#configuration)
- [Development](#development)
- [Production Deployment](#production-deployment)
- [Project Structure](#project-structure)
- [Tech Stack](#tech-stack)
- [API Reference](#api-reference)
- [Performance Optimization](#performance-optimization)
- [Troubleshooting](#troubleshooting)
- [Contributing](#contributing)
- [License](#license)

## Features

### Core Capabilities
- **Real-time Voice Conversations**: Ultra-low latency bidirectional audio streaming via LiveKit WebRTC
- **AI Avatar Rendering**: Visual avatar representation powered by Anam AI
- **Advanced Voice Pipeline**:
  - Speech-to-Text: Deepgram Nova-3 for accurate transcription
  - Language Model: Meta LLaMA 3.3 70B via DigitalOcean GenAI
  - Text-to-Speech: Cartesia Sonic-3 for natural voice synthesis
- **Intelligent Audio Processing**:
  - Background noise cancellation (LiveKit BVC)
  - Voice Activity Detection (Silero VAD)
  - Interruption handling for natural conversations
  - Preemptive generation for reduced response latency
- **Modern Web Interface**: Responsive Next.js frontend with Tailwind CSS
- **Secure Token Management**: Server-side LiveKit token generation
- **Production Ready**: TypeScript strict mode, environment-based configuration, error handling

### User Experience
- Clean, intuitive welcome screen
- One-click conversation initiation
- Real-time audio/video feedback
- Responsive design for mobile and desktop
- Automatic room cleanup and connection management

## Architecture

Syllabal follows a modern client-server architecture with clear separation of concerns:

```
┌─────────────────┐         WebRTC/WSS          ┌─────────────────┐
│                 │◄──────────────────────────►│                 │
│  Next.js Client │                             │  LiveKit Cloud  │
│  (TypeScript)   │         Token API           │                 │
│                 │◄────────────────────────────┤                 │
└─────────────────┘                             │                 │
                                                │                 │
                                                │                 │
┌─────────────────┐         WebRTC/WSS          │                 │
│  Python Agent   │◄──────────────────────────►│                 │
│  (LiveKit)      │                             └─────────────────┘
└─────────────────┘
        │
        ├──► Deepgram (STT)
        ├──► DigitalOcean GenAI (LLM)
        ├──► Cartesia (TTS)
        └──► Anam AI (Avatar)
```

### Data Flow

1. User visits frontend and initiates conversation
2. Frontend requests connection token from `/api/connection-details`
3. Server generates secure LiveKit token with room credentials
4. Frontend connects to LiveKit room using token
5. Backend agent automatically detects new room and joins
6. Voice pipeline processes conversation in real-time:
   - User audio → Deepgram STT → Text
   - Text → DigitalOcean LLM → Response
   - Response → Cartesia TTS → AI audio
   - Avatar synchronization via Anam AI
7. Bidirectional streaming continues until user disconnects

## Prerequisites

### Required
- **Node.js**: v18.0.0 or higher
- **Python**: 3.13 or higher
- **uv**: Python package manager ([installation guide](https://github.com/astral-sh/uv))
- **Git**: For version control

### API Keys Required
- LiveKit account ([create free account](https://livekit.io/))
- Deepgram API key ([get key](https://deepgram.com/))
- Cartesia API key ([get key](https://cartesia.ai/))
- DigitalOcean GenAI API key ([get key](https://www.digitalocean.com/products/gen-ai))
- Anam AI API key and Avatar ID ([get key](https://anam.ai/))

## Getting Started

### Quick Start

```bash
# Clone the repository
git clone https://github.com/kelvinxiao01/syllabal.git
cd syllabal

# Setup frontend
cd syllabal-fe
npm install
cp .env.example .env
# Edit .env with your LiveKit credentials

# In a new terminal, setup backend
cd syllabal-be
cp .env.example .env
# Edit .env with all required API keys

# Start frontend (terminal 1)
cd syllabal-fe
npm run dev

# Start backend agent (terminal 2)
cd syllabal-be
uv run agents/agent.py dev
```

Visit [http://localhost:3000](http://localhost:3000) to start a conversation!

### Frontend Setup

```bash
cd syllabal-fe

# Install dependencies
npm install

# Create environment file
cat > .env << EOF
LIVEKIT_URL=wss://your-project.livekit.cloud
LIVEKIT_API_KEY=your_api_key
LIVEKIT_API_SECRET=your_api_secret
NEXT_PUBLIC_LIVEKIT_URL=wss://your-project.livekit.cloud
EOF

# Start development server
npm run dev

# Build for production
npm run build
npm start

# Run linter
npm run lint
```

### Backend Setup

```bash
cd syllabal-be

# Ensure Python 3.13+ is installed
python --version

# Install uv if not already installed
curl -LsSf https://astral.sh/uv/install.sh | sh

# Create environment file
cat > .env << EOF
# LiveKit Configuration
LIVEKIT_URL=wss://your-project.livekit.cloud
LIVEKIT_API_KEY=your_api_key
LIVEKIT_API_SECRET=your_api_secret

# Speech-to-Text
DEEPGRAM_API_KEY=your_deepgram_key

# Text-to-Speech
CARTESIA_API_KEY=your_cartesia_key

# Language Model
DIGITALOCEAN_GENAI_API_KEY=your_do_genai_key
DO_MODEL_ID=meta-llama/llama-3.3-70b-instruct

# Avatar
ANAM_API_KEY=your_anam_key
ANAM_AVATAR_ID=your_avatar_id
ANAM_AVATAR_NAME=AI Friend
EOF

# Run the agent
uv run agents/agent.py dev
```

## Configuration

### Environment Variables

#### Frontend (`syllabal-fe/.env`)

| Variable | Description | Required | Default |
|----------|-------------|----------|---------|
| `LIVEKIT_URL` | LiveKit server WebSocket URL | Yes | - |
| `LIVEKIT_API_KEY` | LiveKit API key for server-side operations | Yes | - |
| `LIVEKIT_API_SECRET` | LiveKit API secret for token generation | Yes | - |
| `NEXT_PUBLIC_LIVEKIT_URL` | Public LiveKit URL for client-side connection | Yes | - |

#### Backend (`syllabal-be/.env`)

| Variable | Description | Required | Default |
|----------|-------------|----------|---------|
| `LIVEKIT_URL` | LiveKit server WebSocket URL | Yes | - |
| `LIVEKIT_API_KEY` | LiveKit API key | Yes | - |
| `LIVEKIT_API_SECRET` | LiveKit API secret | Yes | - |
| `DEEPGRAM_API_KEY` | Deepgram API key for STT | Yes | - |
| `CARTESIA_API_KEY` | Cartesia API key for TTS | Yes | - |
| `DIGITALOCEAN_GENAI_API_KEY` | DigitalOcean GenAI API key | Yes | - |
| `DO_MODEL_ID` | LLM model identifier | No | `meta-llama/llama-3.3-70b-instruct` |
| `ANAM_API_KEY` | Anam AI API key | Yes | - |
| `ANAM_AVATAR_ID` | Anam avatar identifier | Yes | - |
| `ANAM_AVATAR_NAME` | Display name for avatar | No | `AI Friend` |

### Application Configuration

Frontend configuration is managed in [app-config.ts](syllabal-fe/app-config.ts). Key settings:

```typescript
export const appConfig = {
  name: "Syllabal",
  description: "AI Voice Conversation Platform",
  // Add custom configuration here
};
```

## Development

### Frontend Development

```bash
cd syllabal-fe

# Start dev server with hot reload
npm run dev

# Type checking
npx tsc --noEmit

# Linting
npm run lint

# Format code (if prettier is configured)
npm run format
```

### Backend Development

```bash
cd syllabal-be

# Run agent in development mode
uv run agents/agent.py dev

# Python dependencies are managed in pyproject.toml
# Add new dependency:
# Edit pyproject.toml, then run:
uv sync
```

### Code Quality

- **Frontend**: ESLint with Next.js config, TypeScript strict mode
- **Backend**: Python 3.13+ type hints, proper error handling
- **Git Workflow**: Feature branches, pull requests, code review

### Development Best Practices

1. **Never commit API keys**: Use `.env` files (gitignored)
2. **Type safety**: Leverage TypeScript and Python type hints
3. **Error handling**: Implement proper try-catch and error boundaries
4. **Testing**: Write unit tests for critical business logic
5. **Documentation**: Update README and inline comments for complex logic

## Production Deployment

### Frontend (Vercel Recommended)

```bash
# Build for production
cd syllabal-fe
npm run build

# Test production build locally
npm start

# Deploy to Vercel
vercel deploy --prod
```

**Environment Variables**: Set all `LIVEKIT_*` variables in Vercel dashboard.

### Backend (Cloud VM or Container)

```bash
# Build and run with Docker (recommended)
cd syllabal-be
docker build -t syllabal-agent .
docker run -d --env-file .env syllabal-agent

# Or run directly with uv
uv run agents/agent.py
```

**System Requirements**:
- 2+ CPU cores
- 2GB+ RAM
- Python 3.13+ runtime
- Low-latency network connection

### Important Production Notes

⚠️ **Noise Cancellation**: Do NOT enable Krisp on the frontend when using LiveKit BVC (Background Voice Cancellation) on the backend. This causes audio quality degradation.

🔒 **Security**:
- Always generate LiveKit tokens server-side
- Never expose API secrets in client-side code
- Use HTTPS/WSS in production
- Implement rate limiting on token endpoint

## Project Structure

```
syllabal/
├── syllabal-fe/              # Next.js frontend application
│   ├── app/
│   │   ├── api/
│   │   │   └── connection-details/
│   │   │       └── route.ts  # LiveKit token generation endpoint
│   │   ├── layout.tsx        # Root layout with metadata
│   │   ├── page.tsx          # Main page entry point
│   │   └── globals.css       # Global styles and Tailwind imports
│   ├── components/
│   │   ├── ui/
│   │   │   └── button.tsx    # Reusable UI components
│   │   ├── app.tsx           # Main app component with LiveKit room
│   │   ├── view-controller.tsx    # View state management
│   │   ├── welcome-view.tsx  # Pre-call landing page
│   │   └── session-view.tsx  # Active call interface
│   ├── lib/
│   │   └── utils.ts          # Utility functions (cn, etc.)
│   ├── app-config.ts         # Application configuration
│   ├── package.json          # Node dependencies and scripts
│   ├── tsconfig.json         # TypeScript configuration
│   ├── next.config.ts        # Next.js configuration
│   ├── tailwind.config.ts    # Tailwind CSS configuration
│   └── .env                  # Environment variables (gitignored)
│
├── syllabal-be/              # Python backend application
│   ├── agents/
│   │   └── agent.py          # LiveKit voice agent implementation
│   ├── pyproject.toml        # Python dependencies and project config
│   ├── .python-version       # Required Python version (3.13+)
│   └── .env                  # Environment variables (gitignored)
│
├── CLAUDE.md                 # AI assistant project instructions
└── README.md                 # This file
```

## Tech Stack

### Frontend
- **Framework**: [Next.js 16](https://nextjs.org/) - React framework with App Router
- **Language**: [TypeScript 5](https://www.typescriptlang.org/) - Type-safe JavaScript
- **Styling**: [Tailwind CSS 4](https://tailwindcss.com/) - Utility-first CSS
- **UI Components**: [Radix UI](https://www.radix-ui.com/) - Accessible component primitives
- **Real-time Communication**:
  - [LiveKit Client SDK](https://github.com/livekit/client-sdk-js) - WebRTC client
  - [@livekit/components-react](https://github.com/livekit/components-js) - React components
- **Animation**: [Framer Motion](https://www.framer.com/motion/) - Production-ready animations
- **Database**: [Supabase](https://supabase.com/) - PostgreSQL database

### Backend
- **Language**: Python 3.13+
- **Framework**: [LiveKit Agents](https://github.com/livekit/agents) - Voice agent framework
- **Package Manager**: [uv](https://github.com/astral-sh/uv) - Fast Python package manager
- **Voice Pipeline**:
  - **STT**: [Deepgram Nova-3](https://deepgram.com/) - Speech recognition
  - **LLM**: [Meta LLaMA 3.3 70B](https://www.llama.com/) via DigitalOcean GenAI
  - **TTS**: [Cartesia Sonic-3](https://cartesia.ai/) - Neural text-to-speech
  - **Avatar**: [Anam AI](https://anam.ai/) - Avatar rendering
  - **VAD**: [Silero VAD](https://github.com/snakers4/silero-vad) - Voice activity detection
  - **Noise Cancellation**: LiveKit BVC - Background voice cancellation

### Infrastructure
- **Real-time**: [LiveKit Cloud](https://livekit.io/) - WebRTC SFU
- **Database**: [Supabase](https://supabase.com/) - PostgreSQL with real-time subscriptions

## API Reference

### REST Endpoints

#### `POST /api/connection-details`

Generates a LiveKit token for client connection.

**Request Body**:
```typescript
{
  roomName?: string;  // Optional room identifier
  participantName?: string;  // Optional participant name
}
```

**Response**:
```typescript
{
  serverUrl: string;  // LiveKit WebSocket URL
  participantToken: string;  // JWT token for room access
  participantName: string;  // Assigned participant name
}
```

**Error Responses**:
- `500 Internal Server Error`: Token generation failed

**Example**:
```typescript
const response = await fetch('/api/connection-details', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ roomName: 'my-room' })
});
const { serverUrl, participantToken } = await response.json();
```

## Performance Optimization

### Implemented Optimizations

1. **Preemptive Generation**: Backend starts generating responses before user finishes speaking
2. **Background Noise Cancellation**: LiveKit BVC removes background noise without quality loss
3. **Interruption Handling**: Natural conversation flow with support for mid-sentence interruptions
4. **WebRTC Optimization**: Direct peer-to-peer streaming when possible, SFU for scaling
5. **Client-side Caching**: React component memoization and Next.js automatic code splitting

### Performance Metrics

- **First Response Latency**: ~500-800ms (STT + LLM + TTS pipeline)
- **Sustained Latency**: ~200-400ms (with preemptive generation)
- **WebRTC Latency**: <100ms (peer-to-peer), <200ms (via SFU)
- **Bundle Size**: Frontend JS <500KB gzipped

### Monitoring Recommendations

- Track LiveKit room statistics via dashboard
- Monitor API latency for Deepgram, Cartesia, and DigitalOcean
- Set up error tracking (e.g., Sentry)
- Monitor server CPU/memory for backend agent

## Troubleshooting

### Common Issues

#### Frontend won't connect to LiveKit

**Symptoms**: Connection timeout, WebSocket error
**Solutions**:
- Verify `NEXT_PUBLIC_LIVEKIT_URL` matches `LIVEKIT_URL`
- Check LiveKit dashboard for service status
- Ensure WebSocket connections are not blocked by firewall
- Verify API key/secret are correct in `.env`

#### Backend agent doesn't join room

**Symptoms**: Agent not visible in LiveKit dashboard
**Solutions**:
- Check backend logs for authentication errors
- Verify `LIVEKIT_URL`, `LIVEKIT_API_KEY`, `LIVEKIT_API_SECRET` match frontend
- Ensure Python 3.13+ is installed: `python --version`
- Try running agent with verbose logging

#### Audio quality issues

**Symptoms**: Choppy audio, echo, static
**Solutions**:
- **DO NOT** enable Krisp when using LiveKit BVC
- Check network connection quality
- Verify microphone permissions in browser
- Test with different browser (Chrome recommended)
- Check Deepgram/Cartesia API status

#### Agent responses are slow

**Symptoms**: Long delays between speech and response
**Solutions**:
- Verify DigitalOcean GenAI API key is valid
- Check network latency to API endpoints
- Consider using a faster LLM model (trade-off: quality vs speed)
- Ensure preemptive generation is enabled in agent code

#### Token generation fails

**Symptoms**: 500 error from `/api/connection-details`
**Solutions**:
- Check server logs for detailed error message
- Verify `LIVEKIT_API_KEY` and `LIVEKIT_API_SECRET` are set
- Ensure variables are not accidentally exposed in client-side code
- Restart Next.js dev server after changing `.env`

### Debug Mode

Enable verbose logging:

```bash
# Frontend - check browser console
# Backend
export LIVEKIT_LOG_LEVEL=debug
uv run agents/agent.py dev
```

### Getting Help

- **LiveKit**: [Discord community](https://livekit.io/discord)
- **Issues**: [GitHub Issues](https://github.com/kelvinxiao01/syllabal/issues)
- **Documentation**: See [CLAUDE.md](CLAUDE.md) for development guidelines

## Contributing

We welcome contributions! Please follow these guidelines:

### Contribution Workflow

1. **Fork the repository**
2. **Create a feature branch**: `git checkout -b feature/your-feature-name`
3. **Make your changes**: Follow code style and best practices
4. **Test thoroughly**: Ensure both frontend and backend work
5. **Commit with clear messages**: `git commit -m "feat: add X feature"`
6. **Push to your fork**: `git push origin feature/your-feature-name`
7. **Open a Pull Request**: Describe changes and link related issues

### Code Style

- **TypeScript/JavaScript**: Follow ESLint configuration
- **Python**: Follow PEP 8, use type hints
- **Commits**: Use [Conventional Commits](https://www.conventionalcommits.org/)
  - `feat:` New feature
  - `fix:` Bug fix
  - `docs:` Documentation changes
  - `refactor:` Code refactoring
  - `test:` Adding tests
  - `chore:` Maintenance tasks

### Testing Checklist

Before submitting PR:
- [ ] Frontend builds without errors (`npm run build`)
- [ ] Backend runs without errors
- [ ] Linter passes (`npm run lint`)
- [ ] TypeScript type checks pass
- [ ] Tested on Chrome and Firefox
- [ ] Environment variables documented
- [ ] README updated if needed

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

**Built with ❤️ using LiveKit, Next.js, and modern AI technologies**

For questions or support, please [open an issue](https://github.com/kelvinxiao01/syllabal/issues) or reach out to the maintainers.
