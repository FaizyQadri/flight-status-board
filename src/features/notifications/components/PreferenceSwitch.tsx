import { StyleSheet, Switch, View } from 'react-native';

import { AppText } from '@/shared/components/AppText';
import { MIN_TOUCH_SIZE, spacing } from '@/shared/theme/tokens';
import { useTheme } from '@/shared/theme/useTheme';

interface PreferenceSwitchProps {
  label: string;
  description: string;
  value: boolean;
  disabled?: boolean;
  onChange: (value: boolean) => void;
}

export function PreferenceSwitch({
  label,
  description,
  value,
  disabled = false,
  onChange,
}: PreferenceSwitchProps) {
  const theme = useTheme();
  return (
    <View style={[styles.row, disabled && styles.disabled]}>
      <View style={styles.text}>
        <AppText variant="label">{label}</AppText>
        <AppText variant="caption" color={theme.textMuted}>
          {description}
        </AppText>
      </View>
      <Switch
        accessibilityLabel={label}
        value={value}
        disabled={disabled}
        onValueChange={onChange}
        trackColor={{ true: theme.primary, false: theme.border }}
        ios_backgroundColor={theme.border}
        thumbColor="#FFFFFF"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  row: { minHeight: MIN_TOUCH_SIZE, flexDirection: 'row', alignItems: 'center', gap: spacing.lg },
  text: { flex: 1, gap: 2 },
  disabled: { opacity: 0.5 },
});
