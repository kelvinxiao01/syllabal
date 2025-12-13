/**
 * Analytics utility for tracking user interactions.
 *
 * This is a placeholder implementation that logs events to console in development.
 * When a provider is chosen (Vercel Analytics, Posthog, Mixpanel, etc.):
 * 1. Install provider SDK
 * 2. Initialize provider in app/layout.tsx
 * 3. Update trackEvent to call provider's track method
 */

type EventMetadata = Record<string, string | number | boolean | undefined>;

interface AnalyticsEvent {
  name: string;
  metadata?: EventMetadata;
  timestamp: string;
}

const isAnalyticsEnabled =
  process.env.NEXT_PUBLIC_ANALYTICS_ENABLED === "true";
const isDevelopment = process.env.NODE_ENV === "development";

/**
 * Track an analytics event.
 *
 * @param name - Event name (e.g., "hero_start_for_free_clicked")
 * @param metadata - Optional additional data for the event
 */
export function trackEvent(name: string, metadata?: EventMetadata): void {
  const event: AnalyticsEvent = {
    name,
    metadata,
    timestamp: new Date().toISOString(),
  };

  // Log in development for debugging
  if (isDevelopment) {
    console.log("[Analytics Event]", event);
  }

  // Skip if analytics is disabled
  if (!isAnalyticsEnabled && !isDevelopment) {
    return;
  }

  // TODO: Replace with actual analytics provider call
  // Example for Vercel Analytics:
  // import { track } from '@vercel/analytics';
  // track(name, metadata);

  // Example for Posthog:
  // import posthog from 'posthog-js';
  // posthog.capture(name, metadata);
}

// Pre-defined event names for type safety
export const EVENTS = {
  // Hero section
  HERO_START_FOR_FREE_CLICKED: "hero_start_for_free_clicked",
  HERO_COMPARE_PLANS_CLICKED: "hero_compare_plans_clicked",

  // Navigation
  NAV_ANCHOR_CLICKED: "nav_anchor_clicked",
  MOBILE_MENU_OPENED: "mobile_menu_opened",
  MOBILE_MENU_CLOSED: "mobile_menu_closed",

  // Pricing
  PRICING_PLAN_SELECTED: "pricing_plan_selected",

  // FAQ
  FAQ_QUESTION_OPENED: "faq_question_opened",
  FAQ_QUESTION_CLOSED: "faq_question_closed",

  // Section visibility
  SECTION_VIEWED: "section_viewed",

  // Testimonials
  TESTIMONIAL_CARD_VIEWED: "testimonial_card_viewed",

  // Footer
  FOOTER_LINK_CLICKED: "footer_link_clicked",

  // Sign-in (for app.syllabal.com)
  SIGN_IN_ATTEMPTED: "sign_in_attempted",
} as const;

export type EventName = (typeof EVENTS)[keyof typeof EVENTS];
