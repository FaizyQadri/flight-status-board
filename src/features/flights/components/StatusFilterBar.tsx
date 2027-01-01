import { ScrollView, StyleSheet } from 'react-native';

import { FilterChip } from '@/shared/components/FilterChip';
import { spacing } from '@/shared/theme/tokens';
import { useTheme } from '@/shared/theme/useTheme';

import { FLIGHT_STATUSES, type StatusFilter } from '../types';
import { STATUS_LABELS } from '../utils/flightLabels';

interface StatusFilterBarProps {
  value: StatusFilter;
  onChange: (value: StatusFilter) => void;
  counts?: Record<StatusFilter, number>;
}

export function StatusFilterBar({ value, counts, onChange }: StatusFilterBarProps) {
  const { status: statusColors } = useTheme();
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
      style={styles.scroll}
      contentContainerStyle={styles.content}
    >
      <FilterChip
        label="All"
        count={counts?.all}
        isSelected={value === 'all'}
        onPress={() => onChange('all')}
      />
      {FLIGHT_STATUSES.map((status) => (
        <FilterChip
          key={status}
          label={STATUS_LABELS[status]}
          count={counts?.[status]}
          dotColor={statusColors[status].foreground}
          isSelected={value === status}
          onPress={() => onChange(status)}
        />
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: { flexGrow: 0, marginHorizontal: -spacing.lg },
  content: { gap: spacing.sm, paddingHorizontal: spacing.lg },
});
