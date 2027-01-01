import { View } from 'react-native';

import { AppText } from '@/shared/components/AppText';
import { useTheme } from '@/shared/theme/useTheme';

interface FlightFactProps {
  label: string;
  value: string;
  isProminent?: boolean;
  isStruckThrough?: boolean;
}

export function FlightFact({
  label,
  value,
  isProminent = false,
  isStruckThrough = false,
}: FlightFactProps) {
  const { text, textMuted } = useTheme();
  return (
    <View>
      <AppText variant="caption" color={textMuted}>
        {label}
      </AppText>
      <AppText
        variant={isProminent ? 'numberLarge' : 'number'}
        color={isStruckThrough ? textMuted : text}
        style={isStruckThrough && { textDecorationLine: 'line-through' }}
      >
        {value}
      </AppText>
    </View>
  );
}
