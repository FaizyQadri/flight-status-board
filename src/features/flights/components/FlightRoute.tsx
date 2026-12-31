import { StyleSheet, View } from 'react-native';

import { AppText } from '@/shared/components/AppText';
import { Icon } from '@/shared/components/Icon';
import { spacing } from '@/shared/theme/tokens';
import { useTheme } from '@/shared/theme/useTheme';

import { getAirportCity } from '../data/airports';
import type { Flight } from '../types';

export function FlightRoute({ flight }: { flight: Flight }) {
  const theme = useTheme();
  return (
    <View style={styles.route}>
      <View style={styles.airport}>
        <AppText variant="code">{flight.origin}</AppText>
        <AppText variant="caption" color={theme.textMuted} numberOfLines={1}>
          {getAirportCity(flight.origin)}
        </AppText>
      </View>
      <Icon name="arrow" color={theme.textMuted} />
      <View style={[styles.airport, styles.destination]}>
        <AppText variant="code">{flight.destination}</AppText>
        <AppText variant="caption" color={theme.textMuted} numberOfLines={1}>
          {getAirportCity(flight.destination)}
        </AppText>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  route: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  airport: { flex: 1 },
  destination: { alignItems: 'flex-end' },
});
