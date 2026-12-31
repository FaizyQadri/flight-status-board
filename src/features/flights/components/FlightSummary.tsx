import { StyleSheet, View } from 'react-native';

import { AppText } from '@/shared/components/AppText';
import { Card } from '@/shared/components/Card';
import { useNow } from '@/shared/hooks/useNow';
import { spacing } from '@/shared/theme/tokens';
import { useTheme } from '@/shared/theme/useTheme';
import {
  formatAirportDate,
  formatAirportTime,
  formatRelativeToNow,
  SECOND_MS,
} from '@/shared/utils/time';

import { findAirport } from '../data/airports';
import type { Flight } from '../types';
import { getDirection } from '../utils/boardFlights';
import { FlightFact } from './FlightFact';
import { FlightRoute } from './FlightRoute';
import { FlightStatusBadge } from './FlightStatusBadge';

interface FlightSummaryProps {
  flight: Flight;
  terminalName: string | undefined;
}

export function FlightSummary({ flight, terminalName }: FlightSummaryProps) {
  const { textMuted } = useTheme();
  const now = useNow(30 * SECOND_MS);
  const direction = getDirection(flight) === 'arrivals' ? 'Arrival' : 'Departure';
  const airportNames = [flight.origin, flight.destination]
    .map((code) => findAirport(code)?.name ?? code)
    .join(' to ');

  return (
    <Card>
      <View style={styles.status}>
        <FlightStatusBadge status={flight.status} />
        <AppText variant="caption" color={textMuted}>
          {`${direction} ${formatRelativeToNow(flight.scheduledTime, now)}`}
        </AppText>
      </View>
      <FlightRoute flight={flight} />
      <AppText variant="caption" color={textMuted}>
        {airportNames}
      </AppText>
      <View style={styles.facts}>
        <View style={styles.fact}>
          <FlightFact label="Scheduled" value={formatAirportTime(flight.scheduledTime)} />
        </View>
        <View style={styles.fact}>
          <FlightFact label="Date" value={formatAirportDate(flight.scheduledTime)} />
        </View>
        <View style={styles.fact}>
          <FlightFact label="Gate" value={flight.gate || 'TBA'} />
        </View>
        <View style={styles.fact}>
          <FlightFact label="Terminal" value={terminalName ?? 'TBA'} />
        </View>
      </View>
      <AppText variant="caption" color={textMuted}>
        Times are shown in Dubai local time (GMT+4).
      </AppText>
    </Card>
  );
}

const styles = StyleSheet.create({
  status: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  facts: { flexDirection: 'row', flexWrap: 'wrap', rowGap: spacing.lg },
  fact: { width: '50%' },
});
