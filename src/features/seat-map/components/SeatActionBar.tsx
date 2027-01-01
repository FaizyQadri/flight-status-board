import { StyleSheet, View } from 'react-native';

import { ActionBar } from '@/shared/components/ActionBar';
import { AppText } from '@/shared/components/AppText';
import { Button } from '@/shared/components/Button';
import { IconButton } from '@/shared/components/IconButton';
import { radius, spacing } from '@/shared/theme/tokens';
import { useTheme } from '@/shared/theme/useTheme';

import type { SeatSelection } from '../hooks/useSeatSelection';
import { describeSeat } from '../utils/seatLabels';

export function SeatActionBar({ selection }: { selection: SeatSelection }) {
  const theme = useTheme();
  const { activeSeat, savedSeat, save, remove, dismiss } = selection;
  if (!activeSeat) return null;

  const isSaved = activeSeat.id === savedSeat?.id;
  const title =
    savedSeat && !isSaved ? `Change ${savedSeat.id} to ${activeSeat.id}` : `Seat ${activeSeat.id}`;

  return (
    <ActionBar>
      <View style={[styles.seat, { backgroundColor: theme.primary }]}>
        <AppText variant="numberLarge" color={theme.onPrimary} maxFontSizeMultiplier={1.2}>
          {activeSeat.id}
        </AppText>
      </View>
      <View style={styles.text}>
        <AppText variant="label" maxFontSizeMultiplier={1.4}>
          {isSaved ? 'Your seat' : title}
        </AppText>
        <AppText variant="caption" color={theme.textMuted} maxFontSizeMultiplier={1.4}>
          {describeSeat(activeSeat)}
        </AppText>
      </View>
      {isSaved ? (
        <Button label="Remove" variant="secondary" onPress={remove} />
      ) : (
        <Button label="Save" onPress={save} />
      )}
      <IconButton icon="close" label="Cancel selection" color={theme.textMuted} onPress={dismiss} />
    </ActionBar>
  );
}

const styles = StyleSheet.create({
  seat: {
    minWidth: 52,
    minHeight: 52,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.sm,
    borderRadius: radius.md,
  },
  text: { flex: 1 },
});
