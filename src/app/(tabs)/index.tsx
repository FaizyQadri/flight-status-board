import { useDeferredValue, useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { FlightList } from '@/features/flights/components/FlightList';
import { FlightsErrorState } from '@/features/flights/components/FlightsErrorState';
import { RefreshButton } from '@/features/flights/components/RefreshButton';
import { SearchField } from '@/features/flights/components/SearchField';
import { StaleNotice } from '@/features/flights/components/StaleNotice';
import { StatusFilterBar } from '@/features/flights/components/StatusFilterBar';
import { useLastUpdatedLabel } from '@/features/flights/hooks/useLastUpdatedLabel';
import { selectFlightsView, useFlightsStore } from '@/features/flights/store/flightsStore';
import type { BoardDirection, StatusFilter } from '@/features/flights/types';
import { selectBoard } from '@/features/flights/utils/boardFlights';
import { SaveFailedNotice } from '@/shared/components/SaveFailedNotice';
import { Screen } from '@/shared/components/Screen';
import { SegmentedControl } from '@/shared/components/SegmentedControl';
import { StateView } from '@/shared/components/StateView';
import { MAX_CONTENT_WIDTH } from '@/shared/config/constants';
import { useIsWideLayout } from '@/shared/hooks/useIsWideLayout';
import { STORAGE_KEYS } from '@/shared/storage/storageKeys';
import { spacing } from '@/shared/theme/tokens';

const DIRECTIONS = [
  { value: 'departures', label: 'Departures' },
  { value: 'arrivals', label: 'Arrivals' },
] as const;

const SEARCH_PLACEHOLDERS: Record<BoardDirection, string> = {
  departures: 'Search flight no. or destination',
  arrivals: 'Search flight no. or airport',
};

export default function BoardScreen() {
  const [direction, setDirection] = useState<BoardDirection>('departures');
  const [status, setStatus] = useState<StatusFilter>('all');
  const [query, setQuery] = useState('');
  const deferredQuery = useDeferredValue(query);

  const view = useFlightsStore(selectFlightsView);
  const flights = useFlightsStore((state) => state.flights);
  const lastUpdated = useFlightsStore((state) => state.lastUpdated);
  const updatedLabel = useLastUpdatedLabel();

  const isWide = useIsWideLayout();

  const board = useMemo(
    () =>
      selectBoard(flights, {
        direction,
        status,
        query: deferredQuery,
        now: lastUpdated ?? 0,
      }),
    [flights, direction, status, deferredQuery, lastUpdated],
  );

  const isFiltered = query.trim().length > 0 || status !== 'all';
  const clearFilters = () => {
    setQuery('');
    setStatus('all');
  };

  const emptyState = isFiltered ? (
    <StateView
      icon="search"
      title="No matching flights"
      message="Try another flight number, airport or status."
      actionLabel="Clear filters"
      onAction={clearFilters}
    />
  ) : (
    <StateView
      icon="plane"
      title={`No ${direction} right now`}
      message="New flights will appear here as soon as they are scheduled."
    />
  );

  return (
    <Screen
      title="Dubai (DXB)"
      subtitle={`${updatedLabel} · Dubai local time`}
      trailing={<RefreshButton />}
    >
      <View style={styles.controls}>
        <View style={[styles.search, isWide && styles.searchWide]}>
          <View style={isWide && styles.column}>
            <SegmentedControl
              label="Flight direction"
              options={DIRECTIONS}
              value={direction}
              onChange={setDirection}
            />
          </View>
          <View style={isWide && styles.column}>
            <SearchField
              value={query}
              placeholder={SEARCH_PLACEHOLDERS[direction]}
              onChange={setQuery}
            />
          </View>
        </View>
        <StatusFilterBar
          value={status}
          counts={view === 'ready' ? board.counts : undefined}
          onChange={setStatus}
        />
        <SaveFailedNotice storageKeys={[STORAGE_KEYS.watchlist]} />
        <StaleNotice />
      </View>
      {view === 'error' ? (
        <FlightsErrorState />
      ) : (
        <FlightList
          flights={board.flights}
          isLoading={view === 'loading'}
          emptyState={emptyState}
        />
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  controls: {
    width: '100%',
    maxWidth: MAX_CONTENT_WIDTH,
    alignSelf: 'center',
    gap: spacing.md,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
  },
  search: { gap: spacing.md },
  searchWide: { flexDirection: 'row' },
  column: { flex: 1 },
});
