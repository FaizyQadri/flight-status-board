import { View } from 'react-native';

import { AppText } from '@/shared/components/AppText';
import { useTheme } from '@/shared/theme/useTheme';

interface FlightFactProps {
  label: string;
  value: string;
}

export function FlightFact({ label, value }: FlightFactProps) {
  const { textMuted } = useTheme();
  return (
    <View>
      <AppText variant="caption" color={textMuted}>
        {label}
      </AppText>
      <AppText variant="mono">{value}</AppText>
    </View>
  );
}
