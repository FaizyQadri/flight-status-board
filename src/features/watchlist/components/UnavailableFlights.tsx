import { StyleSheet, View } from 'react-native';

import { AppText } from '@/shared/components/AppText';
import { Card } from '@/shared/components/Card';
import { spacing } from '@/shared/theme/tokens';
import { useTheme } from '@/shared/theme/useTheme';

import { WatchButton } from './WatchButton';

export function UnavailableFlights({ flightIds }: { flightIds: readonly string[] }) {
  const { textMuted } = useTheme();
  if (flightIds.length === 0) return null;

  return (
    <Card>
      <AppText variant="heading" accessibilityRole="header">
        Not on the current board
      </AppText>
      {flightIds.map((flightId) => (
        <View key={flightId} style={styles.row}>
          <View style={styles.text}>
            <AppText variant="number">{flightId}</AppText>
            <AppText variant="caption" color={textMuted}>
              No live status available
            </AppText>
          </View>
          <WatchButton flightId={flightId} />
        </View>
      ))}
    </Card>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  text: { flex: 1 },
});
