import { useLocalSearchParams, router } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { FlightsErrorState } from '@/features/flights/components/FlightsErrorState';
import { FlightStatusBadge } from '@/features/flights/components/FlightStatusBadge';
import { RefreshButton } from '@/features/flights/components/RefreshButton';
import { StaleNotice } from '@/features/flights/components/StaleNotice';
import { selectFlightsView, useFlightsStore } from '@/features/flights/store/flightsStore';
import { sortForBoard } from '@/features/flights/utils/boardFlights';
import { AirportMap } from '@/features/airport-map/components/AirportMap';
import { TERMINALS, type TerminalId } from '@/features/airport-map/data/terminals';
import { getActiveTerminalFlights, isTerminalId } from '@/features/airport-map/utils/terminals';
import { AppText } from '@/shared/components/AppText';
import { Card } from '@/shared/components/Card';
import { ScreenHeader } from '@/shared/components/ScreenHeader';
import { SegmentedControl } from '@/shared/components/SegmentedControl';
import { Skeleton } from '@/shared/components/Skeleton';
import { MAX_CONTENT_WIDTH } from '@/shared/config/constants';
import { MIN_TOUCH_SIZE, spacing } from '@/shared/theme/tokens';
import { useTheme } from '@/shared/theme/useTheme';
import { formatAirportTime } from '@/shared/utils/time';

const TERMINAL_OPTIONS = TERMINALS.map(({ id, name }) => ({ value: id, label: name }));
const VISIBLE_FLIGHTS = 6;

export default function AirportScreen() {
  const theme = useTheme();
  const { terminal } = useLocalSearchParams<{ terminal?: string }>();
  const selectedId: TerminalId = isTerminalId(terminal) ? terminal : 'T3';
  const selectTerminal = (id: TerminalId) => router.setParams({ terminal: id });

  const view = useFlightsStore(selectFlightsView);
  const flights = useFlightsStore((state) => state.flights);
  const lastUpdated = useFlightsStore((state) => state.lastUpdated);
  const terminalFlights = sortForBoard(
    getActiveTerminalFlights(flights, selectedId),
    lastUpdated ?? 0,
  );
  const concourses = TERMINALS.find(({ id }) => id === selectedId)?.concourses.join(', ');

  const renderFlights = () => {
    if (view === 'error') return <FlightsErrorState />;
    if (view === 'loading') return <Skeleton width="100%" height={160} />;
    if (terminalFlights.length === 0) {
      return <AppText color={theme.textMuted}>No active flights at this terminal.</AppText>;
    }
    return terminalFlights.slice(0, VISIBLE_FLIGHTS).map((flight) => (
      <Pressable
        key={flight.id}
        accessibilityRole="link"
        onPress={() =>
          router.push({ pathname: '/flight/[flightNo]', params: { flightNo: flight.id } })
        }
        style={styles.flight}
      >
        <AppText variant="mono">{formatAirportTime(flight.scheduledTime)}</AppText>
        <View style={styles.flightText}>
          <AppText variant="label">{flight.id}</AppText>
          <AppText variant="caption" color={theme.textMuted}>
            {`${flight.origin} to ${flight.destination} · Gate ${flight.gate}`}
          </AppText>
        </View>
        <FlightStatusBadge status={flight.status} />
      </Pressable>
    ));
  };

  return (
    <View style={styles.screen}>
      <ScreenHeader
        title="Airport map"
        subtitle="Dubai International, not to scale"
        trailing={<RefreshButton />}
      />
      <ScrollView contentContainerStyle={styles.content}>
        <StaleNotice />
        <AirportMap selectedId={selectedId} onSelect={selectTerminal} />
        <SegmentedControl
          label="Terminal"
          options={TERMINAL_OPTIONS}
          value={selectedId}
          onChange={selectTerminal}
        />
        <Card>
          <View>
            <AppText variant="heading" accessibilityRole="header">
              Next flights
            </AppText>
            <AppText variant="caption" color={theme.textMuted}>
              {`Gates ${concourses}`}
              {view === 'ready' && ` · ${terminalFlights.length} active`}
            </AppText>
          </View>
          {renderFlights()}
        </Card>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: {
    width: '100%',
    maxWidth: MAX_CONTENT_WIDTH,
    alignSelf: 'center',
    gap: spacing.lg,
    padding: spacing.lg,
  },
  flight: {
    minHeight: MIN_TOUCH_SIZE,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  flightText: { flex: 1 },
});
