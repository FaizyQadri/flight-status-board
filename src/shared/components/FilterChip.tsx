import { StyleSheet, View } from 'react-native';

import { radius, spacing } from '@/shared/theme/tokens';
import { useTheme } from '@/shared/theme/useTheme';

import { AppText } from './AppText';
import { PressableScale } from './PressableScale';

interface FilterChipProps {
  label: string;
  isSelected: boolean;
  onPress: () => void;
  count?: number;
  dotColor?: string;
}

const formatCount = (count: number): string => `${count} ${count === 1 ? 'flight' : 'flights'}`;

export function FilterChip({ label, count, isSelected, onPress, dotColor }: FilterChipProps) {
  const theme = useTheme();
  const countLabel = count === undefined ? '' : `, ${formatCount(count)}`;
  return (
    <PressableScale
      accessibilityRole="button"
      accessibilityLabel={`Filter: ${label}${countLabel}`}
      accessibilityState={{ selected: isSelected }}
      aria-pressed={isSelected}
      activeScale={0.94}
      hitSlop={4}
      onPress={onPress}
      style={[
        styles.chip,
        {
          backgroundColor: isSelected ? theme.primary : theme.surface,
          borderColor: isSelected ? theme.primary : theme.border,
        },
      ]}
    >
      {dotColor && !isSelected && <View style={[styles.dot, { backgroundColor: dotColor }]} />}
      <AppText variant="caption" color={isSelected ? theme.onPrimary : theme.text}>
        {label}
      </AppText>
      {count !== undefined && (
        <AppText
          variant="caption"
          color={isSelected ? theme.onPrimary : theme.textMuted}
          style={styles.count}
        >
          {count}
        </AppText>
      )}
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  chip: {
    minHeight: 36,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: spacing.md,
    borderWidth: 1,
    borderRadius: radius.pill,
  },
  dot: { width: 8, height: 8, borderRadius: radius.pill },
  count: { fontWeight: '700', fontVariant: ['tabular-nums'] },
});
