import { Link } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/shared/components/AppText';
import { PressableScale } from '@/shared/components/PressableScale';
import { MIN_TOUCH_SIZE, spacing } from '@/shared/theme/tokens';
import { useTheme } from '@/shared/theme/useTheme';
import { formatAirportTime } from '@/shared/utils/time';

import type { Flight } from '../types';
import { getFlightAccessibilityLabel } from '../utils/flightLabels';
import { FlightStatusBadge } from './FlightStatusBadge';

export function FlightRow({ flight }: { flight: Flight }) {
  const { textMuted } = useTheme();
  return (
    <Link href={{ pathname: '/flight/[flightNo]', params: { flightNo: flight.id } }} asChild>
      <PressableScale accessibilityLabel={getFlightAccessibilityLabel(flight)} style={styles.row}>
        <AppText variant="number">{formatAirportTime(flight.scheduledTime)}</AppText>
        <View style={styles.text}>
          <AppText variant="label">{flight.id}</AppText>
          <AppText variant="caption" color={textMuted}>
            {`${flight.origin} to ${flight.destination} · Gate ${flight.gate}${
              flight.status === 'delayed' && flight.estimatedTime
                ? ` · Est ${formatAirportTime(flight.estimatedTime)}`
                : ''
            }`}
          </AppText>
        </View>
        <FlightStatusBadge status={flight.status} />
      </PressableScale>
    </Link>
  );
}

const styles = StyleSheet.create({
  row: {
    minHeight: MIN_TOUCH_SIZE,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  text: { flex: 1 },
});
