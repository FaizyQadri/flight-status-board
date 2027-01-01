import type { ReactNode } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';

import { MAX_CONTENT_WIDTH } from '@/shared/config/constants';
import { spacing } from '@/shared/theme/tokens';

import { ScreenHeader, type ScreenHeaderProps } from './ScreenHeader';

interface ScreenProps extends ScreenHeaderProps {
  children: ReactNode;
  footer?: ReactNode;
  isScrollable?: boolean;
  maxWidth?: number;
}

export function Screen({
  children,
  footer,
  isScrollable = false,
  maxWidth = MAX_CONTENT_WIDTH,
  ...header
}: ScreenProps) {
  return (
    <View style={styles.screen}>
      <ScreenHeader {...header} />
      {isScrollable ? (
        <ScrollView contentContainerStyle={[styles.content, { maxWidth }]}>{children}</ScrollView>
      ) : (
        children
      )}
      {footer}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: { width: '100%', alignSelf: 'center', gap: spacing.lg, padding: spacing.lg },
});
