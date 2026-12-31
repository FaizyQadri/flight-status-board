import { useEffect, useState } from 'react';
import { Animated, Platform, type DimensionValue } from 'react-native';

import { radius } from '@/shared/theme/tokens';
import { useTheme } from '@/shared/theme/useTheme';

interface SkeletonProps {
  width: DimensionValue;
  height: number;
}

export function Skeleton({ width, height }: SkeletonProps) {
  const { surfaceMuted } = useTheme();
  const [opacity] = useState(() => new Animated.Value(1));

  useEffect(() => {
    const useNativeDriver = Platform.OS !== 'web';
    const pulse = Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, { toValue: 0.4, duration: 700, useNativeDriver }),
        Animated.timing(opacity, { toValue: 1, duration: 700, useNativeDriver }),
      ]),
    );
    pulse.start();
    return () => pulse.stop();
  }, [opacity]);

  return (
    <Animated.View
      style={{ width, height, opacity, backgroundColor: surfaceMuted, borderRadius: radius.sm }}
    />
  );
}
