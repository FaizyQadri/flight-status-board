import { Link } from 'expo-router';
import { memo } from 'react';
import { StyleSheet, View } from 'react-native';

import { WatchButton } from '@/features/watchlist/components/WatchButton';
import { AppText } from '@/shared/components/AppText';
import { Card } from '@/shared/components/Card';
import { PressableScale } from '@/shared/components/PressableScale';
import { MIN_TOUCH_SIZE, spacing } from '@/shared/theme/tokens';
import { formatAirportDate, formatAirportTime } from '@/shared/utils/time';

import type { Flight } from '../types';
import { getFlightKey } from '../utils/boardFlights';
import { getFlightAccessibilityLabel } from '../utils/flightLabels';
import { FlightFact } from './FlightFact';
import { FlightRoute } from './FlightRoute';
import { FlightStatusBadge } from './FlightStatusBadge';

export const FlightCard = memo(function FlightCard({ flight }: { flight: Flight }) {
  return (
    <View style={styles.container}>
      <Link href={{ pathname: '/flight/[flightNo]', params: { flightNo: flight.id } }} asChild>
        <PressableScale accessibilityLabel={getFlightAccessibilityLabel(flight)} activeScale={0.98}>
          <Card>
            <View style={styles.top}>
              <AppText variant="number">{flight.id}</AppText>
              <FlightStatusBadge status={flight.status} />
            </View>
            <FlightRoute flight={flight} />
            <View style={styles.facts}>
              <FlightFact
                label="Scheduled"
                value={formatAirportTime(flight.scheduledTime)}
                isProminent
                isStruckThrough={flight.status === 'cancelled'}
              />
              <FlightFact
                label="Date"
                value={formatAirportDate(flight.scheduledTime)}
                isProminent
              />
              {flight.status === 'delayed' && flight.estimatedTime ? (
                <FlightFact
                  label="Estimated"
                  value={formatAirportTime(flight.estimatedTime)}
                  isProminent
                />
              ) : null}
              <FlightFact label="Gate" value={flight.gate || 'TBA'} isProminent />
            </View>
          </Card>
        </PressableScale>
      </Link>
      <View style={styles.watch}>
        <WatchButton flightKey={getFlightKey(flight)} flightId={flight.id} />
      </View>
    </View>
  );
});

const styles = StyleSheet.create({
  container: { flex: 1 },
  top: {
    minHeight: 28,
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: spacing.md,
    paddingRight: MIN_TOUCH_SIZE,
  },
  facts: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    columnGap: spacing.lg,
    rowGap: spacing.sm,
  },
  watch: { position: 'absolute', top: spacing.sm, right: spacing.sm },
});
