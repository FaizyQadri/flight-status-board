import { StyleSheet, View, type ViewProps } from 'react-native';

import { radius, spacing } from '@/shared/theme/tokens';
import { useTheme } from '@/shared/theme/useTheme';

export function Card({ style, ...props }: ViewProps) {
  const { surface, border, shadow } = useTheme();
  return (
    <View
      {...props}
      style={[
        styles.card,
        { backgroundColor: surface, borderColor: border, boxShadow: `0 2px 8px ${shadow}` },
        style,
      ]}
    />
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: radius.lg,
    borderWidth: StyleSheet.hairlineWidth,
    padding: spacing.lg,
    gap: spacing.md,
  },
});
