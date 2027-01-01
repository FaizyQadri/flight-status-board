import { useLocalSearchParams, router } from 'expo-router';
import { View } from 'react-native';

import { FlightsErrorState } from '@/features/flights/components/FlightsErrorState';
import { FlightRow } from '@/features/flights/components/FlightRow';
import { RefreshButton } from '@/features/flights/components/RefreshButton';
import { StaleNotice } from '@/features/flights/components/StaleNotice';
import { selectFlightsView, useFlightsStore } from '@/features/flights/store/flightsStore';
import { sortForBoard } from '@/features/flights/utils/boardFlights';
import { AirportMap } from '@/features/airport-map/components/AirportMap';
import { TERMINALS, type TerminalId } from '@/features/airport-map/data/terminals';
import { getActiveTerminalFlights, isTerminalId } from '@/features/airport-map/utils/terminals';
import { AppText } from '@/shared/components/AppText';
import { Card } from '@/shared/components/Card';
import { Screen } from '@/shared/components/Screen';
import { SegmentedControl } from '@/shared/components/SegmentedControl';
import { Skeleton } from '@/shared/components/Skeleton';
import { useTheme } from '@/shared/theme/useTheme';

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
    return terminalFlights
      .slice(0, VISIBLE_FLIGHTS)
      .map((flight) => <FlightRow key={flight.id} flight={flight} />);
  };

  return (
    <Screen
      title="Airport map"
      subtitle="Dubai International, not to scale"
      trailing={<RefreshButton />}
      isScrollable
    >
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
    </Screen>
  );
}
