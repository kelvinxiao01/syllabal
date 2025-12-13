// Brand configuration
export const BRAND = {
  name: "Syllabal",
  tagline: "Fluency through conversation, not drills.",
  appUrl: process.env.NEXT_PUBLIC_APP_URL || "https://app.syllabal.com",
  siteUrl: "https://syllabal.com",
} as const;

// Color palette
export const COLORS = {
  coral: "#E07B67",
  yellow: "#FBDD8B",
  mint: "#D4EDDA",
  purple: "#E8D5F0",
  peach: "#FDEBD0",
  offWhite: "#F9FAFB",
  dark: "#111827",
  cardBorder: "#000000",
  white: "#FFFFFF",
  black: "#000000",
} as const;

// Navigation
export const NAV_LINKS = [
  { id: "edge", label: "The Syllabal Edge", href: "#edge" },
  { id: "how-it-works", label: "How it works", href: "#how-it-works" },
  { id: "testimonials", label: "Testimonials", href: "#testimonials" },
  { id: "pricing", label: "Pricing", href: "#pricing" },
] as const;

// Hero Section
export const HERO = {
  badge: "10+ LANGUAGES SUPPORTED",
  heading: {
    before: "FLUENCY THROUGH ",
    highlight: "CONVERSATION",
    after: ", NOT DRILLS",
  },
  subheading:
    "Skip the card matching, streak chasing, and endless taps. Practice speaking about what you actually care about with an AI companion that'll teach you what you need in real-life conversations.",
  primaryCta: "Start for free",
  secondaryCta: "Compare plans",
} as const;

// Problem Section
export const PROBLEM = {
  label: "THE OBVIOUS PROBLEM",
  heading: "LEARNING LANGUAGES SHOULDN'T BE A LIFELONG SIDEQUEST",
  subheading:
    "Most apps force memorization. Syllabal immerses you in real conversations from Day One.",
  cards: [
    {
      id: "flashcards",
      title: "FLASHCARDS, NOT REAL TALK",
      body: "Card matching doesn't translate into confident speaking, especially not in a realistic setting.",
    },
    {
      id: "no-progress",
      title: "NO CLEAR VIEW OF PROGRESS",
      body: "XP, badges, and scores don't show whether you can navigate a trip or even hold a basic conversation.",
    },
    {
      id: "no-level-up",
      title: "YOU LOG IN, BUT NEVER LEVEL UP",
      body: "Streaks and leaderboards get you to log in, but don't motivate you to actually build sustainable speaking.",
    },
  ],
} as const;

// Edge Section (Benefits)
export const EDGE = {
  label: "THE SYLLABAL EDGE",
  heading: "EVERYTHING IS BUILT TO HELP YOU LEARN BETTER",
  subheading:
    "From your first lesson to full conversation, Syllabal turns quick check-ins into real progress you can hear and feel.",
  cards: [
    {
      id: "speak",
      title: "BUILT TO ACTUALLY HELP YOU SPEAK",
      body: "From hello to small talk, every lesson is designed around having real conversations.",
      background: "mint",
      hasVisual: true,
    },
    {
      id: "companion",
      title: "INTERACTIVE COMPANION",
      body: "Talk naturally with a companion that listens and replies in real-time.",
      background: "yellow",
      hasVisual: false,
    },
    {
      id: "adaptive",
      title: "ADAPTIVE PLANS",
      body: "Sessions automatically adjust difficulty, pace, and topics based on your goals and performance.",
      background: "mint",
      hasVisual: false,
    },
    {
      id: "feedback",
      title: "LIVE FEEDBACK AND COACHING",
      body: "See exactly what sounded off and how to fix it, right after you speak.",
      background: "yellow",
      hasVisual: true,
    },
    {
      id: "hub",
      title: "ALL-IN-ONE LEARNING HUB",
      body: "Keep conversations, vocabulary, notes, and corrections organized in one modular learning space.",
      background: "purple",
      hasVisual: true,
    },
    {
      id: "habit",
      title: "BUILD A SIMPLE HABIT",
      body: "Short and focused chats make consistent practice realistic and sustainable.",
      background: "peach",
      hasVisual: false,
    },
  ],
} as const;

// How It Works Section
export const HOW_IT_WORKS = {
  steps: [
    {
      id: "day1",
      order: 1,
      heading: "START SPEAKING FROM DAY 1",
      body: "Skip the endless onboarding, jumping straight into short video calls with your AI companion. Practice real scenarios like food, travel, and small talk in your target language from the very first session.",
      layout: "text-left",
    },
    {
      id: "adapts",
      order: 2,
      heading: "PRACTICE THAT ADAPTS TO YOU",
      body: "Instead of fixed lesson paths, each session adjusts to your pace, interests, and mistakes. Tricky phrases are recycled, difficulty is shifted, and new topics are addressed so every conversation feels useful and not repetitive.",
      layout: "text-right",
    },
    {
      id: "progress",
      order: 3,
      heading: "VISUALIZE YOUR LANGUAGE PROGRESS IN REAL-TIME",
      body: "Forget vague fluency badges or bars, track minutes spoken, scenarios mastered, and pronunciation scores. Watch your confidence and clarity grow week by week in real conversations.",
      layout: "text-left",
    },
  ],
} as const;

// Testimonials Section
export const TESTIMONIALS = {
  label: "STRAIGHT FROM THE SOURCE",
  heading: "REAL LEARNERS, REAL CONVERSATIONS",
  subheading:
    "Stories from people using Syllabal to turn quick daily chats into real-world speaking confidence.",
  cards: [
    {
      id: "mindy",
      name: "Mindy W.",
      quote:
        "I've tried every big language app, but Syllabal is the first time I've actually spoken Spanish every day.",
      stars: 5,
      background: "yellow",
    },
    {
      id: "jacob",
      name: "Jacob R.",
      quote:
        "I used Syllabal for two months before traveling to Madrid. I was able to order food and even ask for directions. It felt like I'd already rehearsed every situation.",
      stars: 5,
      background: "mint",
    },
    {
      id: "ronald",
      name: "Ronald M.",
      quote:
        "As a busy grad student, I never finished long lessons. Syllabal lets me do just one short chat between classes, making me more confident speaking French.",
      stars: 5,
      background: "peach",
    },
    {
      id: "ivy",
      name: "Ivy C.",
      quote:
        "Syllabal is genuinely fun to use. Instead of feeling like a chore, I just speak in a different language to my AI friend.",
      stars: 5,
      background: "yellow",
    },
    {
      id: "mack",
      name: "Mack H.",
      quote:
        "I had an issue freezing on calls with my firm's Russian clients. After a few weeks using Syllabal, I can handle small talk and basic negotiations effortlessly.",
      stars: 5,
      background: "mint",
    },
    {
      id: "leonardo",
      name: "Leonardo Y.",
      quote:
        "I love seeing concrete stats. Minutes spoken, scenarios mastered, pronunciation scores. I can literally see my Japanese improving.",
      stars: 5,
      background: "peach",
    },
  ],
} as const;

// Pricing Section
export const PRICING = {
  label: "PRICING",
  heading: "CHOOSE THE PLAN THAT MATCHES HOW YOU LEARN",
  subheading:
    "Start simple or go all-in on daily conversations. Upgrade, downgrade, or cancel anytime, it'll always be free for you to talk and improve.",
  plans: [
    {
      id: "student",
      tier: "STUDENT",
      description:
        "For curious learners who want to start building a habit of speaking more often.",
      price: "$0.00",
      frequency: "/ MO",
      background: "yellow",
      includes: [
        "1 active language",
        "Daily 10 minute AI chat",
        "Core real-life scenes",
        "Basic Pronunciation Scores",
        "Saved phrases and notes",
      ],
    },
    {
      id: "expert",
      tier: "EXPERT",
      description:
        "For motivated learners who are ready to leave their comfort zone.",
      price: "$9.99",
      frequency: "/ MO",
      background: "peach",
      recommended: true,
      recommendedLabel: "Best for most learners",
      includes: [
        "Up to 3 active languages",
        "Unlimited daily AI conversations",
        "Full scenes and branching stories",
        "Detailed pronunciation analytics",
        "Everything in Student",
      ],
    },
    {
      id: "master",
      tier: "MASTER",
      description:
        "For serious learners preparing for travel, exams, or career-level conversations.",
      price: "$19.99",
      frequency: "/ MO",
      background: "mint",
      includes: [
        "Unlimited languages and sessions",
        "Advanced coaching and feedback",
        "Custom goals with tailored scenarios",
        "Conversation history and transcripts",
        "Everything in Expert",
      ],
    },
  ],
} as const;

// FAQ Section
export const FAQ = {
  label: "FAQ",
  heading: "COMMON QUESTIONS ANSWERED CLEARLY",
  subheading:
    "Straightforward answers to how Syllabal's AI companion works, pricing, and how you use it.",
  questions: [
    {
      id: "speak-language",
      title: "WILL I ACTUALLY SPEAK THE LANGUAGE?",
      answer:
        "Yes, every session is a real conversation with an AI partner, so you practice speaking out loud instead of tapping through drills.",
    },
    {
      id: "time-needed",
      title: "HOW MUCH TIME DO I NEED DAILY?",
      answer:
        "Most learners progress with 10 focused minutes a day, but you can always chat more when you have time.",
    },
    {
      id: "devices",
      title: "CAN I USE IT ON MY PHONE AND LAPTOP?",
      answer:
        "Yes, Syllabal is built for both mobile and desktop, allowing you to switch devices without losing progress.",
    },
    {
      id: "tutor",
      title: "WILL I NEED A LIVE TUTOR TOO?",
      answer:
        "No, Syllabal was built to be a standalone, comprehensive language learning app. External tutoring is not required for you to progress in your language of choice.",
    },
    {
      id: "free-plan",
      title: "IS THERE A FREE PLAN OR TRIAL?",
      answer:
        "Yes! The Student plan is completely free and includes everything you need to start learning. Paid tiers unlock additional features like unlimited conversations and advanced analytics.",
    },
    {
      id: "miss-days",
      title: "WHAT HAPPENS IF I MISS DAYS?",
      answer:
        "Although building a routine is important, nothing will break if you miss a day. Your companion adapts when you return and gives you a quick warm up to get you speaking again.",
    },
  ],
} as const;

// Footer
export const FOOTER = {
  copyright: `© ${new Date().getFullYear()} Syllabal. All rights reserved.`,
} as const;

// Background color mapping helper
export type BackgroundColor = "yellow" | "mint" | "purple" | "peach" | "white";

export const BACKGROUND_CLASSES: Record<BackgroundColor, string> = {
  yellow: "bg-yellow",
  mint: "bg-mint",
  purple: "bg-purple",
  peach: "bg-peach",
  white: "bg-white",
} as const;
