# Syllabal App UI

```yaml
tracking_id: 2025-12-13__app-ui
status: complete
owner: Claude Code
reviewer:
created: 2025-12-13
updated: 2025-12-13
scope: P0
risk: low
components:
  - frontend
tags:
  - syllabal-app
  - nextjs
  - livekit
  - voice-assistant
  - authentication
  - neobrutalism
  - tailwind
  - framer-motion
```

## 1. Context Snapshot

Problem:
Syllabal needed a production-grade voice AI language learning app frontend that integrates with the existing LiveKit backend and matches the neobrutalist design system from syllabal-fe.

Constraints:
- Must use Next.js 16 App Router with React 19
- Must integrate with existing LiveKit backend (syllabal-be)
- Must match neobrutalist design: 2px black borders, pastel colors, hard shadows
- Authentication must use hardcoded credentials for hackathon demo
- Must be WCAG AA accessible with keyboard navigation

Success Criteria:
- User can sign in with hardcoded credentials (braregorn / FRANCKhackathon1!)
- Protected routes redirect unauthenticated users to sign-in
- User can start a voice session that connects to LiveKit
- Voice assistant states (listening, thinking, speaking) display correctly
- Avatar video renders when agent video track is available
- User can end session and return to home
- Progress page displays mock metrics with demo data badge
- All routes work on 320px-1440px widths

Out of Scope:
- Real authentication system (Supabase integration)
- Backend metrics API integration (mock data only)
- Scenario selection feature
- Stripe payment integration
- Legal pages (Privacy Policy, Terms of Service)

## 2. User Requests

Primary request:
Build the complete syllabal-app product UI from an empty skeleton, integrating LiveKit voice sessions with the backend and matching the syllabal-fe design system.

Source prompts:
- "Build the complete syllabal-app product UI following the plan in tender-wishing-breeze.md"

Clarifications that changed the work:
- None.

## 3. Approach

Chosen approach:
Built a Next.js 16 App Router application with protected route groups. Used useSyncExternalStore for localStorage-based auth state to properly handle SSR hydration. Integrated LiveKit via @livekit/components-react with a session provider pattern that manages connection lifecycle. Copied design tokens and UI components from syllabal-fe to maintain visual consistency.

Alternatives considered:
- Server-side sessions with cookies: Rejected for hackathon simplicity
- Redux for state management: Rejected as overkill for auth-only state
- CSS Modules instead of Tailwind: Rejected to match syllabal-fe patterns

Key invariants:
- No secrets exposed to client (LiveKit credentials server-side only)
- Auth state persists across page refreshes via localStorage
- Protected routes always redirect unauthenticated users
- LiveKit room auto-disconnects on component unmount
- All interactive elements have 44x44px minimum touch target

## 4. Implementation Delta

Summary:
Implemented a complete Next.js 16 application from an empty skeleton. Created the foundation with package.json, TypeScript config, ESLint, and Tailwind CSS 4 setup. Built reusable UI components (Button, Card, Input, SectionLabel) following neobrutalist design. Implemented localStorage-based authentication with sign-in form and protected route wrapper. Integrated LiveKit for voice sessions with session provider, welcome view, and active session view with state indicators. Created home dashboard with welcome card and quick actions, session page for voice conversations, and progress page with mock metrics data.

Key changes:
- Project foundation: Full Next.js 16 setup with all config files
- Auth system: useSyncExternalStore-based auth with hardcoded credentials
- LiveKit integration: Session provider managing connection lifecycle with state display
- UI components: Button, Card, Input, SectionLabel matching syllabal-fe design
- App routes: Home dashboard, session page, progress page with app shell
- Navigation: NavBar with user menu and logout functionality

Interfaces added or modified:
- API:
  - POST /api/connection-details: Returns { serverUrl, roomName, participantToken, participantName }
None other.

Feature flags and config:
- AUTH_STORAGE_KEY: "syllabal_auth" — localStorage key for auth state
- LIVEKIT_URL: Environment variable for LiveKit server URL
- LIVEKIT_API_KEY: Server-side only API key
- LIVEKIT_API_SECRET: Server-side only API secret

## 5. Files Touched

Created:
- `package.json` — Project dependencies and scripts
- `tsconfig.json` — TypeScript configuration with path aliases
- `next.config.ts` — Next.js configuration
- `postcss.config.mjs` — PostCSS with Tailwind CSS 4
- `eslint.config.mjs` — ESLint configuration
- `.env.local.example` — Environment variable template
- `app-config.ts` — App configuration constants
- `app/layout.tsx` — Root layout with fonts and metadata
- `app/globals.css` — Design tokens and Tailwind theme
- `lib/utils.ts` — cn() utility function
- `lib/constants.ts` — Brand colors, auth credentials, assistant states
- `lib/motion.ts` — Framer Motion animation presets
- `lib/auth.ts` — Authentication utilities
- `components/ui/button.tsx` — Button component with variants
- `components/ui/card.tsx` — Neobrutalist card component
- `components/ui/input.tsx` — Form input component
- `components/ui/section-label.tsx` — Badge/label component
- `components/auth/sign-in-form.tsx` — Sign-in form component
- `components/auth/auth-provider.tsx` — Auth context provider
- `components/session/session-provider.tsx` — LiveKit connection manager
- `components/session/session-view.tsx` — In-call UI with avatar
- `components/session/welcome-view.tsx` — Pre-call start screen
- `components/session/session-controls.tsx` — Mic and end call buttons
- `components/session/state-indicator.tsx` — Voice assistant state display
- `components/home/welcome-card.tsx` — Home page CTA card
- `components/home/quick-actions.tsx` — Action buttons grid
- `components/home/recent-sessions.tsx` — Session history stub
- `components/progress/progress-dashboard.tsx` — Metrics dashboard
- `components/progress/metrics-card.tsx` — Individual metric card
- `components/layout/app-shell.tsx` — Main layout wrapper
- `components/layout/nav-bar.tsx` — Top navigation
- `components/layout/user-menu.tsx` — Avatar dropdown with logout
- `app/sign-in/page.tsx` — Public sign-in route
- `app/(protected)/layout.tsx` — Protected route wrapper
- `app/(protected)/page.tsx` — Home dashboard route
- `app/(protected)/session/page.tsx` — Voice session route
- `app/(protected)/progress/page.tsx` — Progress tracking route
- `app/api/connection-details/route.ts` — LiveKit token generation API

Modified:
None (all files created from scratch).

Deleted:
None.

## 6. Decisions (ADR-lite)

Decision: useSyncExternalStore for auth state
Context: Need to sync React state with localStorage while handling SSR hydration correctly.
Choice: Use useSyncExternalStore with getServerSnapshot returning false.
Rationale: Avoids hydration mismatches and properly reacts to storage events for cross-tab sync.
Consequences: Slightly more complex than useState but correctly handles SSR edge cases.

Decision: Hardcoded credentials for hackathon
Context: Backend auth (Supabase) not integrated yet, but need working auth flow for demo.
Choice: Hardcode credentials in constants.ts with localStorage persistence.
Rationale: Allows full auth UX testing without backend dependency; easy to replace later.
Consequences: Not production-ready; must be replaced before launch.

Decision: Session provider pattern for LiveKit
Context: LiveKit requires managing connection lifecycle with proper cleanup.
Choice: Wrap LiveKitRoom in SessionProvider that handles connect/disconnect state.
Rationale: Encapsulates connection logic, provides clean separation between welcome and session views.
Consequences: Simple mental model; session state managed in one place.

Decision: Mock data for progress page
Context: Backend metrics API not available; progress page still needed for demo.
Choice: Display mock metrics with visible "Demo Data" badge.
Rationale: Shows intended UX without misleading users about data authenticity.
Consequences: Must integrate real API when backend provides it.

## 7. Verification

Local verification:
- Build: `npm run build` — pass (6 routes generated)
- Lint: `npm run lint` — pass (0 errors)
- Tests: N/A (no test suite configured)

Manual QA scenarios:
- Sign-in flow: Navigate to / → Redirected to /sign-in → Enter braregorn/FRANCKhackathon1! → Click Sign In → Redirected to home dashboard
- Voice session: From home → Click "Start Session" card → Click "Start Conversation" → Verify LiveKit connects and state indicators appear → Click end call → Return to welcome view
- Logout: Click user avatar → Click "Log out" → Redirected to /sign-in → Navigate to / → Redirected back to /sign-in
- Responsive layout: Resize browser from 1440px to 320px → Verify all layouts reflow correctly without horizontal scroll
- Progress page: Navigate to /progress → Verify metrics cards display with "Demo Data" badge

Observability:
- Logs: Console logging for LiveKit connection errors
- Metrics: None added
- Alerts: None added

## 8. Rollout and Backout

Rollout plan:
Deploy to Vercel preview environment. Verify sign-in, session connection, and navigation work correctly. Ensure environment variables (LIVEKIT_URL, LIVEKIT_API_KEY, LIVEKIT_API_SECRET) are configured. Then promote to production.

Backout plan:
Revert via Vercel deployment rollback. No database migrations or persistent state to worry about.

## 9. Risks and Follow-ups

Risks:
- Hardcoded credentials in source: Low impact as repo is private; must replace before public launch.
- Mock progress data: Users may be confused; mitigated by visible "Demo Data" badge.

Follow-ups:
- [ ] Integrate Supabase authentication when backend is ready
- [ ] Connect progress page to backend metrics API
- [ ] Add scenario selection feature
- [ ] Add loading skeleton states for better perceived performance
- [ ] Add error boundary for graceful error handling
- [ ] Configure proper favicon and app icons
- [ ] Add analytics tracking events
