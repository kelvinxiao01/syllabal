# Landing Page Sprint Tracking

## Completed Changes

### Typo & Phrasing Fixes (constants.ts)

| Location | Before | After |
|----------|--------|-------|
| Problem Section (line 64) | "YOU LOGIN IN, BUT NEVER LEVEL UP" | "YOU LOG IN, BUT NEVER LEVEL UP" |
| How It Works Step 3 (line 143) | "See the trends in your improvement, confidence, and clarity improve week by week" | "Watch your confidence and clarity grow week by week in real conversations." |
| Testimonial - Leonardo Y. (line 200) | "I love see concrete stats... Even with that, I can literally see..." | "I love seeing concrete stats... I can literally see..." |
| FAQ - Live Tutor (line 294) | "External sessions is not required for you to progress learning your language of choice." | "External tutoring is not required for you to progress in your language of choice." |
| FAQ - Free Plan (line 300) | "Syllabal doesn't need a free plan, the platform itself is free..." | "Yes! The Student plan is completely free and includes everything you need to start learning. Paid tiers unlock additional features like unlimited conversations and advanced analytics." |

### Expert Pricing Card - Hero Treatment (Pricing.tsx + constants.ts)

**Added to constants.ts:**
- `recommended: true` flag for Expert plan
- `recommendedLabel: "Best for most learners"` microcopy

**Visual enhancements in Pricing.tsx:**
- Coral badge positioned above card with "Best for most learners" text
- Ring highlight (`ring-4 ring-coral ring-offset-2`) for visual emphasis
- Enhanced shadow (`shadow-xl`) for depth
- Slight scale increase on desktop (`lg:scale-105`) to make card prominent
- Unique CTA text "Get started" vs "Start for free" for other plans
- Negative margin (`lg:-my-4`) to break out of grid alignment

### FAQ Dropdown Hover Effects (FAQAccordion.tsx)

**Card-level hover effects:**
- Border color transitions from black to coral on hover
- Subtle lift effect (`hover:-translate-y-0.5`) for depth
- Shadow enhancement (`hover:shadow-lg`) on hover
- Smooth 200ms transitions

**Arrow icon hover effects:**
- Added `group` class to button for hover propagation
- Arrow circle transitions from `bg-yellow` to `bg-coral` on hover
- Arrow icon transitions from `text-black` to `text-white` on hover
- Scale effect (`group-hover:scale-110`) on hover
- Shadow enhancement (`group-hover:shadow-md`) on hover
- Smooth 200ms transitions for all effects

**Cursor pointer:**
- Added `cursor-pointer` class to FAQ button for clear clickable feedback

### SectionLabel Badge Redesign (SectionLabel.tsx)

**Complete visual overhaul to match brand design:**
- Replaced pill shape (`rounded-full`) with trapezoid/parallelogram shape
- Uses CSS `clip-path: polygon()` for angled right edge effect
- Peach background (`bg-peach`) for all badges (removed variant system)
- 2px black border achieved via layered spans (border layer + content layer)
- Bolder typography (`font-bold`, `text-sm`)
- Consistent styling across all 6 sections

**Technical implementation:**
```css
clip-path: polygon(0 0, calc(100% - 14px) 0, 100% 100%, 0 100%);
```
Creates shape where top-right corner is angled inward by 14px.

**Files updated:**
- `components/ui/SectionLabel.tsx` - Complete rewrite
- `components/landing/Hero.tsx` - Removed `variant="dark"` prop

### Text Relevance Review

All marketing copy has been verified to be relevant to Syllabal's language learning mission:
- Hero: Focuses on conversation-based fluency vs. traditional drills
- Problem Section: Addresses real pain points with existing language apps
- Edge Section: Highlights Syllabal's unique AI companion approach
- How It Works: Clear 3-step process for speaking practice
- Testimonials: Real-world use cases across multiple languages (Spanish, French, Japanese, Russian)
- Pricing: Clear value proposition for each tier
- FAQ: Answers common concerns about AI-powered language learning

**Note:** Image placeholder text in Hero and Edge sections are development placeholders meant to be replaced with actual assets.

### Asset Cleanup

**Removed from public/:**
- `vercel.svg` (placeholder)
- `next.svg` (placeholder)
- `file.svg` (placeholder)
- `globe.svg` (placeholder)
- `window.svg` (placeholder)

**Updated components to use actual assets:**
- NavBar.tsx: Uses `/logo.svg` for logo
- Footer.tsx: Uses `/logo.svg` for logo
- Hero.tsx: Uses `/dashboard.svg` for hero image

### NavBar Styling (NavBar.tsx)

**Border removal:**
- Removed `border-b-2 border-black` from sticky header
- Creates cleaner visual separation between nav and hero section

---

## Files Modified

1. `lib/constants.ts` - Typo fixes, phrasing improvements, Expert plan metadata
2. `components/landing/Pricing.tsx` - Expert card hero treatment with badge and highlighting
3. `components/ui/FAQAccordion.tsx` - Hover effects, cursor pointer
4. `components/ui/SectionLabel.tsx` - Trapezoid badge design with clip-path
5. `components/landing/Hero.tsx` - Removed variant prop, uses `/dashboard.svg`
6. `components/landing/NavBar.tsx` - Uses `/logo.svg`, removed bottom border
7. `components/landing/Footer.tsx` - Uses `/logo.svg`
8. `app/layout.tsx` - Favicon configuration, viewport export separation
