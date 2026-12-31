import { router, useLocalSearchParams } from 'expo-router';
import { ScrollView, StyleSheet, View } from 'react-native';

import { getTerminalForGate } from '@/features/airport-map/utils/terminals';
import { FlightCardSkeleton } from '@/features/flights/components/FlightCardSkeleton';
import { FlightsErrorState } from '@/features/flights/components/FlightsErrorState';
import { FlightSummary } from '@/features/flights/components/FlightSummary';
import { RefreshButton } from '@/features/flights/components/RefreshButton';
import { StaleNotice } from '@/features/flights/components/StaleNotice';
import { useLastUpdatedLabel } from '@/features/flights/hooks/useLastUpdatedLabel';
import { selectFlightsView, useFlightsStore } from '@/features/flights/store/flightsStore';
import { SeatMap } from '@/features/seat-map/components/SeatMap';
import { useIsWatched, useWatchlistStore } from '@/features/watchlist/store/watchlistStore';
import { Button } from '@/shared/components/Button';
import { HeaderButton } from '@/shared/components/HeaderButton';
import { ScreenHeader } from '@/shared/components/ScreenHeader';
import { StateView } from '@/shared/components/StateView';
import { MAX_CONTENT_WIDTH } from '@/shared/config/constants';
import { useIsWideLayout } from '@/shared/hooks/useIsWideLayout';
import { spacing } from '@/shared/theme/tokens';

const goBack = () => (router.canGoBack() ? router.back() : router.replace('/'));

export default function FlightDetailScreen() {
  const params = useLocalSearchParams<{ flightNo: string }>();
  const flightNo = params.flightNo.trim().toUpperCase();

  const isWide = useIsWideLayout();
  const updatedLabel = useLastUpdatedLabel();
  const view = useFlightsStore(selectFlightsView);
  const flight = useFlightsStore((state) => state.flights.find(({ id }) => id === flightNo));
  const isWatched = useIsWatched(flightNo);
  const toggle = useWatchlistStore((state) => state.toggle);

  const renderContent = () => {
    if (view === 'loading') return <FlightCardSkeleton />;
    if (view === 'error') return <FlightsErrorState />;
    if (!flight) {
      return (
        <StateView
          icon="search"
          title="Flight not found"
          message={`We couldn't find ${flightNo} on the current board.`}
          actionLabel="Back to the board"
          onAction={() => router.replace('/')}
        />
      );
    }

    const terminal = getTerminalForGate(flight.gate);
    return (
      <View style={[styles.columns, isWide && styles.columnsWide]}>
        <View style={[styles.column, isWide && styles.columnWide]}>
          <FlightSummary flight={flight} terminalName={terminal?.name} />
          <Button
            label={isWatched ? 'Remove from My Flights' : 'Add to My Flights'}
            icon={isWatched ? 'starFilled' : 'star'}
            variant={isWatched ? 'secondary' : 'primary'}
            onPress={() => toggle(flight.id)}
          />
          {terminal && (
            <Button
              label={`View ${terminal.name} on the map`}
              icon="map"
              variant="secondary"
              onPress={() =>
                router.navigate({ pathname: '/airport', params: { terminal: terminal.id } })
              }
            />
          )}
        </View>
        <View style={[styles.column, isWide && styles.columnWide]}>
          <SeatMap key={flight.id} flightId={flight.id} />
        </View>
      </View>
    );
  };

  return (
    <View style={styles.screen}>
      <ScreenHeader
        title={flightNo}
        subtitle={updatedLabel}
        leading={<HeaderButton icon="back" label="Go back" onPress={goBack} />}
        trailing={<RefreshButton />}
      />
      <ScrollView contentContainerStyle={styles.content}>
        <StaleNotice />
        {renderContent()}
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
  columns: { gap: spacing.lg },
  columnsWide: { flexDirection: 'row', alignItems: 'flex-start' },
  column: { gap: spacing.lg },
  columnWide: { flex: 1 },
});
