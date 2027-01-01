import { router, useLocalSearchParams } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { getTerminalForGate } from '@/features/airport-map/utils/terminals';
import { FlightCardSkeleton } from '@/features/flights/components/FlightCardSkeleton';
import { FlightsErrorState } from '@/features/flights/components/FlightsErrorState';
import { FlightSummary } from '@/features/flights/components/FlightSummary';
import { RefreshButton } from '@/features/flights/components/RefreshButton';
import { StaleNotice } from '@/features/flights/components/StaleNotice';
import { useLastUpdatedLabel } from '@/features/flights/hooks/useLastUpdatedLabel';
import { selectFlightsView, useFlightsStore } from '@/features/flights/store/flightsStore';
import { getFlightKey } from '@/features/flights/utils/boardFlights';
import { SeatActionBar } from '@/features/seat-map/components/SeatActionBar';
import { SeatMap } from '@/features/seat-map/components/SeatMap';
import { SeatsClosedCard } from '@/features/seat-map/components/SeatsClosedCard';
import { useSeatSelection } from '@/features/seat-map/hooks/useSeatSelection';
import { getSeatsClosedReason } from '@/features/seat-map/utils/seatAvailability';
import { useIsWatched, useWatchlistStore } from '@/features/watchlist/store/watchlistStore';
import { Button } from '@/shared/components/Button';
import { HeaderButton } from '@/shared/components/HeaderButton';
import { SaveFailedNotice } from '@/shared/components/SaveFailedNotice';
import { Screen } from '@/shared/components/Screen';
import { StateView } from '@/shared/components/StateView';
import { useIsWideLayout } from '@/shared/hooks/useIsWideLayout';
import { STORAGE_KEYS } from '@/shared/storage/storageKeys';
import { spacing } from '@/shared/theme/tokens';

const SAVED_ON_THIS_SCREEN = [STORAGE_KEYS.watchlist, STORAGE_KEYS.seatSelection];

const goBack = () => (router.canGoBack() ? router.back() : router.replace('/'));

export default function FlightDetailScreen() {
  const params = useLocalSearchParams<{ flightNo: string }>();
  const flightNo = params.flightNo.trim().toUpperCase();

  const isWide = useIsWideLayout();
  const updatedLabel = useLastUpdatedLabel();
  const view = useFlightsStore(selectFlightsView);
  const flight = useFlightsStore((state) => state.flights.find(({ id }) => id === flightNo));
  const flightKey = flight ? getFlightKey(flight) : flightNo;
  const isWatched = useIsWatched(flightKey);
  const toggle = useWatchlistStore((state) => state.toggle);
  const selection = useSeatSelection(flightNo, flightKey);
  const seatsClosedReason = flight ? getSeatsClosedReason(flight.status) : null;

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
          <FlightSummary
            flight={flight}
            terminalName={terminal?.name}
            seatLabel={selection.savedSeat?.id ?? (seatsClosedReason ? undefined : 'Not chosen')}
          />
          <Button
            label={isWatched ? 'Remove from My Flights' : 'Add to My Flights'}
            icon="star"
            isIconFilled={isWatched}
            variant={isWatched ? 'secondary' : 'primary'}
            onPress={() => toggle(flightKey)}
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
          {seatsClosedReason ? (
            <SeatsClosedCard reason={seatsClosedReason} />
          ) : (
            <SeatMap selection={selection} />
          )}
        </View>
      </View>
    );
  };

  return (
    <Screen
      title={flightNo}
      subtitle={updatedLabel}
      leading={<HeaderButton icon="back" label="Go back" onPress={goBack} />}
      trailing={<RefreshButton />}
      footer={flight && !seatsClosedReason && <SeatActionBar selection={selection} />}
      isScrollable
    >
      <StaleNotice />
      <SaveFailedNotice storageKeys={SAVED_ON_THIS_SCREEN} />
      {renderContent()}
    </Screen>
  );
}

const styles = StyleSheet.create({
  columns: { gap: spacing.lg },
  columnsWide: { flexDirection: 'row', alignItems: 'flex-start' },
  column: { gap: spacing.lg },
  columnWide: { flex: 1 },
});
