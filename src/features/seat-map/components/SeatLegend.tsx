import { StyleSheet, View } from 'react-native';

import { AppText } from '@/shared/components/AppText';
import { spacing } from '@/shared/theme/tokens';
import { useTheme } from '@/shared/theme/useTheme';

import { getSeatColors } from '../utils/seatColors';
import { CLASS_LABELS } from '../utils/seatLabels';

const SEAT_CLASSES = ['business', 'extra_legroom', 'economy'] as const;

export function SeatLegend() {
  const theme = useTheme();
  const items = [
    ...SEAT_CLASSES.map((seatClass) => {
      const { background, foreground } = getSeatColors(seatClass, theme);
      return { label: CLASS_LABELS[seatClass], background, border: foreground };
    }),
    { label: 'Taken', background: theme.surfaceMuted, border: theme.textMuted },
    { label: 'Your seat', background: theme.primary, border: theme.primary },
  ];

  return (
    <View style={styles.legend}>
      {items.map(({ label, background, border }) => (
        <View key={label} style={styles.item}>
          <View style={[styles.swatch, { backgroundColor: background, borderColor: border }]} />
          <AppText variant="caption" color={theme.textMuted}>
            {label}
          </AppText>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  legend: { flexDirection: 'row', flexWrap: 'wrap', columnGap: spacing.lg, rowGap: spacing.sm },
  item: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  swatch: { width: 16, height: 16, borderRadius: 4, borderWidth: 1 },
});
