# Syllabal Marketing Landing Page

```yaml
tracking_id: 2025-12-13__landing-page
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
  - landing-page
  - marketing
  - nextjs
  - tailwind
  - framer-motion
  - seo
  - responsive
  - accessibility
```

## 1. Context Snapshot

Problem:
Syllabal needs a production-grade marketing landing page that differentiates it from drill-based language apps, highlights the AI companion experience, and drives free plan signups.

Constraints:
- Must use Next.js 16 App Router, Tailwind CSS 4, Framer Motion
- Must follow neobrutalist SaaS aesthetic with pastel colors and thick black borders
- Must achieve 90+ Lighthouse performance score
- Must be WCAG AA accessible
- All CTAs link to app.syllabal.com

Success Criteria:
- Landing page renders all 8 sections (Hero, Problem, Edge, How It Works, Testimonials, Pricing, FAQ, Footer)
- Mobile navigation modal works with focus trap and keyboard support
- All Framer Motion animations run at 60fps
- Smooth scroll navigation accounts for sticky header offset
- SEO metadata and structured data are properly configured
- Analytics placeholder events are wired up
- Build and lint pass with no errors

Out of Scope:
- Actual analytics provider integration (placeholder only)
- Stripe checkout integration (URL placeholder only)
- Sign-in page implementation (separate deployment)
- Legal pages (Privacy Policy, Terms of Service)
- Image asset creation (placeholders used)

## 2. User Requests

Primary request:
Create a detailed sprint plan for implementing the marketing landing page per the PRD.

Source prompts:
- "Read over syllabal-fe/prd/landing-page.xml and create a detailed sprint plan from the point of view of a 10x engineer with clearly defined phases and small steps to build up to the final product."

Clarifications that changed the work:
- None.

## 3. Approach

Chosen approach:
Build the landing page in 7 phases: (1) Foundation setup with fonts, colors, and utilities, (2) Core UI components, (3) Navigation with mobile modal, (4) All 8 landing sections, (5) SEO configuration, (6) Responsive polish and accessibility, (7) Integration testing. Each section is a separate component in components/landing/ for maintainability.

Alternatives considered:
- Single-file page component: Rejected due to maintainability concerns with 800+ lines
- CSS Modules instead of Tailwind: Rejected as Tailwind 4 is already configured and matches PRD

Key invariants:
- All copy strings centralized in lib/constants.ts for future i18n
- All animations use transform/opacity only for 60fps performance
- No secrets or API keys in frontend code
- All CTAs consistently link to app.syllabal.com

## 4. Implementation Delta

Summary:
Implemented a complete 8-section marketing landing page with neobrutalist design aesthetic. Added Framer Motion for animations including hero slide-in, staggered card reveals, and accordion transitions. Created reusable UI components (Card, SectionLabel, SectionWrapper, StarRating, FAQAccordion) and section-specific components. Configured SEO metadata, sitemap, robots.txt, and viewport settings. Added analytics placeholder with trackEvent function for future provider integration.

Key changes:
- Installed framer-motion for animations: Adds scroll-triggered animations and hover effects
- Added Epilogue and Lexend Mega fonts: Primary typography and badge styling per PRD
- Created brand color system in globals.css: Coral, yellow, mint, purple, peach palette
- Built 5 reusable UI components: Card, SectionLabel, SectionWrapper, StarRating, FAQAccordion
- Built 10 landing page components: NavBar, MobileNavModal, Hero, ProblemSection, EdgeSection, HowItWorks, Testimonials, Pricing, FAQ, Footer
- Added analytics tracking: All CTAs and interactions wired with trackEvent calls
- Configured complete SEO: Open Graph, Twitter Cards, sitemap, robots.txt, viewport

Interfaces added or modified:
None.

Feature flags and config:
- NEXT_PUBLIC_APP_URL: https://app.syllabal.com — CTA destination
- NEXT_PUBLIC_ANALYTICS_ENABLED: false — Analytics toggle

## 5. Files Touched

Created:
- `lib/constants.ts` — All copy strings, colors, and configuration centralized
- `lib/motion.ts` — Framer Motion animation presets and variants
- `lib/analytics.ts` — Analytics placeholder with trackEvent function
- `components/ui/Card.tsx` — Reusable card with pastel backgrounds and hover animation
- `components/ui/SectionLabel.tsx` — Pill-shaped badge component with Lexend Mega font
- `components/ui/SectionWrapper.tsx` — Section container with max-width and scroll-margin
- `components/ui/StarRating.tsx` — Star rating component for testimonials
- `components/ui/FAQAccordion.tsx` — Accessible accordion with Framer Motion animations
- `components/landing/NavBar.tsx` — Sticky navigation with desktop/mobile support
- `components/landing/MobileNavModal.tsx` — Mobile navigation modal with focus trap
- `components/landing/Hero.tsx` — Hero section with CTAs and dashboard mockup
- `components/landing/ProblemSection.tsx` — Problem cards with X-circle icons
- `components/landing/EdgeSection.tsx` — Benefits grid with pastel cards
- `components/landing/HowItWorks.tsx` — 3-step alternating layout
- `components/landing/Testimonials.tsx` — Testimonial grid with star ratings
- `components/landing/Pricing.tsx` — 3-tier pricing cards
- `components/landing/FAQ.tsx` — FAQ accordion section
- `components/landing/Footer.tsx` — Footer with navigation links
- `components/landing/index.ts` — Barrel export for landing components
- `app/sitemap.ts` — Next.js sitemap generation
- `app/robots.ts` — Next.js robots.txt generation

Modified:
- `app/layout.tsx` — Added Epilogue/Lexend Mega fonts, SEO metadata, viewport export
- `app/page.tsx` — Replaced with landing page component composition
- `app/globals.css` — Added brand colors, font references, scroll behavior
- `components/ui/button.tsx` — Added coral variant and xl size
- `package.json` — Added framer-motion dependency

Deleted:
None.

## 6. Decisions (ADR-lite)

Decision: Component file organization
Context: PRD suggests components/landing/ for section components and components/ui/ for reusable primitives.
Choice: Follow PRD recommendation exactly.
Rationale: Clear separation between page-specific and reusable components aids future development.
Consequences: More files to navigate but better maintainability.

Decision: Animation library
Context: PRD requires Framer Motion for all animations.
Choice: Use Framer Motion with centralized presets in lib/motion.ts.
Rationale: Consistent animation behavior across all sections, easy to tune globally.
Consequences: Additional 50-80KB bundle size for framer-motion.

Decision: Readonly type handling
Context: Constants defined with `as const` create readonly arrays that don't match mutable array types.
Choice: Update component interfaces to accept readonly arrays.
Rationale: Preserves type safety without requiring type assertions or spreading.
Consequences: Components are more flexible and accept both mutable and readonly arrays.

## 7. Verification

Local verification:
- Build: `npm run build` — pass (7/7 pages generated)
- Lint: `npm run lint` — pass (0 errors, 3 warnings in pre-existing code)
- Tests: N/A (no test suite configured)

Manual QA scenarios:
- Mobile nav: Open hamburger menu → Verify modal appears with animation → Click nav link → Verify smooth scroll and modal closes → Verify focus returns to trigger
- FAQ accordion: Click question → Verify answer expands with animation → Click another → Verify both can be open → Press Escape → Verify no unexpected behavior
- Hero CTA: Click "Start for free" → Verify redirects to app.syllabal.com
- Responsive layout: Resize browser from 1400px to 320px → Verify all sections reflow correctly without horizontal scroll

Observability:
- Analytics events logged to console in development
- No production logging configured yet

## 8. Rollout and Backout

Rollout plan:
Deploy to Vercel preview environment first. Verify all sections render correctly. Then promote to production on syllabal.com.

Backout plan:
Revert to previous Vercel deployment via Vercel dashboard if issues found.

## 9. Risks and Follow-ups

Risks:
- Image assets not provided: Using solid color placeholders until assets are delivered. Low impact.
- Bundle size increase from framer-motion: ~50-80KB gzipped. Acceptable for animation quality.

Follow-ups:
- [ ] Replace placeholder images with actual assets when provided
- [ ] Integrate analytics provider when chosen
- [ ] Add Privacy Policy and Terms of Service pages
- [ ] Configure Stripe checkout URL when payment is ready
- [ ] Performance audit with Lighthouse after launch
- [ ] Move LiveKit app to separate route or subdomain
