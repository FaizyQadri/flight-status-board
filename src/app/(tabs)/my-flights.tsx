import { router } from 'expo-router';
import { useMemo } from 'react';
import { StyleSheet, View } from 'react-native';

import { FlightList } from '@/features/flights/components/FlightList';
import { FlightsErrorState } from '@/features/flights/components/FlightsErrorState';
import { RefreshButton } from '@/features/flights/components/RefreshButton';
import { StaleNotice } from '@/features/flights/components/StaleNotice';
import { selectFlightsView, useFlightsStore } from '@/features/flights/store/flightsStore';
import { sortForBoard } from '@/features/flights/utils/boardFlights';
import { UnavailableFlights } from '@/features/watchlist/components/UnavailableFlights';
import { useWatchlistStore } from '@/features/watchlist/store/watchlistStore';
import { Notice } from '@/shared/components/Notice';
import { ScreenHeader } from '@/shared/components/ScreenHeader';
import { StateView } from '@/shared/components/StateView';
import { MAX_CONTENT_WIDTH } from '@/shared/config/constants';
import { STORAGE_KEYS } from '@/shared/storage/storageKeys';
import { useHasWriteFailed, useHydrationStatus } from '@/shared/storage/storageStatus';
import { spacing } from '@/shared/theme/tokens';

export default function MyFlightsScreen() {
  const watchedIds = useWatchlistStore((state) => state.watchedIds);
  const hydration = useHydrationStatus(STORAGE_KEYS.watchlist);
  const hasWriteFailed = useHasWriteFailed(STORAGE_KEYS.watchlist);
  const view = useFlightsStore(selectFlightsView);
  const flights = useFlightsStore((state) => state.flights);
  const lastUpdated = useFlightsStore((state) => state.lastUpdated);

  const watchedFlights = useMemo(
    () =>
      sortForBoard(
        flights.filter((flight) => watchedIds.includes(flight.id)),
        lastUpdated ?? 0,
      ),
    [flights, watchedIds, lastUpdated],
  );
  const missingIds = useMemo(() => {
    const availableIds = new Set(flights.map((flight) => flight.id));
    return watchedIds.filter((id) => !availableIds.has(id));
  }, [flights, watchedIds]);

  const isEmpty = hydration === 'ready' && watchedIds.length === 0;
  const count = watchedIds.length;

  const renderContent = () => {
    if (hydration === 'error') {
      return (
        <StateView
          icon="error"
          title="Couldn't read your saved flights"
          message="Your watch list is stored on this device but could not be opened."
          actionLabel="Try again"
          onAction={() => void useWatchlistStore.persist.rehydrate()}
        />
      );
    }
    if (isEmpty) {
      return (
        <StateView
          icon="star"
          title="No saved flights yet"
          message="Tap the star on any flight to keep track of it here."
          actionLabel="Browse flights"
          onAction={() => router.navigate('/')}
        />
      );
    }
    if (view === 'error') return <FlightsErrorState />;

    const isLoading = view === 'loading' || hydration === 'pending';
    return (
      <FlightList
        flights={watchedFlights}
        isLoading={isLoading}
        emptyState={<View />}
        footer={isLoading ? undefined : <UnavailableFlights flightIds={missingIds} />}
      />
    );
  };

  return (
    <View style={styles.screen}>
      <ScreenHeader
        title="My Flights"
        subtitle={count === 1 ? '1 flight saved' : `${count} flights saved`}
        trailing={<RefreshButton />}
      />
      <View style={styles.notices}>
        {hasWriteFailed && (
          <Notice icon="error" message="Your latest change could not be saved on this device." />
        )}
        {!isEmpty && <StaleNotice />}
      </View>
      {renderContent()}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  notices: {
    width: '100%',
    maxWidth: MAX_CONTENT_WIDTH,
    alignSelf: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.sm,
  },
});
