import { StyleSheet, View } from 'react-native';

import { AppText } from '@/shared/components/AppText';
import { radius, spacing } from '@/shared/theme/tokens';
import { useTheme } from '@/shared/theme/useTheme';

import type { FlightStatus } from '../types';
import { STATUS_LABELS } from '../utils/statusLabels';

interface FlightStatusBadgeProps {
  status: FlightStatus;
}

export function FlightStatusBadge({ status }: FlightStatusBadgeProps) {
  const { foreground, background } = useTheme().status[status];
  return (
    <View testID="flight-status-badge" style={[styles.badge, { backgroundColor: background }]}>
      <View style={[styles.dot, { backgroundColor: foreground }]} />
      <AppText variant="caption" color={foreground} style={styles.label}>
        {STATUS_LABELS[status]}
      </AppText>
    </View>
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
  },
  dot: { width: 7, height: 7, borderRadius: radius.pill },
  label: { fontWeight: '700' },
});
