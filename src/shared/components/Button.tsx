import { StyleSheet } from 'react-native';

import { MIN_TOUCH_SIZE, radius, spacing } from '@/shared/theme/tokens';
import { useTheme } from '@/shared/theme/useTheme';

import { AppText } from './AppText';
import { Icon, type IconName } from './Icon';
import { PressableScale } from './PressableScale';

type ButtonVariant = 'primary' | 'secondary';

interface ButtonProps {
  label: string;
  onPress: () => void;
  variant?: ButtonVariant;
  icon?: IconName;
  isIconFilled?: boolean;
  disabled?: boolean;
}

export function Button({
  label,
  onPress,
  variant = 'primary',
  icon,
  isIconFilled,
  disabled,
}: ButtonProps) {
  const theme = useTheme();
  const { color, backgroundColor } = {
    primary: { color: theme.onPrimary, backgroundColor: theme.primary },
    secondary: { color: theme.primary, backgroundColor: theme.primaryMuted },
  }[variant];

  return (
    <PressableScale
      accessibilityRole="button"
      accessibilityLabel={label}
      disabled={disabled}
      onPress={onPress}
      style={[styles.button, { backgroundColor }, disabled && styles.dimmed]}
    >
      {icon && <Icon name={icon} color={color} size={18} isFilled={isIconFilled} />}
      <AppText variant="label" color={color}>
        {label}
      </AppText>
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: MIN_TOUCH_SIZE,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.lg,
    borderRadius: radius.md,
  },
  dimmed: { opacity: 0.6 },
});
