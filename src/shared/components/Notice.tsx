import { StyleSheet } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';

import { radius, spacing } from '@/shared/theme/tokens';
import { useTheme } from '@/shared/theme/useTheme';

import { AppText } from './AppText';
import { Icon, type IconName } from './Icon';

interface NoticeProps {
  icon: IconName;
  message: string;
}

export function Notice({ icon, message }: NoticeProps) {
  const { warning } = useTheme();
  return (
    <Animated.View
      entering={FadeIn}
      accessibilityRole="alert"
      style={[styles.container, { backgroundColor: warning.background }]}
    >
      <Icon name={icon} color={warning.foreground} size={18} />
      <AppText variant="caption" color={warning.foreground} style={styles.message}>
        {message}
      </AppText>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    padding: spacing.md,
    borderRadius: radius.md,
  },
  message: { flex: 1 },
});
