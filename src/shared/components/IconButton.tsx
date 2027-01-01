import { ActivityIndicator, StyleSheet } from 'react-native';

import { MIN_TOUCH_SIZE, radius } from '@/shared/theme/tokens';

import { Icon, type IconName } from './Icon';
import { PressableScale } from './PressableScale';

interface IconButtonProps {
  icon: IconName;
  label: string;
  color: string;
  onPress: () => void;
  backgroundColor?: string;
  isBusy?: boolean;
}

export function IconButton({
  icon,
  label,
  color,
  onPress,
  backgroundColor,
  isBusy = false,
}: IconButtonProps) {
  return (
    <PressableScale
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ busy: isBusy, disabled: isBusy }}
      activeScale={0.9}
      disabled={isBusy}
      onPress={onPress}
      style={[styles.button, { backgroundColor }]}
    >
      {isBusy ? (
        <ActivityIndicator color={color} size="small" />
      ) : (
        <Icon name={icon} color={color} />
      )}
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  button: {
    width: MIN_TOUCH_SIZE,
    height: MIN_TOUCH_SIZE,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.md,
  },
});
