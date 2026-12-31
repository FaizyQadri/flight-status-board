import { StyleSheet, Text, type TextProps } from 'react-native';

import { monospace } from '@/shared/theme/tokens';
import { useTheme } from '@/shared/theme/useTheme';

type Variant = 'title' | 'heading' | 'body' | 'label' | 'caption' | 'code' | 'mono';

interface AppTextProps extends TextProps {
  variant?: Variant;
  color?: string;
}

export function AppText({ variant = 'body', color, style, ...props }: AppTextProps) {
  const { text } = useTheme();
  return <Text {...props} style={[styles[variant], { color: color ?? text }, style]} />;
}

const styles = StyleSheet.create({
  title: { fontSize: 24, fontWeight: '700' },
  heading: { fontSize: 17, fontWeight: '700' },
  body: { fontSize: 15, lineHeight: 21 },
  label: { fontSize: 14, fontWeight: '600' },
  caption: { fontSize: 13 },
  code: { fontSize: 26, fontWeight: '800', letterSpacing: 0.5 },
  mono: { fontSize: 15, fontWeight: '700', fontFamily: monospace },
});
