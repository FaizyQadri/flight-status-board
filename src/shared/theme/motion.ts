import type { CSSAnimationKeyframes } from 'react-native-reanimated';

export const duration = { fast: 120, normal: 220, pulse: 1_400 } as const;

export const springs = {
  press: { damping: 20, stiffness: 400 },
  pop: { damping: 8, stiffness: 300 },
} as const;

export const backgroundTransition = {
  transitionProperty: 'backgroundColor',
  transitionDuration: duration.normal,
} as const;

const pulseKeyframes: CSSAnimationKeyframes = {
  '0%': { opacity: 1 },
  '50%': { opacity: 0.35 },
  '100%': { opacity: 1 },
};

export const pulseAnimation = {
  animationName: pulseKeyframes,
  animationDuration: duration.pulse,
  animationIterationCount: 'infinite',
  animationTimingFunction: 'ease-in-out',
} as const;
