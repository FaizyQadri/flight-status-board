import { ActivityIndicator, Pressable, StyleSheet } from 'react-native';

import { MIN_TOUCH_SIZE, radius } from '@/shared/theme/tokens';
import { useTheme } from '@/shared/theme/useTheme';

import { Icon, type IconName } from './Icon';

interface HeaderButtonProps {
  icon: IconName;
  label: string;
  onPress: () => void;
  isBusy?: boolean;
}

export function HeaderButton({ icon, label, onPress, isBusy = false }: HeaderButtonProps) {
  const { onHeader } = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ busy: isBusy, disabled: isBusy }}
      disabled={isBusy}
      onPress={onPress}
      style={styles.button}
    >
      {isBusy ? (
        <ActivityIndicator color={onHeader} size="small" />
      ) : (
        <Icon name={icon} color={onHeader} />
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    width: MIN_TOUCH_SIZE,
    height: MIN_TOUCH_SIZE,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.md,
    backgroundColor: 'rgba(255, 255, 255, 0.12)',
  },
});
