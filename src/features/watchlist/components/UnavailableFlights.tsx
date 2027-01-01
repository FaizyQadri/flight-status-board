import { StyleSheet, View } from 'react-native';

import { AppText } from '@/shared/components/AppText';
import { Card } from '@/shared/components/Card';
import { spacing } from '@/shared/theme/tokens';
import { useTheme } from '@/shared/theme/useTheme';

import { getFlightIdFromKey } from '@/features/flights/utils/boardFlights';

import { WatchButton } from './WatchButton';

export function UnavailableFlights({ flightIds }: { flightIds: readonly string[] }) {
  const { textMuted } = useTheme();
  if (flightIds.length === 0) return null;

  return (
    <Card>
      <AppText variant="heading" accessibilityRole="header">
        Not on the current board
      </AppText>
      {flightIds.map((flightKey) => (
        <View key={flightKey} style={styles.row}>
          <View style={styles.text}>
            <AppText variant="number">{getFlightIdFromKey(flightKey)}</AppText>
            <AppText variant="caption" color={textMuted}>
              No live status available
            </AppText>
          </View>
          <WatchButton flightKey={flightKey} flightId={getFlightIdFromKey(flightKey)} />
        </View>
      ))}
    </Card>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  text: { flex: 1 },
});
