import { StyleSheet } from 'react-native';
import Animated, { useReducedMotion } from 'react-native-reanimated';

import { AppText } from '@/shared/components/AppText';
import { duration, pulseAnimation } from '@/shared/theme/motion';
import { radius, spacing } from '@/shared/theme/tokens';
import { useTheme } from '@/shared/theme/useTheme';

import type { FlightStatus } from '../types';
import { STATUS_LABELS } from '../utils/flightLabels';

interface FlightStatusBadgeProps {
  status: FlightStatus;
}

export function FlightStatusBadge({ status }: FlightStatusBadgeProps) {
  const { foreground, background } = useTheme().status[status];
  const isMotionReduced = useReducedMotion();
  const isPulsing = status === 'boarding' && !isMotionReduced;
  return (
    <Animated.View
      testID="flight-status-badge"
      style={[styles.badge, { backgroundColor: background }]}
    >
      <Animated.View
        style={[styles.dot, { backgroundColor: foreground }, isPulsing && pulseAnimation]}
      />
      <AppText variant="caption" color={foreground} style={styles.label}>
        {STATUS_LABELS[status]}
      </AppText>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: spacing.sm + 2,
    paddingVertical: spacing.xs,
    borderRadius: radius.pill,
    transitionProperty: 'backgroundColor',
    transitionDuration: duration.normal,
  },
  dot: { width: 7, height: 7, borderRadius: radius.pill },
  label: { fontWeight: '700' },
});
