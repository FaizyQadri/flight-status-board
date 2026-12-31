import { Pressable, ScrollView, StyleSheet } from 'react-native';

import { AppText } from '@/shared/components/AppText';
import { radius, spacing } from '@/shared/theme/tokens';
import { useTheme } from '@/shared/theme/useTheme';

import { FLIGHT_STATUSES, type StatusFilter } from '../types';
import { STATUS_LABELS } from '../utils/statusLabels';

const FILTERS: readonly StatusFilter[] = ['all', ...FLIGHT_STATUSES];

interface StatusFilterBarProps {
  value: StatusFilter;
  onChange: (value: StatusFilter) => void;
}

export function StatusFilterBar({ value, onChange }: StatusFilterBarProps) {
  const theme = useTheme();
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
      style={styles.scroll}
      contentContainerStyle={styles.content}
    >
      {FILTERS.map((filter) => {
        const isSelected = filter === value;
        const label = filter === 'all' ? 'All' : STATUS_LABELS[filter];
        return (
          <Pressable
            key={filter}
            accessibilityRole="button"
            accessibilityLabel={`Filter: ${label}`}
            accessibilityState={{ selected: isSelected }}
            aria-pressed={isSelected}
            hitSlop={6}
            onPress={() => onChange(filter)}
            style={[
              styles.chip,
              {
                backgroundColor: isSelected ? theme.primary : theme.surface,
                borderColor: isSelected ? theme.primary : theme.border,
              },
            ]}
          >
            <AppText variant="caption" color={isSelected ? theme.onPrimary : theme.text}>
              {label}
            </AppText>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: { flexGrow: 0 },
  content: { gap: spacing.sm },
  chip: {
    height: 34,
    justifyContent: 'center',
    paddingHorizontal: spacing.md,
    borderWidth: 1,
    borderRadius: radius.pill,
  },
});
