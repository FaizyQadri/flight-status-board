import { Link } from 'expo-router';
import { memo } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { WatchButton } from '@/features/watchlist/components/WatchButton';
import { AppText } from '@/shared/components/AppText';
import { Card } from '@/shared/components/Card';
import { MIN_TOUCH_SIZE, spacing } from '@/shared/theme/tokens';
import { formatAirportDate, formatAirportTime } from '@/shared/utils/time';

import { getAirportCity } from '../data/airports';
import type { Flight } from '../types';
import { STATUS_LABELS } from '../utils/statusLabels';
import { FlightFact } from './FlightFact';
import { FlightRoute } from './FlightRoute';
import { FlightStatusBadge } from './FlightStatusBadge';

const getAccessibilityLabel = (flight: Flight): string =>
  [
    `Flight ${flight.id}`,
    `${getAirportCity(flight.origin)} to ${getAirportCity(flight.destination)}`,
    STATUS_LABELS[flight.status],
    `scheduled ${formatAirportTime(flight.scheduledTime)}`,
    flight.gate ? `gate ${flight.gate}` : 'gate to be announced',
  ].join(', ');

export const FlightCard = memo(function FlightCard({ flight }: { flight: Flight }) {
  return (
    <View style={styles.container}>
      <Link href={{ pathname: '/flight/[flightNo]', params: { flightNo: flight.id } }} asChild>
        <Pressable accessibilityLabel={getAccessibilityLabel(flight)}>
          <Card>
            <View style={styles.top}>
              <AppText variant="mono">{flight.id}</AppText>
              <FlightStatusBadge status={flight.status} />
            </View>
            <FlightRoute flight={flight} />
            <View style={styles.facts}>
              <FlightFact label="Scheduled" value={formatAirportTime(flight.scheduledTime)} />
              <FlightFact label="Date" value={formatAirportDate(flight.scheduledTime)} />
              <FlightFact label="Gate" value={flight.gate || 'TBA'} />
            </View>
          </Card>
        </Pressable>
      </Link>
      <View style={styles.watch}>
        <WatchButton flightId={flight.id} />
      </View>
    </View>
  );
});

const styles = StyleSheet.create({
  container: { flex: 1 },
  top: {
    minHeight: 28,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingRight: MIN_TOUCH_SIZE,
  },
  facts: { flexDirection: 'row', justifyContent: 'space-between' },
  watch: { position: 'absolute', top: spacing.sm, right: spacing.sm },
});
