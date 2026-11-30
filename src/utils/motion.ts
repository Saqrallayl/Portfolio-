import type { Variants } from 'motion/react';

export const PORTFOLIO_EASE = [0.16, 1, 0.3, 1] as const;
export const EXIT_EASE = [0.4, 0, 1, 1] as const;

export const ROUTE_CONTAINER_VARIANTS: Variants = {
  initial: {
    opacity: 0,
    y: 6,
  },
  enter: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.2,
      ease: PORTFOLIO_EASE,
      staggerChildren: 0.055,
      delayChildren: 0.02,
    },
  },
  exit: {
    opacity: 0,
    y: -4,
    transition: {
      duration: 0.12,
      ease: EXIT_EASE,
    },
  },
};

export const SECTION_VARIANTS: Variants = {
  initial: {
    opacity: 0,
    y: 12,
  },
  enter: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.36,
      ease: PORTFOLIO_EASE,
      staggerChildren: 0.055,
    },
  },
  exit: {
    opacity: 0,
    y: -6,
    transition: {
      duration: 0.14,
      ease: EXIT_EASE,
    },
  },
};

export const STAGGER_GROUP_VARIANTS: Variants = {
  initial: {
    opacity: 0,
  },
  enter: {
    opacity: 1,
    transition: {
      duration: 0.24,
      ease: PORTFOLIO_EASE,
      staggerChildren: 0.05,
    },
  },
  exit: {
    opacity: 0,
    transition: {
      duration: 0.12,
      ease: EXIT_EASE,
    },
  },
};

export const STAGGER_ITEM_VARIANTS: Variants = {
  initial: {
    opacity: 0,
    y: 10,
  },
  enter: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.32,
      ease: PORTFOLIO_EASE,
    },
  },
  exit: {
    opacity: 0,
    y: -4,
    transition: {
      duration: 0.12,
      ease: EXIT_EASE,
    },
  },
};

export function toProgressPercent(progress: number): number {
  if (!Number.isFinite(progress)) return 0;
  return Math.round(Math.min(1, Math.max(0, progress)) * 100);
}

