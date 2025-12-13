import type { Variants, Transition } from "framer-motion";

// Shared timing configuration
export const TIMING = {
  fast: 0.15,
  normal: 0.3,
  slow: 0.5,
  slower: 0.65,
  slowest: 0.75,
} as const;

// Standard easing curves
export const EASING = {
  easeOut: [0.0, 0.0, 0.2, 1] as const,
  easeIn: [0.4, 0.0, 1, 1] as const,
  easeInOut: [0.4, 0.0, 0.2, 1] as const,
  spring: { type: "spring", stiffness: 300, damping: 30 } as const,
} as const;

// Standard transitions
export const TRANSITIONS: Record<string, Transition> = {
  fast: {
    duration: TIMING.fast,
    ease: EASING.easeOut,
  },
  normal: {
    duration: TIMING.normal,
    ease: EASING.easeInOut,
  },
  slow: {
    duration: TIMING.slow,
    ease: EASING.easeInOut,
  },
  spring: {
    type: "spring",
    stiffness: 300,
    damping: 30,
  },
  slideIn: {
    duration: TIMING.slower,
    ease: EASING.easeOut,
  },
} as const;

// Fade in from bottom (for cards, sections)
export const fadeInUp: Variants = {
  hidden: {
    opacity: 0,
    y: 32,
  },
  visible: {
    opacity: 1,
    y: 0,
    transition: TRANSITIONS.normal,
  },
};

// Hero dashboard animation (slide in from bottom with spring)
export const heroSlideIn: Variants = {
  hidden: {
    opacity: 0,
    y: 80,
  },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: TIMING.slowest,
      ease: EASING.easeOut,
    },
  },
};

// Slide in from right (for How It Works visuals)
export const slideInFromRight: Variants = {
  hidden: {
    opacity: 0,
    x: 80,
  },
  visible: {
    opacity: 1,
    x: 0,
    transition: TRANSITIONS.slideIn,
  },
};

// Slide in from left
export const slideInFromLeft: Variants = {
  hidden: {
    opacity: 0,
    x: -80,
  },
  visible: {
    opacity: 1,
    x: 0,
    transition: TRANSITIONS.slideIn,
  },
};

// Scale animation for bar chart
export const scaleUp: Variants = {
  hidden: {
    opacity: 0,
    scaleY: 0.8,
  },
  visible: {
    opacity: 1,
    scaleY: 1,
    transition: TRANSITIONS.slideIn,
  },
};

// Stagger container for card grids
export const staggerContainer: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.12,
      delayChildren: 0.1,
    },
  },
};

// Stagger container for rows (Edge section)
export const staggerRows: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.12,
      delayChildren: 0.05,
    },
  },
};

// Card hover animation
export const cardHover = {
  scale: 1.02,
  y: -4,
  boxShadow: "0 10px 30px -10px rgba(0, 0, 0, 0.2)",
  transition: TRANSITIONS.fast,
};

// Button hover animation (lift and shadow)
export const buttonHover = {
  y: -3,
  boxShadow: "0 6px 20px -5px rgba(0, 0, 0, 0.25)",
  transition: TRANSITIONS.fast,
};

// Modal animation variants
export const modalOverlay: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { duration: TIMING.normal },
  },
  exit: {
    opacity: 0,
    transition: { duration: TIMING.fast },
  },
};

export const modalContent: Variants = {
  hidden: {
    opacity: 0,
    scale: 0.95,
  },
  visible: {
    opacity: 1,
    scale: 1,
    transition: {
      duration: TIMING.normal,
      ease: EASING.easeOut,
    },
  },
  exit: {
    opacity: 0,
    scale: 0.95,
    transition: {
      duration: TIMING.fast,
    },
  },
};

// Accordion animation variants
export const accordionContent: Variants = {
  hidden: {
    height: 0,
    opacity: 0,
    transition: {
      height: { duration: TIMING.normal, ease: EASING.easeInOut },
      opacity: { duration: TIMING.fast },
    },
  },
  visible: {
    height: "auto",
    opacity: 1,
    transition: {
      height: { duration: TIMING.normal, ease: EASING.easeInOut },
      opacity: { duration: TIMING.normal, delay: 0.1 },
    },
  },
};

// Chevron rotation for accordion
export const chevronRotate: Variants = {
  closed: { rotate: 0 },
  open: { rotate: 180 },
};

// Viewport trigger settings
export const viewportOnce = {
  once: true,
  amount: 0.3,
} as const;

export const viewportHero = {
  once: true,
  amount: 0.4,
} as const;

// Pulse animation for state indicators
export const pulseAnimation: Variants = {
  idle: {
    scale: 1,
    opacity: 1,
  },
  pulse: {
    scale: [1, 1.2, 1],
    opacity: [1, 0.8, 1],
    transition: {
      duration: 1.5,
      repeat: Infinity,
      ease: "easeInOut",
    },
  },
};
