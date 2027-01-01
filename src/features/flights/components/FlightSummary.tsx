import { StyleSheet, View } from 'react-native';

import { AppText } from '@/shared/components/AppText';
import { Card } from '@/shared/components/Card';
import { TicketDivider } from '@/shared/components/TicketDivider';
import { useNow } from '@/shared/hooks/useNow';
import { spacing } from '@/shared/theme/tokens';
import { useTheme } from '@/shared/theme/useTheme';
import { formatAirportDate, formatAirportTime, SECOND_MS } from '@/shared/utils/time';

import { findAirport } from '../data/airports';
import type { Flight } from '../types';
import { getScheduleNote, getStatusAdvice } from '../utils/flightLabels';
import { FlightFact } from './FlightFact';
import { FlightRoute } from './FlightRoute';
import { FlightStatusBadge } from './FlightStatusBadge';

interface FlightSummaryProps {
  flight: Flight;
  terminalName: string | undefined;
  seatLabel: string | undefined;
}

export function FlightSummary({ flight, terminalName, seatLabel }: FlightSummaryProps) {
  const { textMuted } = useTheme();
  const now = useNow(30 * SECOND_MS);
  const airportNames = [flight.origin, flight.destination]
    .map((code) => findAirport(code)?.name ?? code)
    .join(' to ');
  const advice = getStatusAdvice(flight);

  const facts = [
    {
      label: 'Scheduled',
      value: formatAirportTime(flight.scheduledTime),
      isStruckThrough: flight.status === 'cancelled',
    },
    ...(flight.status === 'delayed' && flight.estimatedTime
      ? [{ label: 'Estimated', value: formatAirportTime(flight.estimatedTime) }]
      : []),
    { label: 'Date', value: formatAirportDate(flight.scheduledTime) },
    { label: 'Gate', value: flight.gate || 'TBA' },
    { label: 'Terminal', value: terminalName?.replace('Terminal ', '') ?? 'TBA' },
    ...(seatLabel ? [{ label: 'Seat', value: seatLabel }] : []),
  ];

  return (
    <Card>
      <View style={styles.status}>
        <FlightStatusBadge status={flight.status} />
        <AppText variant="caption" color={textMuted}>
          {getScheduleNote(flight, now)}
        </AppText>
      </View>
      <FlightRoute flight={flight} />
      <AppText variant="caption" color={textMuted}>
        {airportNames}
      </AppText>
      {advice && <AppText variant="label">{advice}</AppText>}
      <TicketDivider />
      <View style={styles.facts}>
        {facts.map((fact) => (
          <View key={fact.label} style={styles.fact}>
            <FlightFact {...fact} isProminent />
          </View>
        ))}
      </View>
      <AppText variant="caption" color={textMuted}>
        Times are shown in Dubai local time (GMT+4).
      </AppText>
    </Card>
  );
}

const styles = StyleSheet.create({
  status: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  facts: { flexDirection: 'row', flexWrap: 'wrap', rowGap: spacing.lg },
  fact: { minWidth: '33%', paddingRight: spacing.sm },
});
