import { StyleSheet, View } from 'react-native';
import Svg, { Line } from 'react-native-svg';

import { spacing } from '@/shared/theme/tokens';
import { useTheme } from '@/shared/theme/useTheme';

const NOTCH_SIZE = 20;

export function TicketDivider() {
  const { background, border } = useTheme();
  const notchColors = { backgroundColor: background, borderColor: border };
  return (
    <View style={styles.container}>
      <View style={[styles.notch, styles.left, notchColors]} />
      <Svg width="100%" height={2}>
        <Line
          x1="0"
          y1={1}
          x2="100%"
          y2={1}
          stroke={border}
          strokeWidth={2}
          strokeDasharray="6 6"
        />
      </Svg>
      <View style={[styles.notch, styles.right, notchColors]} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    height: NOTCH_SIZE,
    justifyContent: 'center',
    marginHorizontal: -spacing.lg,
    paddingHorizontal: spacing.xl,
    overflow: 'hidden',
  },
  notch: {
    position: 'absolute',
    width: NOTCH_SIZE,
    height: NOTCH_SIZE,
    borderRadius: NOTCH_SIZE / 2,
    borderWidth: StyleSheet.hairlineWidth,
  },
  left: { left: -NOTCH_SIZE / 2 },
  right: { right: -NOTCH_SIZE / 2 },
});
