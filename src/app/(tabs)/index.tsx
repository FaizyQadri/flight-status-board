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
import { selectBoardFlights } from '@/features/flights/utils/boardFlights';
import { ScreenHeader } from '@/shared/components/ScreenHeader';
import { SegmentedControl } from '@/shared/components/SegmentedControl';
import { StateView } from '@/shared/components/StateView';
import { MAX_CONTENT_WIDTH } from '@/shared/config/constants';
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

  const boardFlights = useMemo(
    () =>
      selectBoardFlights(flights, {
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
      icon="board"
      title={`No ${direction} right now`}
      message="New flights will appear here as soon as they are scheduled."
    />
  );

  return (
    <View style={styles.screen}>
      <ScreenHeader
        title="Dubai (DXB)"
        subtitle={`${updatedLabel} · Dubai local time`}
        trailing={<RefreshButton />}
      />
      <View style={styles.controls}>
        <SegmentedControl
          label="Flight direction"
          options={DIRECTIONS}
          value={direction}
          onChange={setDirection}
        />
        <SearchField
          value={query}
          placeholder={SEARCH_PLACEHOLDERS[direction]}
          onChange={setQuery}
        />
        <StatusFilterBar value={status} onChange={setStatus} />
        <StaleNotice />
      </View>
      {view === 'error' ? (
        <FlightsErrorState />
      ) : (
        <FlightList flights={boardFlights} isLoading={view === 'loading'} emptyState={emptyState} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  controls: {
    width: '100%',
    maxWidth: MAX_CONTENT_WIDTH,
    alignSelf: 'center',
    gap: spacing.md,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
  },
});
