import type { DimensionValue } from 'react-native';
import Animated, { useReducedMotion } from 'react-native-reanimated';

import { pulseAnimation } from '@/shared/theme/motion';
import { radius } from '@/shared/theme/tokens';
import { useTheme } from '@/shared/theme/useTheme';

interface SkeletonProps {
  width: DimensionValue;
  height: number;
}

export function Skeleton({ width, height }: SkeletonProps) {
  const { surfaceMuted } = useTheme();
  const isMotionReduced = useReducedMotion();
  return (
    <Animated.View
      style={[
        { width, height, backgroundColor: surfaceMuted, borderRadius: radius.sm },
        !isMotionReduced && pulseAnimation,
      ]}
    />
  );
}
