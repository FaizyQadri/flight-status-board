import { StyleSheet, View } from 'react-native';

import { AppText } from '@/shared/components/AppText';
import { Icon } from '@/shared/components/Icon';
import { radius, spacing } from '@/shared/theme/tokens';
import { useTheme } from '@/shared/theme/useTheme';

import { getAirportCity } from '../data/airports';
import type { Flight } from '../types';

function RouteLine() {
  const { border, primary } = useTheme();
  return (
    <View style={styles.path}>
      <View style={[styles.stop, { borderColor: primary }]} />
      <View style={[styles.line, { backgroundColor: border }]} />
      <View style={styles.plane}>
        <Icon name="plane" color={primary} size={18} isFilled />
      </View>
      <View style={[styles.line, { backgroundColor: border }]} />
      <View style={[styles.stop, { borderColor: primary, backgroundColor: primary }]} />
    </View>
  );
}

function RouteStop({ code, isDestination = false }: { code: string; isDestination?: boolean }) {
  const { textMuted } = useTheme();
  return (
    <View style={[styles.airport, isDestination && styles.destination]}>
      <AppText variant="code" maxFontSizeMultiplier={1.4}>
        {code}
      </AppText>
      <AppText variant="caption" color={textMuted} numberOfLines={1}>
        {getAirportCity(code)}
      </AppText>
    </View>
  );
}

export function FlightRoute({ flight }: { flight: Flight }) {
  return (
    <View style={styles.route}>
      <RouteStop code={flight.origin} />
      <RouteLine />
      <RouteStop code={flight.destination} isDestination />
    </View>
  );
}

const styles = StyleSheet.create({
  route: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  airport: { flexShrink: 1, minWidth: 72 },
  destination: { alignItems: 'flex-end' },
  path: { flex: 1, minWidth: 64, flexDirection: 'row', alignItems: 'center' },
  line: { flex: 1, height: 2 },
  stop: { width: 8, height: 8, borderWidth: 2, borderRadius: radius.pill },
  plane: { paddingHorizontal: spacing.sm, transform: [{ rotate: '45deg' }] },
});
