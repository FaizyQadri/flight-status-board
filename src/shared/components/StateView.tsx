import { StyleSheet, View } from 'react-native';

import { spacing } from '@/shared/theme/tokens';
import { useTheme } from '@/shared/theme/useTheme';

import { AppText } from './AppText';
import { Button } from './Button';
import { Icon, type IconName } from './Icon';

interface StateViewProps {
  icon: IconName;
  title: string;
  message: string;
  actionLabel?: string;
  onAction?: () => void;
}

export function StateView({ icon, title, message, actionLabel, onAction }: StateViewProps) {
  const theme = useTheme();
  return (
    <View style={styles.container}>
      <Icon name={icon} color={theme.textMuted} size={40} />
      <AppText variant="heading" accessibilityRole="header" style={styles.centered}>
        {title}
      </AppText>
      <AppText color={theme.textMuted} style={styles.centered}>
        {message}
      </AppText>
      {actionLabel && onAction && <Button label={actionLabel} onPress={onAction} />}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.md,
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.xxl * 2,
    maxWidth: 420,
    alignSelf: 'center',
  },
  centered: { textAlign: 'center' },
});
