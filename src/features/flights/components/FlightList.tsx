import { useState, type ReactElement } from 'react';
import { FlatList, RefreshControl, StyleSheet, View } from 'react-native';

import { MAX_CONTENT_WIDTH } from '@/shared/config/constants';
import { useIsWideLayout } from '@/shared/hooks/useIsWideLayout';
import { spacing } from '@/shared/theme/tokens';
import { useTheme } from '@/shared/theme/useTheme';

import { useFlightsStore } from '../store/flightsStore';
import type { Flight } from '../types';
import { FlightCard } from './FlightCard';
import { FlightCardSkeleton } from './FlightCardSkeleton';

const SKELETON_KEYS = ['one', 'two', 'three', 'four', 'five', 'six'];

type ListRow = { key: string; flight: Flight | null };

interface FlightListProps {
  flights: readonly Flight[];
  isLoading: boolean;
  emptyState: ReactElement;
  footer?: ReactElement;
}

export function FlightList({ flights, isLoading, emptyState, footer }: FlightListProps) {
  const theme = useTheme();
  const isWide = useIsWideLayout();
  const refresh = useFlightsStore((state) => state.refresh);
  const [isPulling, setIsPulling] = useState(false);

  const handlePull = async () => {
    setIsPulling(true);
    await refresh();
    setIsPulling(false);
  };

  const rows: ListRow[] = isLoading
    ? SKELETON_KEYS.map((key) => ({ key, flight: null }))
    : flights.map((flight) => ({ key: flight.id, flight }));
  const columns = isWide ? 2 : 1;
  const needsSpacer = isWide && rows.length % 2 === 1;

  return (
    <FlatList
      key={columns}
      testID={isLoading ? 'flight-list-loading' : 'flight-list'}
      data={rows}
      keyExtractor={(row) => row.key}
      numColumns={columns}
      columnWrapperStyle={isWide ? styles.columns : undefined}
      contentContainerStyle={styles.content}
      renderItem={({ item, index }) => (
        <>
          {item.flight ? <FlightCard flight={item.flight} /> : <FlightCardSkeleton />}
          {needsSpacer && index === rows.length - 1 && <View style={styles.spacer} />}
        </>
      )}
      ListEmptyComponent={emptyState}
      ListFooterComponent={footer}
      keyboardShouldPersistTaps="handled"
      keyboardDismissMode="on-drag"
      initialNumToRender={8}
      refreshControl={
        <RefreshControl
          refreshing={isPulling}
          onRefresh={handlePull}
          tintColor={theme.primary}
          colors={[theme.primary]}
        />
      }
    />
  );
}

const styles = StyleSheet.create({
  content: {
    width: '100%',
    maxWidth: MAX_CONTENT_WIDTH,
    alignSelf: 'center',
    gap: spacing.md,
    padding: spacing.lg,
  },
  columns: { gap: spacing.md },
  spacer: { flex: 1 },
});
