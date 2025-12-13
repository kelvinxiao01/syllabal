# syllabal-fe

## Project

Next.js frontend for Syllabal, a voice AI language learning application.

## Overview

This frontend serves two primary functions:

1. **Marketing Landing Page** (`/`) - An 8-section marketing site with neobrutalist design aesthetic, built with Framer Motion animations
2. **Voice Agent Interface** (`/test`) - Real-time voice conversation UI powered by LiveKit for AI-assisted language practice

The application connects to a Python backend running LiveKit Agents for voice processing (STT/TTS) and LLM integration.

## Tech Stack

| Technology | Version | Purpose |
|------------|---------|---------|
| Next.js | 16.0.10 | React framework with App Router |
| React | 19.2.1 | UI library |
| TypeScript | ^5 | Type safety |
| Tailwind CSS | ^4 | Utility-first styling |
| Framer Motion | ^12.23.26 | Animations |
| LiveKit | ^2.x | Real-time voice/video |
| Supabase | ^2.48.1 | Backend database |

## Project Structure

```
syllabal-fe/
├── app/                    # Next.js App Router
│   ├── api/
│   │   ├── connection-details/  # LiveKit token generation
│   │   └── metrics/             # User metrics from Supabase
│   ├── test/               # Voice agent test page
│   ├── test-metrics/       # Metrics display page
│   ├── layout.tsx          # Root layout, fonts, metadata
│   ├── page.tsx            # Landing page (/)
│   ├── globals.css         # Global styles, CSS variables
│   ├── sitemap.ts          # Sitemap generation
│   └── robots.ts           # robots.txt generation
├── components/
│   ├── landing/            # Marketing page sections (NavBar, Hero, Pricing, etc.)
│   ├── ui/                 # Reusable primitives (Button, Card, FAQAccordion)
│   ├── app.tsx             # LiveKit room wrapper
│   ├── view-controller.tsx # View routing (welcome vs session)
│   ├── welcome-view.tsx    # Pre-call interface
│   └── session-view.tsx    # Active call interface
├── lib/
│   ├── supabase.ts         # Supabase client initialization
│   ├── utils.ts            # cn() class name utility
│   ├── analytics.ts        # Event tracking placeholder
│   ├── motion.ts           # Framer Motion presets
│   └── constants.ts        # Marketing copy, colors, config
├── public/                 # Static assets (logos, favicons)
├── tracking/               # Architecture decisions and design history
└── app-config.ts           # Application configuration interface
```

## Configuration

### Environment Variables

Create a `.env.local` file in the project root with the following variables:

| Variable | Required | Purpose | Consumed In |
|----------|----------|---------|-------------|
| `LIVEKIT_URL` | Yes | LiveKit server WebSocket URL | `app/api/connection-details/route.ts` |
| `LIVEKIT_API_KEY` | Yes | LiveKit API key for token generation | `app/api/connection-details/route.ts` |
| `LIVEKIT_API_SECRET` | Yes | LiveKit API secret for token signing | `app/api/connection-details/route.ts` |
| `SUPABASE_URL` | Yes | Supabase project URL | `lib/supabase.ts` |
| `SUPABASE_SK` | Yes | Supabase service key | `lib/supabase.ts` |

Example `.env.local`:

```bash
LIVEKIT_URL=wss://your-project.livekit.cloud
LIVEKIT_API_KEY=your_api_key
LIVEKIT_API_SECRET=your_api_secret
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_SK=your_supabase_service_key
```

**Note:** No `.env.example` file exists in the repository. Obtain credentials from team members or respective service dashboards.

## Getting Started

### Prerequisites

- Node.js 18+ (Next.js 16 requirement; no version pinning in this repo)
- npm

### Install and Run

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) for the landing page.
Open [http://localhost:3000/test](http://localhost:3000/test) for the voice agent interface.

## Scripts

| Script | Command | Description |
|--------|---------|-------------|
| dev | `npm run dev` | Start development server |
| build | `npm run build` | Create production build |
| start | `npm start` | Start production server |
| lint | `npm run lint` | Run ESLint |

## Development Workflow

### Adding a New Landing Section

1. Create component in `components/landing/YourSection.tsx`
2. Add content constants to `lib/constants.ts`
3. Export from `components/landing/index.ts`
4. Import and render in `app/page.tsx`
5. Follow existing animation patterns from `lib/motion.ts`

### Adding a UI Component

1. Create component in `components/ui/YourComponent.tsx`
2. Use CVA for variant styling if needed (see `components/ui/button.tsx`)
3. Use `cn()` utility from `lib/utils.ts` for conditional classes

### Adding an API Route

1. Create route in `app/api/your-route/route.ts`
2. Set `export const revalidate = 0` for dynamic responses
3. Use `NextResponse.json()` for responses
4. Add `Cache-Control: no-store` header if caching should be disabled

## Architecture Notes

### Data Fetching

- **Server-side API routes** handle token generation and database queries
- `POST /api/connection-details` generates LiveKit participant tokens with 15-minute TTL
- `GET /api/metrics` fetches latest row from `syllabal_user_metrics` table via Supabase
- Client components fetch from these API routes; no direct database access from client

### State Management

- No global state library (Redux, Zustand, etc.)
- Component-level state via React `useState`
- LiveKit hooks (`useVoiceAssistant`, `useRoomInfo`, `useTracks`) for voice agent state in `session-view.tsx`
- Configuration passed via props through `AppConfig` interface

### Styling

- **Tailwind CSS 4** via PostCSS plugin (`postcss.config.mjs`)
- **CSS variables** for brand colors defined in `app/globals.css`:
  - `--color-coral: #E07B67`
  - `--color-yellow: #FBDD8B`
  - `--color-mint: #D4EDDA`
  - `--color-purple: #E8D5F0`
  - `--color-peach: #FDEBD0`
- **CVA (class-variance-authority)** for component variants (`components/ui/button.tsx`)
- **cn() utility** (`lib/utils.ts`) combines clsx + tailwind-merge for class composition
- **Custom fonts**: Geist (default), Epilogue (headings), Lexend Mega (badges)

### Animations

- **Framer Motion** with centralized presets in `lib/motion.ts`
- All animations use `transform`/`opacity` only for 60fps performance
- Scroll-triggered via `whileInView` prop
- Stagger effects for card grids via `staggerContainer` and `staggerRows` variants

## Troubleshooting

### LiveKit Connection Fails

- Verify `LIVEKIT_URL`, `LIVEKIT_API_KEY`, and `LIVEKIT_API_SECRET` are set
- Check browser console for specific error messages
- Ensure backend agent is running and can connect to the same LiveKit server

### Supabase Queries Fail

- Verify `SUPABASE_URL` and `SUPABASE_SK` are set
- Check that `syllabal_user_metrics` table exists in your Supabase project
- Review server logs for Supabase error messages

### Build Errors with TypeScript

- Run `npm run lint` to identify type errors
- Check `tsconfig.json` for strict mode settings
- Verify imports use `@/` path alias correctly

### Styles Not Applying

- Ensure Tailwind classes are complete (no string interpolation breaking detection)
- Check `globals.css` is imported in `app/layout.tsx`
- Verify PostCSS config includes `@tailwindcss/postcss`

## Contributing

### Code Style

- ESLint configured with `eslint-config-next/core-web-vitals` and TypeScript rules
- Run `npm run lint` before committing
- No Prettier configured; Tailwind class ordering is not enforced

### Testing

- No test suite is currently configured
- Manual QA scenarios documented in `tracking/landing-page.md`

### Pull Requests

- Ensure build passes: `npm run build`
- Ensure lint passes: `npm run lint`
- Update relevant tracking document in `tracking/` for significant changes

## Tracking and Design History

The `tracking/` directory contains architecture decision records and feature implementation history:

| File | Description |
|------|-------------|
| `landing-page.md` | Complete implementation record for the marketing landing page: context, decisions, file changes, verification steps, and follow-ups |
| `writing-guide.md` | Meta-documentation standard defining how tracking documents should be written |

When making significant changes, consult existing tracking docs to understand prior decisions and update or create new tracking docs following the format in `writing-guide.md`.