import { Pressable, StyleSheet, View } from 'react-native';
import Animated, { useReducedMotion } from 'react-native-reanimated';

import { duration } from '@/shared/theme/motion';
import { radius, spacing } from '@/shared/theme/tokens';
import { useTheme } from '@/shared/theme/useTheme';

import { AppText } from './AppText';

interface SegmentOption<Value> {
  value: Value;
  label: string;
}

interface SegmentedControlProps<Value> {
  label: string;
  options: readonly SegmentOption<Value>[];
  value: Value;
  onChange: (value: Value) => void;
}

export function SegmentedControl<Value extends string | number>({
  label,
  options,
  value,
  onChange,
}: SegmentedControlProps<Value>) {
  const theme = useTheme();
  const isMotionReduced = useReducedMotion();
  const selectedIndex = options.findIndex((option) => option.value === value);
  const segmentPercent = 100 / options.length;

  return (
    <View
      accessibilityRole="tablist"
      accessibilityLabel={label}
      style={[styles.container, { backgroundColor: theme.surfaceMuted }]}
    >
      <View pointerEvents="none" style={styles.track}>
        <Animated.View
          style={[
            styles.indicator,
            {
              backgroundColor: theme.primary,
              width: `${segmentPercent}%`,
              left: `${Math.max(0, selectedIndex) * segmentPercent}%`,
              transitionProperty: 'left',
              transitionDuration: isMotionReduced ? 0 : duration.normal,
            },
          ]}
        />
      </View>
      {options.map((option) => {
        const isSelected = option.value === value;
        return (
          <Pressable
            key={option.value}
            accessibilityRole="tab"
            accessibilityState={{ selected: isSelected }}
            aria-selected={isSelected}
            onPress={() => onChange(option.value)}
            style={styles.segment}
          >
            <AppText
              variant="label"
              color={isSelected ? theme.onPrimary : theme.textMuted}
              maxFontSizeMultiplier={1.5}
              style={styles.label}
            >
              {option.label}
            </AppText>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flexDirection: 'row', borderRadius: radius.md, padding: spacing.xs },
  track: { position: 'absolute', inset: spacing.xs },
  indicator: { position: 'absolute', top: 0, bottom: 0, borderRadius: radius.sm },
  segment: {
    flex: 1,
    minHeight: 40,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.sm,
  },
  label: { textAlign: 'center' },
});
