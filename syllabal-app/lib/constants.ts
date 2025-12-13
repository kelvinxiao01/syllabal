export const BRAND = {
  name: "Syllabal",
  appUrl: "https://app.syllabal.com",
  siteUrl: "https://syllabal.com",
} as const;

// Hackathon hardcoded credentials
export const AUTH = {
  username: "braregorn",
  password: "FRANCKhackathon1!",
} as const;

export const COLORS = {
  coral: "#E07B67",
  yellow: "#FBDD8B",
  mint: "#D4EDDA",
  purple: "#E8D5F0",
  peach: "#FDEBD0",
  offWhite: "#F9FAFB",
  dark: "#111827",
} as const;

export const ASSISTANT_STATES = {
  disconnected: "Disconnected",
  connecting: "Connecting to agent...",
  initializing: "Initializing...",
  listening: "Listening...",
  thinking: "Thinking...",
  speaking: "Speaking...",
} as const;

export type AssistantState = keyof typeof ASSISTANT_STATES;

export const STATE_COLORS = {
  disconnected: "bg-zinc-500",
  connecting: "bg-blue-500",
  initializing: "bg-blue-500",
  listening: "bg-blue-500",
  thinking: "bg-yellow-500",
  speaking: "bg-green-500",
} as const;

// Language selection options
export const LANGUAGES = [
  { id: "spanish", name: "Spanish", flag: "🇪🇸", background: "yellow" as const },
  { id: "french", name: "French", flag: "🇫🇷", background: "purple" as const },
] as const;

export type Language = (typeof LANGUAGES)[number]["id"];

// Scenario selection options
export const SCENARIOS = [
  { id: "restaurant", name: "Restaurant", icon: "🍽️", background: "peach" as const },
  { id: "family", name: "Family", icon: "👨‍👩‍👧", background: "mint" as const },
  { id: "travel", name: "Travel", icon: "✈️", background: "coral" as const },
] as const;

export type Scenario = (typeof SCENARIOS)[number]["id"];
